-- STAGING ONLY. Run in a separate test project with the classroom schema.
-- Commits closed storage and a tester-only RPC. No accounts are enrolled.
-- Do not add this optional migration to setup.sql, upgrade.sql or Pages.
begin;
do $$
declare s jsonb := public.csl_backend_status();
begin
  if to_regprocedure('public.csl_classroom_messages(uuid,text,uuid,jsonb)') is not null then
    raise exception 'The classroom inbox and test inbox must use separate projects.';
  end if;
  if exists (select 1 from auth.users where coalesce(email,'') not like '%@example.test')
    then raise exception 'Use a separate test project with fictional @example.test logins only.';
  end if;
  if (s->>'platform') is distinct from '3' or (s->>'community') is distinct from '2'
     or to_regclass('csl_private.friendships') is null
     or to_regprocedure('csl_private.community_visible(uuid,uuid)') is null
  then raise exception 'Check platform 3 and community 2 first. No changes applied.';
  end if;
end $$;

-- @message-storage@
-- A single sorted pair is the thread. No rooms, invite codes or shared links.
-- Keep the pair independent of friendship deletion. Access must be checked each time.
create table if not exists csl_private.dm_pairs (
  user_low uuid references public.csl_profiles(user_id) on delete cascade,
  user_high uuid references public.csl_profiles(user_id) on delete cascade,
  primary key (user_low,user_high), check (user_low < user_high)
);
create table if not exists csl_private.dm_messages (
  id bigint generated always as identity primary key,
  user_low uuid not null, user_high uuid not null,
  sender uuid not null check (sender in (user_low,user_high)),
  request_id uuid not null, unique (sender,request_id),
  kind text not null check (kind in ('text','cells')),
  body text,
  sent_at timestamptz not null default now(),
  foreign key (user_low,user_high) references csl_private.dm_pairs on delete cascade,
  check ((kind='text' and body is not null and body ~ '[^[:space:]]' and char_length(body)<=1200)
         or (kind='cells' and body is null))
);
create index if not exists dm_by_pair on csl_private.dm_messages (user_low,user_high,id desc);
create table if not exists csl_private.dm_member_state (
  user_low uuid not null, user_high uuid not null,
  member uuid not null check (member in (user_low,user_high)),
  last_seen_id bigint not null default 0 check (last_seen_id>=0),
  muted boolean not null default false,
  primary key (user_low,user_high,member),
  foreign key (user_low,user_high) references csl_private.dm_pairs on delete cascade
);
-- @test-reports@
-- Report references alone do not provide moderation or a retention policy.
create table if not exists csl_private.dm_reports (
  message_id bigint references csl_private.dm_messages(id) on delete restrict,
  reporter uuid references public.csl_profiles(user_id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (message_id,reporter)
);
-- @message-permissions@
alter table csl_private.dm_pairs enable row level security;
alter table csl_private.dm_messages enable row level security;
alter table csl_private.dm_member_state enable row level security;
alter table csl_private.dm_reports enable row level security;
revoke all on csl_private.dm_pairs, csl_private.dm_messages,
  csl_private.dm_member_state, csl_private.dm_reports from public, anon, authenticated;
revoke all on sequence csl_private.dm_messages_id_seq from public, anon, authenticated;

-- @test-enrollment@
create table if not exists csl_private.dm_testers (
  user_id uuid primary key references public.csl_profiles(user_id) on delete cascade
);
alter table csl_private.dm_testers enable row level security;
revoke all on csl_private.dm_testers from public, anon, authenticated;
create index if not exists dm_sender_time on csl_private.dm_messages (sender,sent_at desc);

-- Use the same visibility checks as the Science friends directory. Both participants
-- must be active, listed, non-teacher testers, even after a conversation has started.
create or replace function csl_private.dm_available(target uuid, viewer uuid) returns boolean
language sql stable security invoker set search_path='' as $$
  select exists (select 1 from csl_private.dm_testers t where t.user_id=target)
    and exists (select 1 from auth.users u where u.id=target and u.email like '%@example.test')
    and csl_private.community_visible(target,viewer)
$$;
-- @message-operations@
create or replace function csl_private.dm_letter(m csl_private.dm_messages) returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('id',m.id,'sender',m.sender,'request',m.request_id,
    'text',m.body,'sent',floor(extract(epoch from m.sent_at)*1000))
$$;
revoke all on function csl_private.dm_available(uuid,uuid),
  csl_private.dm_letter(csl_private.dm_messages) from public,anon,authenticated;

-- One authenticated endpoint. p_owner only detects stale tabs. The session determines
-- the sender. This function never accepts a user-supplied queue of IDs or an activity URL.
create or replace function public.csl_messages(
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
        'key',f.peer,'name',p.display_name,'avatar',get_byte(uuid_send(f.peer),15)%8,
        'muted',coalesce(st.muted,false),'unread',unread.total,
        'last',case when latest.id is not null then jsonb_build_object(
          'id',latest.id,'sent',floor(extract(epoch from latest.sent_at)*1000),
          'text',left(latest.body,120)) end)
        order by latest.id desc nulls last,p.display_name,f.peer),'[]'::jsonb)
    into people
    from friends f join public.csl_profiles p on p.user_id=f.peer
    left join csl_private.dm_member_state st on st.user_low=f.user_low
      and st.user_high=f.user_high and st.member=uid
    left join lateral (
      select id,sent_at,body from csl_private.dm_messages m
      where m.sent_at>now()-interval '30 days' and m.user_low=f.user_low and m.user_high=f.user_high order by id desc limit 1
    ) latest on true
    cross join lateral (
      select count(*) total from csl_private.dm_messages m
      where m.sent_at>now()-interval '30 days' and m.user_low=f.user_low and m.user_high=f.user_high and m.sender=f.peer
        and m.id>coalesce(st.last_seen_id,0)
    ) unread
    where csl_private.dm_available(f.peer,uid);
    return jsonb_build_object('actor',uid,'friends',people,'retainedSince',floor(extract(epoch from (now()-interval '30 days'))*1000));
  end if;

  if p_peer is null or p_peer=uid then return denied; end if;
  -- Match the lock order of csl_social_action. It also serializes concurrent sends
  -- from one student so retries and the per-minute limit cannot race each other.
  if p_action in ('send','seen','mute','report','block') then
    perform 1 from public.csl_profiles where user_id in (lo,hi) order by user_id for update;
    perform pg_advisory_xact_lock(hashtextextended(lo::text||'/'||hi::text,2));
  end if;
  select * into edge from csl_private.friendships f where f.user_low=lo and f.user_high=hi;
  if not found or edge.status<>'accepted' or edge.blocked_by is not null
    or not csl_private.dm_available(uid,p_peer) or not csl_private.dm_available(p_peer,uid)
    then return denied;
  end if;
  if p_action in ('since','seen','report') or (p_action='history' and p_data?'cursor') then
    if (p_data-'cursor')<>'{}'::jsonb or jsonb_typeof(p_data->'cursor') is distinct from 'number'
      or (p_data->>'cursor') !~ '^[0-9]{1,16}$' then return invalid; end if;
    marker := (p_data->>'cursor')::bigint;
  end if;

  if p_action in ('history','since') then
    if p_data-'cursor'<>'{}'::jsonb then return invalid; end if;
    -- Always return chronological rows. Only advance a sync cursor through a full page.
    with batch as (
      (select m.* from csl_private.dm_messages m where p_action='history'
        and m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and (marker=0 or m.id<marker)
        order by m.id desc limit 26)
      union all
      (select m.* from csl_private.dm_messages m where p_action='since'
        and m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and m.id>marker
        order by m.id limit 26)
    ), page as (
      select b.* from batch b order by case when p_action='since' then b.id else -b.id end limit 25
    )
    select jsonb_build_object('more',(select count(*)>25 from batch),
      'rows',coalesce(jsonb_agg(csl_private.dm_letter(p::csl_private.dm_messages)
        order by p.id),'[]'::jsonb)) into result from page p;
    return result;
  elsif p_action='send' then
    if p_data-array['request','text']<>'{}'::jsonb or not (p_data?'text')
      or jsonb_typeof(p_data->'text') not in ('null','string')
      or coalesce(p_data->>'request','') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    then return invalid; end if;
    rid := (p_data->>'request')::uuid;
    content := p_data->>'text';
    if content is not null and (content !~ '[^[:space:]]' or char_length(content)>1200) then
      return invalid;
    end if;
    select * into msg from csl_private.dm_messages m where m.sender=uid and m.request_id=rid;
    if found then
      if msg.sent_at<=now()-interval '30 days' or msg.user_low<>lo or msg.user_high<>hi or msg.body is distinct from content then
        return invalid;
      end if;
      return jsonb_build_object('row',csl_private.dm_letter(msg));
    end if;
    -- A small classroom language check, not a substitute for reviewed moderation.
    if content ~* '\m(fuck(ing)?|shit|bitch|gago|tanga|putang[[:space:]]*ina|ulol)\M' then
      return '{"revise":true}'::jsonb;
    end if;
    if (select count(*) from csl_private.dm_messages m where m.sender=uid
        and m.sent_at>=now()-interval '1 minute')>=45 then
      return '{"limited":true}'::jsonb;
    end if;
    insert into csl_private.dm_pairs values(lo,hi) on conflict do nothing;
    insert into csl_private.dm_messages(user_low,user_high,sender,request_id,kind,body)
    values(lo,hi,uid,rid,case when content is null then 'cells' else 'text' end,content)
    returning * into msg;
    return jsonb_build_object('row',csl_private.dm_letter(msg));
  elsif p_action='seen' then
    if not exists(select 1 from csl_private.dm_messages m
      where m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and m.id=marker) then return invalid; end if;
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
      where m.sent_at>now()-interval '30 days' and m.user_low=lo and m.user_high=hi and m.sender=p_peer and m.id=marker)
      then return invalid; end if;
-- @test-save-report@
    insert into csl_private.dm_reports(message_id,reporter) values(marker,uid) on conflict do nothing;
-- @finish-operations@
  elsif p_action='block' then
    if p_data<>'{}'::jsonb then return invalid; end if;
    perform public.csl_social_action('block',p_peer,null,edge.version,gen_random_uuid());
  else return invalid;
  end if;
  return '{"ok":true}'::jsonb;
end $$;
revoke all on function public.csl_messages(uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.csl_messages(uuid,text,uuid,jsonb) to authenticated;
-- @test-commit@
notify pgrst,'reload schema';
commit;
