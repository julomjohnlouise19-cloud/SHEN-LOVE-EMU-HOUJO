# Private Messages for Science friends

## Candidate scope

This build assumes an activity-only school inbox. Accepted, unblocked, verified student friends can exchange Discovery Postcards, reply with another activity, react, mute, report and unsend. Older history uses the existing retention limits. There are no rooms. Guests and teachers have no student inbox.

**Free text and photo exchange are on hold.** The existing English and Filipino patterns are a limited display filter. They cannot reliably screen multilingual messages. A bounded WebP is a file format check only. There is no approved image review service. The candidate blocks new text and photo delivery and photo retrieval. Existing text can still appear in history. Approved, private conversation backgrounds, nicknames and chat themes are outside this release. Account-level profile sharing choices are separate.

The school UI hides those controls even against v1 and v2. **The old RPC can still accept direct requests from older clients.** The site change alone cannot enforce the hold. Do not release against an older school RPC. A verified v3 migration and an authorized hosted smoke test are required before a school rollout.

## Migration rehearsal and approval

Use a disposable database with fictional data. Do not run these steps on the live school project during review.

1. Confirm the project, back up messages, reports and learning records, and verify a restore in isolation. Check the current classroom version and active retention job. The tester inbox belongs to a different project.
2. On a fresh local schema use the generated setup, then the classroom [v1](../supabase/messages-classroom-v1.sql), [v2](../supabase/messages-classroom-v2.sql) and [v3](../supabase/messages-classroom-v3.sql) scripts in order. A v2 installation needs only v3. For v1, stage v2 and v3 in one transaction with a single outer BEGIN and COMMIT. The individual scripts contain their own transaction boundaries. Exclude their intermediate COMMIT, BEGIN and result queries when composing the transaction. Do not leave an intermediate v2 endpoint available. Roll back on any failure.
3. Verify messages_version 3, retention_scheduled true, the backed-up row counts, one active cleanup job and no direct student table grants. Only the server-authorized pair can see history, poll changes or write approved cards. Verify text and photo rejection using the RPC as well as the browser.
4. With two authorized friends and an unrelated student, check reconnect, idempotent retry, hidden profile fields, report, block and expiry. Keep the service paused if any permission check fails. Real student access and uploads require explicit separate approval.

## Using Messages

- In **Science friends**, accept an invitation. Open **Together → Messages** and select a friend. Tap their name for shared details.
- Use **Add postcard** to choose Cells, Atoms, Forces or Solar System. **Try it** opens an activity. Back returns to the thread. Scores and answers remain private.
- Use **Message options** for Haha, Heart, Like, Wow, Reply, Report or Unsend. Repeating the selected reaction removes it. Older reactions remain readable. Removing an original also clears its quoted preview on sync. Unsend cannot remove a recipient's own copy or previously filed evidence.

## Privacy and owner review

Each load, refresh and write checks current access. Muting hides the preview. Blocking stops both directions. A report copies the selected incoming item into a private queue. There is no automatic email notification or emergency response. Historical reported photos remain available only through the private owner review process.

The project owner checks the queue regularly in the SQL Editor and escalates safety concerns to school staff. Keep the results private. Postcards show the activity in the kind column. Photo evidence is kept in the same owner-only report row.

```sql
select message_id, reporter, sender, kind, body, sent_at, created_at
from csl_private.dm_reports
where reviewed_at is null and sent_at > now() - interval '90 days'
order by created_at;
```

For a reported photo, replace the numeric message ID below and use the private SQL Editor. View the resulting WebP only on a trusted device. Never paste evidence into an external decoder or a public issue.

```sql
select 'data:image/webp;base64,' || replace(encode(photo,'base64'),chr(10),'') as private_image
from csl_private.dm_reports
where message_id = 123 and kind = 'photo' and sent_at > now() - interval '90 days';
```

After handling a report, substitute the two identifiers from that row in this owner-only query.

```sql
update csl_private.dm_reports set reviewed_at = now()
where message_id = <message_id> and reporter = '<reporter_uuid>'::uuid
  and reviewed_at is null;
```

Students lose access to a message at 30 days. Report evidence is kept separately for 90 days from the original send, including after review. Unsent items retain a minimal record, including the request ID, until ordinary cleanup to prevent a duplicate retry. The cleanup job runs hourly at minute 7. Physical deletion is on the next run. These windows apply to live tables. The project backup policy is separate. Check the scheduled job after the first hour and investigate failures in **Supabase → Cron**.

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

Revert the website commit and use the normal Pages checks if the previous interface is needed. Preserve accounts, learning data, friendships, private tables and browser storage. Keep the v3 hold and retention in place through rollback. Only restore execute permission after the approved fix passes the same privacy checks.

## Developer verification

Run `npm run backend:sql` after editing the SQL template or shared operations. Check generated files with `npm run backend:sql -- --check`. Use `CSL_CLASSROOM=true npm run e2e:messages` for the classroom build on the Pages path. It uses fictional Auth, an isolated PostgreSQL database, and a scheduler fixture that executes the registered cleanup statement. The hosted scheduler and real email delivery require separate verification.
