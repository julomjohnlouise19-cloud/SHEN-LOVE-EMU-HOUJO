-- Restore v4 definitions only. Owner-only recovery for a v5 classroom.
begin;
set local lock_timeout='5s';
update csl_private.dm_launch set quick_chat=false,screened_text=false,private_paper=false where singleton;
update csl_private.dm_checks set spent=true where not spent;
alter policy csl_profiles_read on public.csl_profiles using(public.csl_has_access() and (user_id=auth.uid() or public.csl_is_teacher()));
alter policy csl_attempts_read on public.csl_quiz_attempts using(public.csl_has_access() and (user_id=auth.uid() or public.csl_is_teacher()));
create or replace function public.csl_list_records(p_limit integer default 100,p_offset integer default 0)
returns table(id uuid,user_id uuid,display_name text,grade integer,section text,deck_id text,level text,mode text,correct integer,total integer,received_at timestamptz,responses jsonb)
language sql stable security invoker set search_path = '' as $$
  select a.id,a.user_id,p.display_name,p.grade,p.section,a.deck_id,a.level,a.mode,a.correct,a.total,a.received_at,a.responses
  from public.csl_quiz_attempts a join public.csl_profiles p on p.user_id=a.user_id
  order by a.received_at desc,a.id desc limit greatest(1,least(coalesce(p_limit,100),100)) offset greatest(0,least(coalesce(p_offset,0),1000000));
$$;
create or replace function csl_private.community_visible(target uuid,viewer uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.csl_profiles p join public.csl_social_profiles s using(user_id)
 where p.user_id=target and p.active and s.listed
 and not exists(select 1 from public.csl_teachers where user_id=target)
 and not exists(select 1 from csl_private.friendships f where f.user_low=least(target,viewer) and f.user_high=greatest(target,viewer) and f.status='blocked'));
$$;
create or replace function public.csl_friend_list(p_kind text default 'friends',p_offset integer default 0) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=csl_private.actor(); result jsonb;
begin
 if p_kind is null or p_kind not in ('friends','incoming','outgoing','blocked') or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Choose a valid friends view.'; end if;
 with pairs as (
  select f.*,case when user_low=uid then user_high else user_low end target from csl_private.friendships f where uid in(user_low,user_high)
 ), chosen as (
  select * from pairs f where
  (p_kind='friends' and f.status='accepted' or p_kind='incoming' and f.status='pending' and f.requested_by<>uid or p_kind='outgoing' and f.status='pending' and f.requested_by=uid)
  and exists(select 1 from public.csl_social_profiles where user_id=uid and listed) and csl_private.community_visible(target,uid)
  or p_kind='blocked' and f.status='blocked' and f.blocked_by=uid
 ), cards as (
  select case when p_kind='blocked' then jsonb_build_object('user_id',c.target,'username',case when s.listed and p.active then s.username else '' end,'display_name',case when s.listed and p.active then p.display_name else 'Hidden scientist' end,'photo_path',null,'bio','','grade',null,'points',0,'correct',0,'answers',0,'discoveries',0,'level',1,'relationship','blocked','friendship_version',c.version)
   else csl_private.community_card(c.target,uid) end card,c.updated_at,c.target
  from chosen c join public.csl_profiles p on p.user_id=c.target left join public.csl_social_profiles s on s.user_id=c.target
 ), paged as (select * from cards order by updated_at desc,target limit 20 offset p_offset)
 select jsonb_build_object('rows',coalesce((select jsonb_agg(card order by updated_at desc,target) from paged),'[]'),'total',(select count(*) from cards)) into result;
 return result;
end $$;
create or replace function public.csl_classmate_directory(p_query text default '',p_active_only boolean default false,p_offset integer default 0) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=csl_private.actor(); query text:=lower(regexp_replace(btrim(coalesce(p_query,'')),'^@','')); result jsonb;
begin
 if char_length(query)>254 or (query<>'' and char_length(query)<2) or position(chr(10) in query)>0 or position(chr(13) in query)>0 or p_active_only is null or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Enter an account name or existing sign-in and choose a valid page.'; end if;
 with candidates as (
  select p.user_id,p.display_name,pr.last_active_at,coalesce(pr.last_active_at>now()-interval '2 minutes',false) recent
  from public.csl_profiles p join public.csl_social_profiles s using(user_id) left join csl_private.social_presence pr using(user_id)
  where p.user_id<>uid and csl_private.community_visible(p.user_id,uid) and
   (query='' or (position('@' in query)=0 and (position(query in lower(p.display_name))>0 or lower(coalesce(s.username,''))=query))
    or exists(select 1 from auth.users u where u.id=p.user_id and
      (lower(u.email)=query or (position('@' in query)=0 and (lower(split_part(u.email,'@',1))=query or lower(u.raw_user_meta_data->>'username')=query)))))
 ), filtered as (select * from candidates where not p_active_only or recent), paged as (
  select * from filtered order by recent desc,last_active_at desc nulls last,display_name,user_id limit 20 offset p_offset
 )
 select jsonb_build_object('rows',coalesce((select jsonb_agg(csl_private.community_card(user_id,uid) order by recent desc,last_active_at desc nulls last,display_name,user_id) from paged),'[]'),
 'total',(select count(*) from filtered),'active_count',(select count(*) from candidates where recent)) into result;
 return result;
end $$;
create or replace function public.csl_credit_leaderboard(p_scope text default 'school',p_offset integer default 0,p_grade integer default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=csl_private.actor(); result jsonb;
begin
 if p_scope is null or p_scope not in ('school','friends') or p_offset is null or p_offset<0 or p_offset>100000 or (p_grade is not null and p_grade not between 7 and 10) then raise exception 'Choose a valid class-credit ranking view.'; end if;
 with balances as (
  select p.user_id,p.display_name account_name,w.credits
  from public.csl_profiles p join public.csl_social_profiles s using(user_id) join public.csl_wallets w using(user_id)
  where csl_private.community_visible(p.user_id,uid)
  and (p_grade is null or (s.share_grade and p.grade=p_grade))
  and (p_scope='school' or p.user_id=uid or exists(select 1 from csl_private.friendships f where f.user_low=least(p.user_id,uid) and f.user_high=greatest(p.user_id,uid) and f.status='accepted'))
 ), ranked as (select *,dense_rank() over(order by credits desc) rank from balances), cards as (
  select r.*,csl_private.community_card(r.user_id,uid)||jsonb_build_object('rank',r.rank,'credits',r.credits) card from ranked r
 ), paged as (select * from cards order by credits desc,account_name,user_id limit 20 offset p_offset)
 select jsonb_build_object('basis','class_credits','rows',coalesce((select jsonb_agg(card order by credits desc,account_name,user_id) from paged),'[]'),
 'total',(select count(*) from ranked),'you',(select card from cards where user_id=uid),'server_now',now()) into result;
 return result;
end $$;
create or replace function csl_private.dm_require_postcard() returns trigger
language plpgsql set search_path='' as $$
begin
 if new.photo is null and new.body is null and new.kind in ('cells','atoms','forces','solar') then return new; end if;
 if new.kind='text' and new.photo is null and exists(
   select from csl_private.dm_checks t join csl_private.dm_launch l on l.singleton
   where t.approved and not t.spent and t.actor=new.sender and t.peer=case when new.sender=new.user_low then new.user_high else new.user_low end
    and t.request_id=new.request_id and t.kind='text' and t.created_at>now()-interval '90 seconds'
    and l.screened_text and l.audience<>'paused'
    and t.fingerprint=sha256(convert_to(jsonb_strip_nulls(jsonb_build_object('kind','text','text',new.body,
      'request',new.request_id,'reply',new.reply_to))::text,'UTF8'))
 ) then return new; end if;
 raise exception 'Only approved postcards and screened text may be sent.';
end $$;
create or replace function public.csl_classroom_messages(
  p_owner uuid, p_action text, p_peer uuid default null, p_data jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  controls csl_private.dm_launch;
  token uuid;
  fp bytea;
  picture bytea;
  existing uuid;
  uid uuid := auth.uid();
  lo uuid := least(uid,p_peer);
  hi uuid := greatest(uid,p_peer);
  edge csl_private.friendships;
  msg csl_private.dm_messages;
  rid uuid;
  category text;
  parent bigint;
  stamp text;
  rev bigint;
  marker bigint := 0;
  people jsonb;
  result jsonb;
  denied constant jsonb := '{"denied":true}';
  invalid constant jsonb := '{"invalid":true}';
begin
  if uid is null or uid is distinct from p_owner or not public.csl_has_access()
     or not csl_private.dm_available(uid,uid) then
    return '{"denied":true,"account":true}'::jsonb;
  end if;
  select * into controls from csl_private.dm_launch where singleton for share;
  if not found or controls.audience='paused' or
    (controls.audience='pilot' and not exists(select from csl_private.dm_pilot where account=uid)) then
    return '{"denied":true,"paused":true}'::jsonb;
  end if;
  if controls.audience='pilot' and p_peer is not null and not exists(select from csl_private.dm_pilot where account=p_peer) then
    return denied;
  end if;
  if p_data is null or jsonb_typeof(p_data)<>'object' or p_action is null then
    return invalid;
  end if;
  if p_action='inbox' then
    if p_peer is not null or p_data<>'{}'::jsonb then return invalid; end if;
    with friends as (
      select f.*, case when f.user_low=uid then f.user_high else f.user_low end as peer
      from csl_private.friendships f
      where uid in(f.user_low,f.user_high) and f.status='accepted' and f.blocked_by is null
    )
    select coalesce(jsonb_agg(jsonb_build_object(
        'key',f.peer,'name',p.display_name,'revision',coalesce(pair.revision,0),
        'photo_path',case when sp.share_photo then p.photo_path end,'avatar',get_byte(uuid_send(f.peer),15)%8,
        'paperId',case when controls.private_paper and st.paper_at>now()-interval '30 days' then st.paper_id end,
        'nickname',st.nickname,'theme',coalesce(st.theme,'meadow'),
        'muted',coalesce(st.muted,false),'unread',unread.total,
        'last',case when latest.id is not null then jsonb_build_object(
          'id',latest.id,'sent',floor(extract(epoch from latest.sent_at)*1000),
          'kind',latest.kind,'text',left(latest.body,120)) end)
        order by latest.id desc nulls last,p.display_name,f.peer),'[]'::jsonb)
    into people
    from friends f join public.csl_profiles p on p.user_id=f.peer
    join public.csl_social_profiles sp on sp.user_id=f.peer
    left join csl_private.dm_pairs pair on pair.user_low=f.user_low and pair.user_high=f.user_high
    left join csl_private.dm_member_state st on st.user_low=f.user_low
      and st.user_high=f.user_high and st.member=uid
    left join lateral (
      select id,sent_at,body,kind from csl_private.dm_messages m
      where m.kind<>'removed' and m.sent_at>now()-interval '30 days' and m.user_low=f.user_low and m.user_high=f.user_high order by id desc limit 1
    ) latest on true
    cross join lateral (
      select count(*) total from csl_private.dm_messages m
      where m.kind<>'removed' and m.sent_at>now()-interval '30 days' and m.user_low=f.user_low and m.user_high=f.user_high and m.sender=f.peer
        and m.id>coalesce(st.last_seen_id,0)
    ) unread
    where csl_private.dm_available(f.peer,uid)
      and (controls.audience='school' or exists(select from csl_private.dm_pilot where account=f.peer));
    return jsonb_build_object('actor',uid,'features',3,'delivery',4,
      'screenedText',controls.screened_text,'privatePaper',controls.private_paper,
      'realtime',exists(select from pg_publication_tables where pubname='supabase_realtime'
        and schemaname='public' and tablename='csl_mail_signals'),'friends',people,'retainedSince',floor(extract(epoch from (now()-interval '30 days'))*1000));
  end if;

  if p_peer is null or p_peer=uid then return denied; end if;
  -- Match the lock order of csl_social_action. It also serializes concurrent sends
  -- from one student so retries and the per-minute limit cannot race each other.
  if p_action in ('reserve','commit','clear_paper','send','seen','customize','mute','report','block','react','unsend') then
    perform 1 from public.csl_profiles where user_id in (lo,hi) order by user_id for update;
    perform pg_advisory_xact_lock(hashtextextended(lo::text||'/'||hi::text,2));
  end if;
  select * into edge from csl_private.friendships f where f.user_low=lo and f.user_high=hi;
  if not found or edge.status<>'accepted' or edge.blocked_by is not null
    or not csl_private.dm_available(uid,p_peer) or not csl_private.dm_available(p_peer,uid)
    then return denied;
  end if;
  -- Attachment delivery stays disabled regardless of wallpaper settings.
  if p_action='photo' then return invalid; end if;
  if p_action='paper' then
    if not controls.private_paper or p_data<>'{}'::jsonb then return invalid; end if;
    select jsonb_build_object('image',replace(encode(st.paper,'base64'),chr(10),''),'id',st.paper_id)
      into result from csl_private.dm_member_state st where st.user_low=lo and st.user_high=hi and st.member=uid
        and st.paper_at>now()-interval '30 days';
    return coalesce(result,'{"image":null}'::jsonb);
  elsif p_action='clear_paper' then
    if p_data<>'{}'::jsonb then return invalid; end if;
    update csl_private.dm_member_state set paper=null,paper_at=null,paper_id=null
      where user_low=lo and user_high=hi and member=uid;
    update csl_private.dm_checks set spent=true where actor=uid and peer=p_peer and kind='background' and not spent;
    return '{"ok":true}'::jsonb;
  elsif p_action in ('reserve','commit') then
    category:=p_data->>'kind';
    if coalesce(category,'') not in ('text','background') or jsonb_typeof(p_data->'request') is distinct from 'string'
       or (p_data->>'request') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then return invalid; end if;
    rid:=(p_data->>'request')::uuid;
    if category='text' then
      if not controls.screened_text or p_data-array['request','kind','reply','text']<>'{}'::jsonb
        or jsonb_typeof(p_data->'text') is distinct from 'string'
        or char_length(p_data->>'text') not between 1 and 1200 or p_data->>'text' !~ '[^[:space:]]'
        then return invalid; end if;
      if p_data?'reply' then
        if jsonb_typeof(p_data->'reply') is distinct from 'number' or (p_data->>'reply') !~ '^[1-9][0-9]{0,15}$'
          then return invalid; end if;
        parent:=(p_data->>'reply')::bigint;
      end if;
      select * into msg from csl_private.dm_messages m where m.sender=uid and m.request_id=rid;
      if found then
        if msg.user_low<>lo or msg.user_high<>hi or msg.kind<>'text' or msg.body is distinct from (p_data->>'text')
          or msg.reply_to is distinct from parent or msg.sent_at<=now()-interval '30 days' then return invalid; end if;
        return jsonb_build_object('row',csl_private.dm_letter(msg));
      end if;
      if parent is not null and not exists(select from csl_private.dm_messages where id=parent and user_low=lo and user_high=hi
          and kind<>'removed' and sent_at>now()-interval '30 days') then return invalid; end if;
      if csl_private.dm_flagged(p_data->>'text') or (p_data->>'text') ~ U&'[\202A-\202E\2066-\2069]' then
        return '{"revise":true}'::jsonb; end if;
      if (select count(*) from csl_private.dm_messages where sender=uid and sent_at>now()-interval '1 minute')>=45
        then return '{"limited":true}'::jsonb; end if;
    else
      if not controls.private_paper or p_data-array['request','kind','image','previous']<>'{}'::jsonb
        or jsonb_typeof(p_data->'image') is distinct from 'string' or length(p_data->>'image') not between 44 and 146668
        or (p_data->>'image') !~ '^[A-Za-z0-9+/]+={0,2}$' then return invalid; end if;
      begin
        picture:=decode(p_data->>'image','base64');
      exception when data_exception then return invalid; end;
      if not csl_private.dm_paper_webp(picture) then return invalid; end if;
      select paper_id into existing from csl_private.dm_member_state
        where member=uid and user_low=lo and user_high=hi and paper_at>now()-interval '30 days';
      if existing=rid then return jsonb_build_object('id',rid); end if;
      if existing::text is distinct from (p_data->>'previous') then return invalid; end if;
    end if;
    fp:=sha256(convert_to(p_data::text,'UTF8'));
    if p_action='reserve' then
      if (select count(*) from csl_private.dm_checks where actor=uid and created_at>now()-interval '1 minute')>=15
        or (category='background' and (select count(*) from csl_private.dm_checks
         where actor=uid and kind='background' and created_at>now()-interval '1 hour')>=6)
        then return '{"limited":true}'::jsonb; end if;
      if category='background' then
        update csl_private.dm_checks set spent=true where actor=uid and peer=p_peer and kind='background' and not spent;
      end if;
      insert into csl_private.dm_checks(actor,peer,request_id,kind,fingerprint)
        values(uid,p_peer,rid,category,fp) returning ticket into token;
      return jsonb_build_object('ticket',token);
    end if;
    select ticket into token from csl_private.dm_checks t where t.actor=uid and t.peer=p_peer and t.request_id=rid
      and t.kind=category and t.fingerprint=fp and t.approved and not t.spent and t.created_at>now()-interval '90 seconds'
      limit 1 for update;
    if not found then return invalid; end if;
    insert into csl_private.dm_pairs(user_low,user_high) values(lo,hi) on conflict do nothing;
    if category='text' then
      insert into csl_private.dm_messages(user_low,user_high,sender,request_id,kind,body,reply_to)
        values(lo,hi,uid,rid,'text',p_data->>'text',parent) returning * into msg;
      result:=jsonb_build_object('row',csl_private.dm_letter(msg));
    else
      insert into csl_private.dm_member_state(user_low,user_high,member,paper,paper_id,paper_at)
        values(lo,hi,uid,picture,rid,now()) on conflict(user_low,user_high,member)
        do update set paper=excluded.paper,paper_id=excluded.paper_id,paper_at=excluded.paper_at;
      result:=jsonb_build_object('id',rid);
    end if;
    update csl_private.dm_checks set spent=true where actor=uid and request_id=rid;
    return result;
  end if;
  if p_action='customize' then
    if p_data-array['nickname','theme']<>'{}'::jsonb
       or jsonb_typeof(p_data->'nickname') is distinct from 'string'
       or char_length(p_data->>'nickname')>32
       or (p_data->>'nickname') ~ U&'[[:cntrl:]\202A-\202E\2066-\2069]'
       or coalesce(p_data->>'theme','') not in ('meadow','aurora','sunset')
    then return invalid; end if;
    insert into csl_private.dm_pairs(user_low,user_high) values(lo,hi) on conflict do nothing;
    insert into csl_private.dm_member_state(user_low,user_high,member,nickname,theme)
      values(lo,hi,uid,nullif(btrim(p_data->>'nickname'),''),p_data->>'theme')
      on conflict(user_low,user_high,member) do update set nickname=excluded.nickname,theme=excluded.theme;
    return '{"ok":true}'::jsonb;
  end if;
  if p_action in ('since','seen','report','changes','react','unsend') or (p_action='history' and p_data?'cursor') then
    if ((case when p_action='react' then p_data-'reaction' else p_data end)-'cursor')<>'{}'::jsonb or jsonb_typeof(p_data->'cursor') is distinct from 'number'
      or (p_data->>'cursor') !~ '^[0-9]{1,16}$' then return invalid; end if;
    marker := (p_data->>'cursor')::bigint;
  end if;

  if p_action='changes' then
    return jsonb_build_object('changes',(select coalesce(jsonb_agg(jsonb_build_object(
      'id',m.id,'removed',m.kind='removed','revision',m.revision,
      'mine',case when uid=lo then m.reaction_low else m.reaction_high end,
      'theirs',case when uid=lo then m.reaction_high else m.reaction_low end
    ) order by m.revision),'[]'::jsonb)
      from (select * from csl_private.dm_messages where user_low=lo and user_high=hi
        and revision>marker and sent_at>now()-interval '30 days' order by revision limit 100) m));
  elsif p_action in ('react','unsend') then
    select * into msg from csl_private.dm_messages m where m.user_low=lo and m.user_high=hi
      and m.id=marker and m.sent_at>now()-interval '30 days';
    if not found then return invalid; end if;
    if p_action='unsend' then
      if msg.sender<>uid then return invalid; end if;
      if msg.kind='removed' then return '{"ok":true}'; end if;
    else
      stamp:=p_data->>'reaction';
      if msg.kind='removed' or not(p_data?'reaction') or
         (stamp is not null and stamp not in ('haha','heart','like','wow')) then return invalid; end if;
      if stamp is not distinct from (case when uid=lo then msg.reaction_low else msg.reaction_high end)
        then return '{"ok":true}'; end if;
    end if;
    update csl_private.dm_pairs set revision=revision+1 where user_low=lo and user_high=hi returning revision into rev;
    if p_action='unsend' then
      -- Keep the request id until normal expiry so a lost receipt cannot resurrect an unsent item.
      update csl_private.dm_messages set kind='removed',body=null,photo=null,reply_to=null,
        reaction_low=null,reaction_high=null,revision=rev where id=marker;
    else
      update csl_private.dm_messages set revision=rev,
        reaction_low=case when uid=lo then stamp else reaction_low end,
        reaction_high=case when uid=hi then stamp else reaction_high end where id=marker;
    end if;
    return '{"ok":true}';
  elsif p_action in ('history','since') then
    if p_data-'cursor'<>'{}'::jsonb then return invalid; end if;
    -- Always return chronological rows. Only advance a sync cursor through a full page.
    with batch as (
      (select m.* from csl_private.dm_messages m where p_action='history'
        and m.kind<>'removed' and m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and (marker=0 or m.id<marker)
        order by m.id desc limit 26)
      union all
      (select m.* from csl_private.dm_messages m where p_action='since'
        and m.kind<>'removed' and m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and m.id>marker
        order by m.id limit 26)
    ), page as (
      select b.* from batch b order by case when p_action='since' then b.id else -b.id end limit 25
    )
    select jsonb_build_object('more',(select count(*)>25 from batch),
      'rows',coalesce(jsonb_agg(csl_private.dm_letter(p::csl_private.dm_messages)
        order by p.id),'[]'::jsonb)) into result from page p;
    return result;
  elsif p_action='send' then
    -- Only a bounded, named activity may be shared. No free text, images or URLs.
    if p_data-array['request','text','kind','reply']<>'{}'::jsonb
       or jsonb_typeof(p_data->'text') is distinct from 'null'
       or coalesce(p_data->>'request','') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    then return invalid; end if;
    rid := (p_data->>'request')::uuid;
    category:=coalesce(p_data->>'kind','cells');
    if category not in ('cells','atoms','forces','solar') then return invalid; end if;
    if p_data?'reply' then
      if jsonb_typeof(p_data->'reply')<>'number' or (p_data->>'reply') !~ '^[1-9][0-9]{0,15}$' then return invalid; end if;
      parent:=(p_data->>'reply')::bigint;
    end if;
    select * into msg from csl_private.dm_messages m where m.sender=uid and m.request_id=rid;
    if found then
      if msg.sent_at<=now()-interval '30 days' or msg.user_low<>lo or msg.user_high<>hi
        or msg.kind<>category or msg.reply_to is distinct from parent then
        return invalid;
      end if;
      return jsonb_build_object('row',csl_private.dm_letter(msg));
    end if;
    if parent is not null and not exists(select from csl_private.dm_messages m where m.id=parent
       and m.user_low=lo and m.user_high=hi and m.kind<>'removed' and m.sent_at>now()-interval '30 days')
       then return invalid; end if;
    if (select count(*) from csl_private.dm_messages m where m.sender=uid
        and m.sent_at>=now()-interval '1 minute')>=45 then
      return '{"limited":true}'::jsonb;
    end if;
    insert into csl_private.dm_pairs values(lo,hi) on conflict do nothing;
    insert into csl_private.dm_messages(user_low,user_high,sender,request_id,kind,body,photo,reply_to)
    values(lo,hi,uid,rid,category,null,null,parent)
    returning * into msg;
    return jsonb_build_object('row',csl_private.dm_letter(msg));
  elsif p_action='seen' then
    if not exists(select 1 from csl_private.dm_messages m
      where m.kind<>'removed' and m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and m.id=marker) then return invalid; end if;
    insert into csl_private.dm_member_state as st(user_low,user_high,member,last_seen_id)
      values(lo,hi,uid,marker) on conflict(user_low,user_high,member)
      do update set last_seen_id=greatest(st.last_seen_id,excluded.last_seen_id);
  elsif p_action='mute' then
    if p_data-'enabled'<>'{}'::jsonb or jsonb_typeof(p_data->'enabled') is distinct from 'boolean'
      then return invalid; end if;
    insert into csl_private.dm_pairs values(lo,hi) on conflict do nothing;
    insert into csl_private.dm_member_state(user_low,user_high,member,muted)
      values(lo,hi,uid,(p_data->>'enabled')::boolean) on conflict(user_low,user_high,member)
      do update set muted=excluded.muted;
  elsif p_action='report' then
    if not exists(select 1 from csl_private.dm_messages m
      where m.kind<>'removed' and m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and m.sender=p_peer and m.id=marker)
      then return invalid; end if;

    insert into csl_private.dm_reports(message_id,reporter,sender,kind,body,sent_at,photo)
      select m.id, uid, m.sender, m.kind, m.body, m.sent_at,m.photo from csl_private.dm_messages m
      where m.id=marker and m.user_low=lo and m.user_high=hi and m.sender=p_peer
      and m.kind<>'removed' and m.sent_at>now()-interval '30 days' on conflict do nothing;

  elsif p_action='block' then
    if p_data<>'{}'::jsonb then return invalid; end if;
    perform public.csl_social_action('block',p_peer,null,edge.version,gen_random_uuid());
  else return invalid;
  end if;
  return '{"ok":true}'::jsonb;
end $$;
create or replace function csl_private.dm_configure(scope text, allow_text boolean, allow_paper boolean)
returns text language plpgsql set search_path='' as $$
begin
 if scope='paused' and (allow_text or allow_paper) then raise exception 'Pause all capabilities together'; end if;
 if scope='pilot' and (select count(*) from csl_private.dm_pilot)<2 then raise exception 'Expected at least two pilot accounts'; end if;
 if scope<>'paused' and not exists(select from cron.job where jobname='cozy-messages-retention-v1'
  and active and schedule='7 * * * *' and command='select csl_private.purge_classroom_messages()')
 then raise exception 'Check retention first'; end if;
 update csl_private.dm_launch set audience=scope,screened_text=allow_text,private_paper=allow_paper where singleton;
 update csl_private.dm_checks set spent=true where not spent;
 return scope;
end $$;
notify pgrst,'reload schema';
commit;
select audience,quick_chat,screened_text,private_paper from csl_private.dm_launch;
