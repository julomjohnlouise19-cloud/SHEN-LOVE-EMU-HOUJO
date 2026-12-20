-- The Cozy Science Lab | Direct classroom v1 -> v3. Also accepts an existing v2 or v3.
-- Owner only. Run the whole file. No attachment endpoint is installed, even temporarily.
-- Starts with zero admitted accounts. A rerun preserves an existing pilot roster.
begin;
set local lock_timeout = '5s';
do $$
declare s jsonb := public.csl_backend_status();
begin
  if to_regclass('csl_private.dm_launch') is not null then
    raise exception 'Delivery v4 is installed. Use the owner pause control.';
  end if;
  if s->>'platform' is distinct from '3' or s->>'community' is distinct from '2'
     or s->>'classroom_messages' is distinct from '1'
     or coalesce((s->>'message_tools')::int,0) not in (0,2,3)
     or to_regprocedure('public.csl_classroom_messages(uuid,text,uuid,jsonb)') is null
     or to_regprocedure('public.csl_messages(uuid,text,uuid,jsonb)') is not null
     or to_regclass('csl_private.dm_testers') is not null
     or to_regprocedure('csl_private.dm_available(uuid,uuid)') is null
     or to_regprocedure('csl_private.purge_classroom_messages()') is null
  then raise exception 'Expected the school classroom v1, v2 or v3 schema. No changes applied.'; end if;
  if (select count(*) from cron.job where jobname='cozy-messages-retention-v1' and active
      and schedule='7 * * * *' and command='select csl_private.purge_classroom_messages()')<>1
  then raise exception 'Expected the active hourly classroom retention job.'; end if;
  if (select count(*) from pg_catalog.pg_class where relnamespace='csl_private'::regnamespace
      and relname in ('dm_pairs','dm_messages','dm_reports','dm_member_state')
      and relrowsecurity and not has_table_privilege('anon',oid,'SELECT,INSERT,UPDATE,DELETE')
      and not has_table_privilege('authenticated',oid,'SELECT,INSERT,UPDATE,DELETE'))<>4
  then raise exception 'Stop and review classroom table grants and RLS.'; end if;
end $$;

-- Keep existing pairs, history, evidence and the cleanup schedule. Only a project
-- owner may admit fictional testers. Both endpoints of a pair must be listed.
create table if not exists csl_private.dm_pilot (
  account uuid primary key references public.csl_profiles(user_id) on delete cascade
);
alter table csl_private.dm_pilot enable row level security;
revoke all on csl_private.dm_pilot from public,anon,authenticated;
alter table csl_private.dm_member_state
  add column if not exists nickname text check (char_length(nickname) between 1 and 32),
  add column if not exists theme text not null default 'meadow' check (theme in ('meadow','aurora','sunset'));
alter table csl_private.dm_pairs add column if not exists revision bigint not null default 0;
-- Photo columns only preserve prior v2 evidence. The RPC never returns image bytes.
alter table csl_private.dm_reports add column if not exists photo bytea;
alter table csl_private.dm_messages
  add column if not exists photo bytea,
  add column if not exists reply_to bigint,
  add column if not exists reaction_low text,
  add column if not exists reaction_high text,
  add column if not exists revision bigint not null default 0,
  drop constraint if exists dm_messages_kind_check,
  drop constraint if exists dm_messages_check1,
  drop constraint if exists dm_payload_v2,
  drop constraint if exists dm_payload_v3,
  add constraint dm_payload_v3 check (
    (kind='text' and body is not null and body ~ '[^[:space:]]' and char_length(body)<=1200 and photo is null)
    or (kind in ('cells','atoms','forces','solar','removed') and body is null and photo is null)
    or (kind='photo' and body is null and photo is not null and octet_length(photo) between 32 and 110000)
  ),
  drop constraint if exists dm_messages_reaction_low_check,
  drop constraint if exists dm_messages_reaction_high_check,
  add constraint dm_messages_reaction_low_check check(reaction_low in ('heart','bulb','star','seedling','haha','like','wow')),
  add constraint dm_messages_reaction_high_check check(reaction_high in ('heart','bulb','star','seedling','haha','like','wow'));

-- Protect the table even if an older sending endpoint is restored by accident.
-- Existing messages still support reactions, reports and unsend.
create or replace function csl_private.dm_require_postcard() returns trigger
language plpgsql set search_path='' as $$
begin
  if new.kind not in ('cells','atoms','forces','solar') or new.body is not null or new.photo is not null
  then raise exception 'Only approved discovery postcards may be sent.'; end if;
  return new;
end $$;
revoke all on function csl_private.dm_require_postcard() from public,anon,authenticated;
create or replace trigger dm_require_postcard before insert on csl_private.dm_messages
  for each row execute function csl_private.dm_require_postcard();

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
  if not exists(select from csl_private.dm_pilot where account=uid) then
    return '{"denied":true,"paused":true}'::jsonb;
  end if;
  if p_peer is not null and not exists(select from csl_private.dm_pilot where account=p_peer) then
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
      and exists(select from csl_private.dm_pilot where account=f.peer);
    return jsonb_build_object('actor',uid,'features',3,'friends',people,'retainedSince',floor(extract(epoch from (now()-interval '30 days'))*1000));
  end if;

  if p_peer is null or p_peer=uid then return denied; end if;
  -- Match the lock order of csl_social_action. It also serializes concurrent sends
  -- from one student so retries and the per-minute limit cannot race each other.
  if p_action in ('send','seen','customize','mute','report','block','react','unsend') then
    perform 1 from public.csl_profiles where user_id in (lo,hi) order by user_id for update;
    perform pg_advisory_xact_lock(hashtextextended(lo::text||'/'||hi::text,2));
  end if;
  select * into edge from csl_private.friendships f where f.user_low=lo and f.user_high=hi;
  if not found or edge.status<>'accepted' or edge.blocked_by is not null
    or not csl_private.dm_available(uid,p_peer) or not csl_private.dm_available(p_peer,uid)
    then return denied;
  end if;
  -- Never disclose unscreened image bytes, even to a prior recipient.
  if p_action='photo' then return invalid; end if;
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
revoke all on function public.csl_classroom_messages(uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.csl_classroom_messages(uuid,text,uuid,jsonb) to authenticated;

create or replace function public.csl_backend_status() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('version',1,'questions',(select count(*) from csl_private.questions),'platform',3,
 'accounts',case when to_regprocedure('public.csl_scientist_profile(uuid)') is null then 0 else 1 end,
 'community',case when to_regprocedure('public.csl_classmate_directory(text,boolean,integer)') is not null then 2 when to_regprocedure('public.csl_social_home()') is not null then 1 else 0 end,
 'profile_styles',case when to_regprocedure('public.csl_profile_styles(uuid[])') is null then 0 else 1 end,
 'credit_rankings',case when to_regprocedure('public.csl_credit_leaderboard(text,integer,integer)') is null then 0 else 1 end,
 'daily_calendar',case when to_regprocedure('public.csl_daily_calendar()') is null then 0 else 1 end,
 'postcard_guard',to_regclass('csl_private.dm_pilot') is not null
   and exists(select from pg_catalog.pg_trigger where tgrelid=to_regclass('csl_private.dm_messages')
     and tgname='dm_require_postcard' and tgenabled='O'),
 'message_tools',case when to_regprocedure('csl_private.dm_require_postcard()') is not null then 3
   when to_regprocedure('csl_private.dm_webp(bytea)') is not null then 2 else 0 end,
 'classroom_messages',case when to_regprocedure('public.csl_classroom_messages(uuid,text,uuid,jsonb)') is null then 0 else 1 end,
 'daily_wheel',case when to_regprocedure('public.csl_daily_wheel()') is null then 0 else 1 end);
$$;
revoke all on function public.csl_backend_status() from public;
grant execute on function public.csl_backend_status() to anon,authenticated;
notify pgrst,'reload schema';
commit;
select (public.csl_backend_status()->>'message_tools')::int as messages_version,
  exists(select from cron.job where jobname='cozy-messages-retention-v1' and active) as retention_scheduled,
  not exists(select from csl_private.dm_pilot) as delivery_paused,
  exists(select from pg_trigger where tgrelid='csl_private.dm_messages'::regclass
    and tgname='dm_require_postcard' and tgenabled='O') as postcard_guard;
