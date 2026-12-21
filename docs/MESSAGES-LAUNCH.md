# Messages launch · owner checklist

The published school project is qevqgbuyboeudxlhfiik. Its public status already returned platform 3, community 2, 972 questions, message tools 3 and the postcard guard. The owner confirmed hourly retention, paused delivery, signup and reset. Leave Auth, email settings, the v3 installer, GitHub variables and storage buckets alone. Never run v2. No Node installation or database password is needed.

**The school owner has already confirmed version 4, paused, false, false, true, true. Skip installer steps for this school.** Verify the latest cleanup result and the owner status, then start at step 2. The migration adds delivery version 4 beside the existing v3 postcard protocol. The public message_tools field intentionally stays 3 for older clients. Only the owner query below shows the private delivery configuration. Use the first two steps for postcards. Only the optional third step needs an external processor. Leave all school delivery paused until the checks below pass.

## 1. Confirm the target and install once, paused

Use [Supabase SQL Editor](https://supabase.com/dashboard/project/qevqgbuyboeudxlhfiik/sql/new) in the school project. Choose New query and Run. On a separate school-approved staging project, use its own dashboard instead. Do not clone student records into a test project. The v4 upgrade requires the installed classroom v3, not the isolated legacy tester service.

```sql
select public.csl_backend_status()->>'message_tools' as tools,
 public.csl_backend_status()->>'postcard_guard' as guarded,
 to_regclass('csl_private.dm_launch') is not null as installed,
 (select count(*) from csl_private.dm_pilot) as pilot_count,
 (select r.status from cron.job_run_details r join cron.job j using(jobid)
  where j.jobname='cozy-messages-retention-v1' order by r.start_time desc limit 1) as last_cleanup;
```

Expect 3, true, false, 0 and succeeded on the first school installation. If installed is true, skip the migration and check the owner status below. If a cleanup job is running wait for its result. If missing or failed check Supabase → Integrations → Cron → Jobs → cozy-messages-retention-v1 → History. Stop on unexpected access, guard or scheduler results. Confirm a recoverable backup in Database → Backups before changing the school schema.

Open a fresh query, paste the **whole** [messages-classroom-v4.sql](../supabase/messages-classroom-v4.sql) from this candidate and select Run once. Expected first result is 4, paused, false, false, true, true. The last two flags confirm Realtime publication and the insert guard. If Realtime is false, leave delivery paused and check Database → Publications → supabase_realtime. Only csl_mail_signals should be added for this feature. Never publish private message tables. A failed transaction leaves v3 in place. Open a new query to check the result before retrying. Never reset the database.

```sql
select audience, screened_text, private_paper,
 exists(select from pg_publication_tables where pubname='supabase_realtime'
   and schemaname='public' and tablename='csl_mail_signals') as realtime,
 (public.csl_backend_status()->>'postcard_guard')::boolean as guarded
from csl_private.dm_launch;
```

## 2. Verify the website and test only an authorized pair

Use the tested build with the matching v4 UI. The last verified v4 release is 019c446, [Pages run 50654852201](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/50654852201). In [GitHub Actions](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions) open Deploy The Cozy Science Lab and match the commit. Check both jobs including Verify the live homepage and assets. Stop if either fails. Do not dispatch a second deployment. With the owner query still showing paused, sign in with a fictional student. Together → Messages should say sharing is paused.

In an approved isolated rehearsal or explicitly authorized hosted pilot, use only fictional, email-confirmed student profiles. In Science friends → Sharing choices make both listed. Send and accept a friend invitation. In Supabase → Authentication → Users copy the two User UIDs privately. Replace only the two quoted placeholders below in SQL Editor. The transaction refuses an unexpected roster and school-wide access.

```sql
begin;
do $$
declare ids uuid[]:=array['FIRST-TEST-UID'::uuid,'SECOND-TEST-UID'::uuid];
begin
 if (select audience from csl_private.dm_launch) <> 'paused'
    or exists(select from csl_private.dm_pilot where not account=any(ids))
    or ids[1]=ids[2]
    or not csl_private.dm_available(ids[1],ids[2])
    or not csl_private.dm_available(ids[2],ids[1])
    or not exists(select from csl_private.friendships where user_low=least(ids[1],ids[2])
          and user_high=greatest(ids[1],ids[2]) and status='accepted' and blocked_by is null)
 then raise exception 'Check test pair, paused state and roster'; end if;
 insert into csl_private.dm_pilot(account) select unnest(ids) on conflict do nothing;
end $$;
select csl_private.dm_configure('pilot',false,false);
commit;
```

Expect pilot. Reopen Messages in two different browsers. Try New message → select friend → Add postcard → Cells. Check delivery without refresh, unread count, Try it, Back, quoted postcard, Haha, Heart, Like, Wow, Unsend, private nickname and theme, and reload. Confirm a third unlisted account is denied. Test mute and report. Check the private review queue in the owner guide. Retain the approved escalation process. Confirm blocking denies history and delivery both ways. Leave the pilot paused after testing. Restore friendship only with both testers' agreement if continuing. For a repeat pilot keep the same two test IDs. Never add a class to the test roster.

## 3. Optional screened text and private backgrounds

Skip this entire step for a postcard-only launch. This option sends new drafts or wallpaper images to OpenAI for screening. The school must first approve the processor, costs, age rules, consent, retention and data handling. Follow [under-18 API guidance](https://platform.openai.com/docs/guides/safety-checks/under-18-api-guidance) and [data controls](https://platform.openai.com/docs/guides/your-data). Ensure required Zero Data Retention is in force before processing any covered student data. The application does not know the age of each student. Do not enable school-wide screening if the complete audience is not covered. ChatGPT access alone does not provide API billing.

1. In the school's [OpenAI API project](https://platform.openai.com/api-keys) choose Create new secret key with only the required moderation and chat completion permissions. Confirm access to omni-moderation-latest and gpt-4.1-mini. Set usage alerts in the project. Never put this key in GitHub, Vite, SQL, browser settings or chat.
2. Open Supabase → Edge Functions → Secrets. Save SCHOOL_SCREEN_KEY with that value. After processor approval save SCHOOL_SCREEN_APPROVED with value yes. Use Supabase's built-in project URL, anon key and service role environment variables. Do not copy service credentials anywhere. For a private staging frontend only, set SCHOOL_ORIGIN to its exact HTTPS origin without a path. The official GitHub origin is the default.
3. In Edge Functions → Deploy a new function → Via Editor name it screen-message. Replace index.ts with the complete [function source](../supabase/functions/screen-message/index.ts) and Deploy. Keep JWT verification enabled. If already deployed, compare source before updating. HTTP 401, unsupported signing keys, missing secrets or a failed provider call are stop conditions. Keep the capability off and correct the service configuration. Never turn off Auth to fix them.
4. With only the same two fictional profiles in the pilot and an accepted friendship, run the following in SQL Editor. Keep either optional flag false until ready. A separate hosted test is required for each capability.

```sql
select csl_private.dm_configure('pilot',true,true);
```

Expect pilot. Reopen Messages. Test normal English, Filipino and Taglish science questions, quoted replies, known harassment samples, a non-identifying nature picture and a harmless screenshot containing writing. Require normal classroom conversation to pass and unsafe or uncertain content to stay out. Verify no duplicate after reconnect and no visible recipient attachment. Under Conversation settings → Private background check approval, removal, reload and privacy on the other account. Simulate an unavailable provider in isolation. Verify nothing new is delivered without approval. Verify messages are absent after 30 days and reported evidence is separately limited to 90 days in fixtures. Review processor usage and the actual Cron run. No automated classifier is reliable for every language or context. If uncertain, keep that flag false.

## 4. Launch only the verified scope or stop

Use the same SQL Editor. After the hosted checks, review policy and explicit school release approval, run exactly one applicable command. Postcards include reactions, quoted postcard replies, unsend, private nicknames, preset themes, reporting, mute and block. School mode still requires two active verified listed students with an accepted, unblocked friendship.

```sql
select csl_private.dm_configure('school',false,false);
```

For approved text only use `select csl_private.dm_configure('school',true,false);`. For approved backgrounds only use `select csl_private.dm_configure('school',false,true);`. For both fully verified capabilities use `select csl_private.dm_configure('school',true,true);`. Expect school and verify the exact flags with the owner status query in step 1. Refresh both authorized test sessions and repeat the relevant actions. Do not make changes with real student accounts.

**Emergency pause at any step after installation**

```sql
select csl_private.dm_configure('paused',false,false);
```

Expect paused. Recheck access after reload. New calls are refused and outstanding screening tickets invalidated. Previously displayed content cannot be recalled from a device. If the function itself is unavailable use the emergency RPC revoke in [the owner guide](MESSAGES.md). Keep cleanup running. If necessary revert only the website to the last successful commit through the normal deployment checks. Keep the protected schema, learning data, Auth, reports and browser storage. Never run v2 or rebuild the database.
