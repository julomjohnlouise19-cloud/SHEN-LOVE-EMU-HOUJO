-- Only in an isolated test project after messages-staging.sql.
-- Create these three fictional, confirmed logins through Auth first.
-- This enrolls test accounts only. Students cannot enroll themselves.
begin;
do $$
declare
  addresses text[] := array['student1@example.test','student2@example.test','noel@example.test'];
begin
  if exists (select 1 from auth.users where coalesce(email,'') not like '%@example.test')
    or (select count(distinct u.email) from auth.users u
      join public.csl_profiles p on p.user_id=u.id
      where u.email=any(addresses) and p.active and not exists
      (select 1 from public.csl_teachers where user_id=p.user_id))<>3
    then raise exception 'Use a test project containing the three active fictional student accounts.';
  end if;
  insert into csl_private.dm_testers(user_id)
    select id from auth.users where email=any(addresses) on conflict do nothing;
  -- Supabase dashboard accounts start with the same generic display name.
  update public.csl_profiles p
    set display_name=case u.email when 'student1@example.test' then 'Mika Reyes'
      when 'student2@example.test' then 'Lea Santos' else 'Noel Diaz' end
    from auth.users u where u.id=p.user_id and u.email=any(addresses) and p.display_name='Scientist';
end $$;
commit;
select count(*) as enrolled_testers from csl_private.dm_testers;
