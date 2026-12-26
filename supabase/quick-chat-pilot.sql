-- Existing two-person pilot only. No grants, audience changes or new members.
begin;
set local lock_timeout='5s';
do $$
begin
  lock table csl_private.dm_pilot in share mode;
  perform from csl_private.dm_launch where singleton and audience='pilot' and not private_paper for update;
  if not found or (select count(*) from csl_private.dm_pilot)<>2
     or not exists(select from csl_private.friendships f
        join csl_private.dm_pilot a on a.account=f.user_low
        join csl_private.dm_pilot b on b.account=f.user_high
        where f.status='accepted' and f.blocked_by is null
          and csl_private.dm_available(a.account,b.account)
          and csl_private.dm_available(b.account,a.account))
  then raise exception 'Check pilot audience, two eligible friends and disabled photos. No changes applied.'; end if;
  perform csl_private.dm_configure('pilot',false,false);
  update csl_private.dm_launch set quick_chat=true where singleton;
end $$;
commit;
select audience,quick_chat,screened_text,private_paper from csl_private.dm_launch;
