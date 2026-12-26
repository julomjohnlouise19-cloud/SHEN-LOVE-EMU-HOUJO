-- Classroom reads v1. Apply after platform 3, community 2 and credit rankings 1.
-- Replaces read definitions only. Retain the same active-account and role checks.
begin;
set local lock_timeout = '5s';
do $$
begin
 if public.csl_backend_status()->>'credit_rankings' is distinct from '1'
   or public.csl_backend_status()->>'community' is distinct from '2'
   or not (select bool_and(relrowsecurity) from pg_class where oid in
      ('public.csl_profiles'::regclass,'public.csl_quiz_attempts'::regclass))
 then raise exception 'Check community v2, credit rankings and classroom RLS.'; end if;
end $$;

-- The caller and role do not vary by row. Keep RLS and the explicit student
-- index predicate even when a generic query plan is selected by PostgREST.
alter policy csl_profiles_read on public.csl_profiles using
 ((select public.csl_has_access()) and (user_id=(select auth.uid()) or (select public.csl_is_teacher())));
alter policy csl_attempts_read on public.csl_quiz_attempts using
 ((select public.csl_has_access()) and (user_id=(select auth.uid()) or (select public.csl_is_teacher())));

create or replace function public.csl_list_records(p_limit integer default 100,p_offset integer default 0)
returns table(id uuid,user_id uuid,display_name text,grade integer,section text,deck_id text,level text,mode text,correct integer,total integer,received_at timestamptz,responses jsonb)
language sql stable security invoker set search_path='' as $$
 with page as (
   select a.id,a.user_id,a.deck_id,a.level,a.mode,a.correct,a.total,a.received_at,a.responses
   from (
     select * from public.csl_quiz_attempts where not (select public.csl_is_teacher()) and user_id=(select auth.uid())
     union all
     select * from public.csl_quiz_attempts where (select public.csl_is_teacher())
   ) a order by a.received_at desc,a.id desc
   limit greatest(1,least(coalesce(p_limit,100),100)) offset greatest(0,least(coalesce(p_offset,0),1000000))
 )
 select a.id,a.user_id,p.display_name,p.grade,p.section,a.deck_id,a.level,a.mode,a.correct,a.total,a.received_at,a.responses
 from page a join public.csl_profiles p on p.user_id=a.user_id order by a.received_at desc,a.id desc;
$$;

-- This private relation is evaluated as the caller. Bind all names at creation
-- time and allow the planner to push down a single user ID or join a whole page.
create or replace function csl_private.visible_students(viewer uuid)
returns table(user_id uuid, display_name text, grade integer, username text, share_grade boolean, shared_photo text)
language sql stable security invoker
begin atomic
 select p.user_id,p.display_name,p.grade,s.username,s.share_grade,case when s.share_photo then p.photo_path end
 from public.csl_profiles p join public.csl_social_profiles s using(user_id)
 where viewer is not null and p.active and s.listed
 and not exists(select from public.csl_teachers t where t.user_id=p.user_id)
 and not exists(select from csl_private.friendships f where f.user_low=least(p.user_id,viewer)
   and f.user_high=greatest(p.user_id,viewer) and f.status='blocked');
end;
revoke all on function csl_private.visible_students(uuid) from public,anon,authenticated;
create or replace function csl_private.community_visible(target uuid,viewer uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from csl_private.visible_students(viewer) p where p.user_id=target);
$$;

create or replace function public.csl_credit_leaderboard(p_scope text default 'school',p_offset integer default 0,p_grade integer default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=csl_private.actor(); result jsonb;
begin
 if p_scope is null or p_scope not in ('school','friends') or p_offset is null or p_offset<0 or p_offset>100000 or (p_grade is not null and p_grade not between 7 and 10) then raise exception 'Choose a valid class-credit ranking view.'; end if;
 with balances as (
  select p.user_id,p.display_name account_name,w.credits
  from csl_private.visible_students(uid) p join public.csl_wallets w using(user_id)
  where (p_grade is null or (p.share_grade and p.grade=p_grade))
  and (p_scope='school' or p.user_id=uid or exists(select 1 from csl_private.friendships f where f.user_low=least(p.user_id,uid) and f.user_high=greatest(p.user_id,uid) and f.status='accepted'))
 ), ranked as (select *,dense_rank() over(order by credits desc) rank from balances), paged as (
  select * from ranked order by credits desc,account_name,user_id limit 20 offset p_offset
 ), cards as (
  select r.*,csl_private.community_card(r.user_id,uid)||jsonb_build_object('rank',r.rank,'credits',r.credits) card
  from (select * from paged union all
        select * from ranked where user_id=uid and not exists(select from paged where user_id=uid)) r
 )
 select jsonb_build_object('basis','class_credits',
  'rows',coalesce((select jsonb_agg(c.card order by c.credits desc,c.account_name,c.user_id)
                   from cards c join paged using(user_id)),'[]'),
 'total',(select count(*) from ranked),'you',(select card from cards where user_id=uid),'server_now',now()) into result;
 return result;
end $$;
revoke all on function public.csl_credit_leaderboard(text,integer,integer) from public,anon;
grant execute on function public.csl_credit_leaderboard(text,integer,integer) to authenticated;

create or replace function public.csl_classmate_directory(p_query text default '',p_active_only boolean default false,p_offset integer default 0) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=csl_private.actor(); query text:=lower(regexp_replace(btrim(coalesce(p_query,'')),'^@','')); result jsonb;
begin
 if char_length(query)>254 or (query<>'' and char_length(query)<2) or position(chr(10) in query)>0 or position(chr(13) in query)>0 or p_active_only is null or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Enter an account name or existing sign-in and choose a valid page.'; end if;
 with candidates as (
  select p.user_id,p.display_name,pr.last_active_at,coalesce(pr.last_active_at>now()-interval '2 minutes',false) recent
  from csl_private.visible_students(uid) p left join csl_private.social_presence pr using(user_id)
  where p.user_id<>uid and
   (query='' or (position('@' in query)=0 and (position(query in lower(p.display_name))>0 or lower(coalesce(p.username,''))=query))
    or exists(select 1 from auth.users u where u.id=p.user_id and
      (lower(u.email)=query or (position('@' in query)=0 and (lower(split_part(u.email,'@',1))=query or lower(u.raw_user_meta_data->>'username')=query)))))
 ), filtered as (select * from candidates where not p_active_only or recent), paged as (
  select * from filtered order by recent desc,last_active_at desc nulls last,display_name,user_id limit 20 offset p_offset
 )
 select jsonb_build_object('rows',coalesce((select jsonb_agg(csl_private.community_card(user_id,uid) order by recent desc,last_active_at desc nulls last,display_name,user_id) from paged),'[]'),
 'total',(select count(*) from filtered),'active_count',(select count(*) from candidates where recent)) into result;
 return result;
end $$;
revoke all on function public.csl_classmate_directory(text,boolean,integer) from public,anon;
grant execute on function public.csl_classmate_directory(text,boolean,integer) to authenticated;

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
 ), paged as (
  select target,version,updated_at from chosen order by updated_at desc,target limit 20 offset p_offset
 ), cards as (
  select case when p_kind='blocked' then jsonb_build_object('user_id',c.target,'username',case when s.listed and p.active then s.username else '' end,'display_name',case when s.listed and p.active then p.display_name else 'Hidden scientist' end,'photo_path',null,'bio','','grade',null,'points',0,'correct',0,'answers',0,'discoveries',0,'level',1,'relationship','blocked','friendship_version',c.version)
   else csl_private.community_card(c.target,uid) end card,c.updated_at,c.target
  from paged c join public.csl_profiles p on p.user_id=c.target left join public.csl_social_profiles s on s.user_id=c.target
 )
 select jsonb_build_object('rows',coalesce((select jsonb_agg(card order by updated_at desc,target) from cards),'[]'),'total',(select count(*) from chosen)) into result;
 return result;
end $$;
revoke all on function public.csl_friend_list(text,integer) from public,anon;
grant execute on function public.csl_friend_list(text,integer) to authenticated;

commit;
