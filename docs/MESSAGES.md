# Private Messages for Science friends

## Turn on delivery in the existing school project

1. Open [messages-classroom-v1.sql](../supabase/messages-classroom-v1.sql) on GitHub and choose **Copy raw file**. Use the whole file, from the opening comment through the final `retention_scheduled;`.
2. Open the [school SQL Editor](https://supabase.com/dashboard/project/qevqgbuyboeudxlhfiik/sql/new) as project owner, confirm the project, paste into a new query and choose **Run**. Expect **messages_version = 1** and **retention_scheduled = true**. If an error appears, stop and retain the error text without any keys or student information. Keep table access private. The installer checks for the existing platform, Science friends and daily wheel, and rejects rehearsal tables. It installs pg_cron if needed. Repeating it preserves conversations and refreshes the same scheduled job.
3. Refresh the website or choose **Check again** in **Together → Messages**. The same website detects the new service. No build, Node.js, storage bucket, test account enrollment or extra API key is required.

For a school smoke test, use two authorized student accounts with verified email, active profiles and directory sharing on. In **Science friends**, send and accept one invitation. Open **Together → Messages**, select the friend, send a short text and use **Add postcard**. On the other account open **Try it** and return to the same thread. Reopen Messages and confirm history. Confirm a third account cannot see this conversation. Never use the staging installer or full setup script to enable delivery here.

## Privacy and owner review

Every load, refresh and write checks account access. Only accepted, unblocked friends can exchange text and a fixed Cells activity. There are no attachments, grades, answer records or arbitrary activity links. A basic language filter can miss harmful text. Muting hides previews. Blocking stops both directions. A report copies the selected incoming message to a private queue. There is no automatic email notification or emergency response.

The project owner checks the queue regularly in the SQL Editor and escalates safety concerns to school staff. Keep the results private. A Cells postcard has kind `cells` and no text.

```sql
select message_id, reporter, sender, kind, body, sent_at, created_at
from csl_private.dm_reports
where reviewed_at is null and sent_at > now() - interval '90 days'
order by created_at;
```

After handling a report, substitute the two identifiers from that row in this owner-only query.

```sql
update csl_private.dm_reports set reviewed_at = now()
where message_id = <message_id> and reporter = '<reporter_uuid>'::uuid
  and reviewed_at is null;
```

Students lose access to a message at 30 days. Report evidence is kept separately for 90 days from the original send, including after review. The cleanup job runs hourly at minute 7. Physical deletion is on the next run. These windows apply to live tables. The project backup policy is separate. Check the scheduled job after the first hour and investigate failures in **Supabase → Cron**.

```sql
select d.start_time, d.status, d.return_message
from cron.job_run_details d join cron.job j using (jobid)
where j.jobname = 'cozy-messages-retention-v1'
order by d.start_time desc limit 5;
```

## Pause and recovery

To pause new API access immediately, run this as owner. Keep the cleanup job running.

```sql
revoke execute on function public.csl_classroom_messages(uuid,text,uuid,jsonb)
from public, anon, authenticated;
```

Revert the website commit and use the normal Pages checks if the previous interface is needed. Preserve accounts, learning data, friendships, private tables and browser storage. Reapply the reviewed installer to resume after resolving the problem.

## Developer verification

Run `npm run backend:sql` after editing the SQL template or shared operations. Check generated files with `npm run backend:sql -- --check`. Use `CSL_CLASSROOM=true npm run e2e:messages` for the classroom build on the Pages path. It uses fictional Auth, an isolated PostgreSQL database, and a scheduler fixture that executes the registered cleanup statement. The hosted scheduler and real email delivery require separate verification.
