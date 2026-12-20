-- The Cozy Science Lab | Messages upgrade 2. Run once in the school SQL Editor.
-- Requires the classroom v1 installation. No file buckets or public table grants.
begin;
do $$ begin
  if to_regprocedure('csl_private.dm_require_postcard()') is not null
  then raise exception 'Cannot downgrade the classroom safety hold.'; end if;
  if to_regprocedure('public.csl_classroom_messages(uuid,text,uuid,jsonb)') is null or
     to_regclass('csl_private.dm_testers') is not null or
     not exists(select from cron.job where jobname='cozy-messages-retention-v1' and active)
  then raise exception 'Check the classroom v1 installer and its active retention job first.'; end if;
end $$;

alter table csl_private.dm_pairs add column if not exists revision bigint not null default 0;
alter table csl_private.dm_reports add column if not exists photo bytea;
alter table csl_private.dm_messages
  add column if not exists photo bytea,
  add column if not exists reply_to bigint,
  add column if not exists reaction_low text check(reaction_low in ('heart','bulb','star','seedling')),
  add column if not exists reaction_high text check(reaction_high in ('heart','bulb','star','seedling')),
  add column if not exists revision bigint not null default 0,
  drop constraint if exists dm_messages_kind_check,
  drop constraint if exists dm_messages_check1,
  drop constraint if exists dm_payload_v2;
alter table csl_private.dm_messages add constraint dm_payload_v2 check (
  (kind='text' and body is not null and body ~ '[^[:space:]]' and char_length(body)<=1200 and photo is null)
  or (kind in ('cells','atoms','forces','solar','removed') and body is null and photo is null)
  or (kind='photo' and body is null and photo is not null and octet_length(photo) between 32 and 110000)
);
create index if not exists dm_changed on csl_private.dm_messages(user_low,user_high,revision) where revision>0;

-- Only opaque, bounded, single-frame WebP from the photo composer. No metadata chunks.
create or replace function csl_private.dm_webp(b bytea) returns boolean
language plpgsql immutable strict set search_path='' as $$
declare n int:=octet_length(b); chunk int;
begin
  if n<32 or n>110000 or substring(b,1,4)<>decode('52494646','hex')
    or substring(b,9,8)<>decode('5745425056503820','hex')
    or substring(b,24,3)<>decode('9d012a','hex') or (get_byte(b,20)&1)<>0
    or get_byte(b,7)<>0 or get_byte(b,19)<>0 then return false; end if;
  chunk:=get_byte(b,16)+256*get_byte(b,17)+65536*get_byte(b,18);
  return get_byte(b,4)+256*get_byte(b,5)+65536*get_byte(b,6)=n-8
    and chunk+mod(chunk,2)=n-20
    and get_byte(b,26)+256*get_byte(b,27) between 1 and 960
    and get_byte(b,28)+256*get_byte(b,29) between 1 and 960;
end $$;
revoke all on function csl_private.dm_webp(bytea) from public,anon,authenticated;

-- Check whole words, common substitutions, spacing and repeated letters.
create or replace function csl_private.dm_flagged(content text) returns boolean
language plpgsql immutable strict set search_path='' as $$
declare v text := translate(lower(normalize(content,NFKC)), '013457@$', 'oieastas');
begin
  v:=regexp_replace(v,U&'[\200B-\200D\2060\FEFF]','','g');
  return v ~ '(^|[^a-z])(n+[ ._*-]*[i!]+[ ._*-]*g+[ ._*-]*g+[ ._*-]*(a+|e+[ ._*-]*r+)s?|f+[ ._*-]*u+[ ._*-]*c+[ ._*-]*k+(ing|er|ed|ers|s)?|s+[ ._*-]*h+[ ._*-]*[i!]+[ ._*-]*t+(ty)?|b+[i!]+t+c+h+|asshole|motherfucker|bullshit|faggot|g+[ ._*-]*a+[ ._*-]*g+[ ._*-]*[oa]+|ta+nga+|ta+ra+nta+do+|u+lo+l+|bo+bo+|pu+ta+(ng[ ._*-]*i+na+(mo)?)?|pu[ ._*-]*ta|pakyu|pota|hinayupak|punyeta|leche|peste[ ._*-]*ka|kupal|buang|tang[ ._*-]*ina(mo)?)([^a-z]|$)';
end $$;
revoke all on function csl_private.dm_flagged(text) from public,anon,authenticated;

create or replace function csl_private.dm_letter(m csl_private.dm_messages) returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('id',m.id,'sender',m.sender,'request',m.request_id,
    'text',m.body,'kind',m.kind,
    'mine',case when auth.uid()=m.user_low then m.reaction_low else m.reaction_high end,
    'theirs',case when auth.uid()=m.user_low then m.reaction_high else m.reaction_low end,
    'replyId',m.reply_to,
    'reply',(select jsonb_build_object('id',r.id,'sender',r.sender,'text',left(r.body,120),'kind',r.kind,
        'sent',floor(extract(epoch from r.sent_at)*1000))
      from csl_private.dm_messages r where r.id=m.reply_to and r.user_low=m.user_low and r.user_high=m.user_high
        and r.kind<>'removed' and r.sent_at>now()-interval '30 days'),
    'sent',floor(extract(epoch from m.sent_at)*1000))
$$;
revoke all on function csl_private.dm_available(uuid,uuid),
  csl_private.dm_letter(csl_private.dm_messages) from public,anon,authenticated;

-- One authenticated endpoint. p_owner only detects stale tabs. The session determines
-- the sender. This function never accepts a user-supplied queue of IDs or an activity URL.
create or replace function public.csl_classroom_messages(
  p_owner uuid, p_action text, p_peer uuid default null, p_data jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  lo uuid := least(uid,p_peer);
  hi uuid := greatest(uid,p_peer);
  edge csl_private.friendships;
  msg csl_private.dm_messages;
  rid uuid;
  content text;
  category text;
  picture bytea;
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
    where csl_private.dm_available(f.peer,uid);
    return jsonb_build_object('actor',uid,'features',2,'friends',people,'retainedSince',floor(extract(epoch from (now()-interval '30 days'))*1000));
  end if;

  if p_peer is null or p_peer=uid then return denied; end if;
  -- Match the lock order of csl_social_action. It also serializes concurrent sends
  -- from one student so retries and the per-minute limit cannot race each other.
  if p_action in ('send','seen','mute','report','block','react','unsend') then
    perform 1 from public.csl_profiles where user_id in (lo,hi) order by user_id for update;
    perform pg_advisory_xact_lock(hashtextextended(lo::text||'/'||hi::text,2));
  end if;
  select * into edge from csl_private.friendships f where f.user_low=lo and f.user_high=hi;
  if not found or edge.status<>'accepted' or edge.blocked_by is not null
    or not csl_private.dm_available(uid,p_peer) or not csl_private.dm_available(p_peer,uid)
    then return denied;
  end if;
  if p_action in ('since','seen','report','photo','changes','react','unsend') or (p_action='history' and p_data?'cursor') then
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
  elsif p_action in ('photo','react','unsend') then
    select * into msg from csl_private.dm_messages m where m.user_low=lo and m.user_high=hi
      and m.id=marker and m.sent_at>now()-interval '30 days';
    if not found then return invalid; end if;
    if p_action='photo' then
      if msg.kind<>'photo' then return invalid; end if;
      return jsonb_build_object('photo',replace(encode(msg.photo,'base64'),chr(10),''));
    elsif p_action='unsend' then
      if msg.sender<>uid then return invalid; end if;
      if msg.kind='removed' then return '{"ok":true}'; end if;
    else
      stamp:=p_data->>'reaction';
      if msg.kind='removed' or not(p_data?'reaction') or
         (stamp is not null and stamp not in ('heart','star','bulb','seedling')) then return invalid; end if;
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
    if p_data-array['request','text','kind','photo','reply']<>'{}'::jsonb or not (p_data?'text')
      or jsonb_typeof(p_data->'text') not in ('null','string')
      or coalesce(p_data->>'request','') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    then return invalid; end if;
    rid := (p_data->>'request')::uuid;
    content := p_data->>'text';
    category:=coalesce(p_data->>'kind',case when content is null then 'cells' else 'text' end);
    if category not in ('text','cells','atoms','forces','solar','photo')
       or (category='text')<>(content is not null) or (category='photo')<>(p_data?'photo') then return invalid; end if;
    if category='photo' then
      if jsonb_typeof(p_data->'photo')<>'string' or length(p_data->>'photo')>146668 then return invalid; end if;
      begin
        picture:=decode(p_data->>'photo','base64');
      exception when data_exception then return invalid; end;
      if not csl_private.dm_webp(picture) then return invalid; end if;
    end if;
    if p_data?'reply' then
      if jsonb_typeof(p_data->'reply')<>'number' or (p_data->>'reply') !~ '^[1-9][0-9]{0,15}$' then return invalid; end if;
      parent:=(p_data->>'reply')::bigint;
    end if;
    if content is not null and (content !~ '[^[:space:]]' or char_length(content)>1200) then
      return invalid;
    end if;
    select * into msg from csl_private.dm_messages m where m.sender=uid and m.request_id=rid;
    if found then
      if msg.sent_at<=now()-interval '30 days' or msg.user_low<>lo or msg.user_high<>hi or msg.body is distinct from content
        or msg.kind<>category or msg.photo is distinct from picture or msg.reply_to is distinct from parent then
        return invalid;
      end if;
      return jsonb_build_object('row',csl_private.dm_letter(msg));
    end if;
    if parent is not null and not exists(select from csl_private.dm_messages m where m.id=parent
       and m.user_low=lo and m.user_high=hi and m.kind<>'removed' and m.sent_at>now()-interval '30 days')
       then return invalid; end if;
    if csl_private.dm_flagged(content) then return '{"revise":true}'; end if;
    if category='photo' and (select count(*) from csl_private.dm_messages m where m.sender=uid and m.kind='photo'
      and m.sent_at>now()-interval '1 day')>=25 then return '{"photoLimit":true}'; end if;
    if (select count(*) from csl_private.dm_messages m where m.sender=uid
        and m.sent_at>=now()-interval '1 minute')>=45 then
      return '{"limited":true}'::jsonb;
    end if;
    insert into csl_private.dm_pairs values(lo,hi) on conflict do nothing;
    insert into csl_private.dm_messages(user_low,user_high,sender,request_id,kind,body,photo,reply_to)
    values(lo,hi,uid,rid,category,content,picture,parent)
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
revoke all on function public.csl_classroom_messages(uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.csl_classroom_messages(uuid,text,uuid,jsonb) to authenticated;

create or replace function public.csl_backend_status() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('version',1,'questions',(select count(*) from csl_private.questions),'platform',3,
 'accounts',case when to_regprocedure('public.csl_scientist_profile(uuid)') is null then 0 else 1 end,
 'community',case when to_regprocedure('public.csl_classmate_directory(text,boolean,integer)') is not null then 2 when to_regprocedure('public.csl_social_home()') is not null then 1 else 0 end,
 'profile_styles',case when to_regprocedure('public.csl_profile_styles(uuid[])') is null then 0 else 1 end,
 'credit_rankings',case when to_regprocedure('public.csl_credit_leaderboard(text,integer,integer)') is null then 0 else 1 end,
 'daily_calendar',case when to_regprocedure('public.csl_daily_calendar()') is null then 0 else 1 end,
 'message_tools',case when to_regprocedure('csl_private.dm_webp(bytea)') is null then 0 else 2 end,
 'classroom_messages',case when to_regprocedure('public.csl_classroom_messages(uuid,text,uuid,jsonb)') is null then 0 else 1 end,
 'daily_wheel',case when to_regprocedure('public.csl_daily_wheel()') is null then 0 else 1 end);
$$;
revoke all on function public.csl_backend_status() from public;
grant execute on function public.csl_backend_status() to anon,authenticated;
notify pgrst,'reload schema';
commit;
select public.csl_backend_status()->>'message_tools' as messages_version, exists(select 1 from cron.job where jobname='cozy-messages-retention-v1' and active) as retention_scheduled;
