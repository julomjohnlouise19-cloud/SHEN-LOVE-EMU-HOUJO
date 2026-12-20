# Private Messages for Science friends

## General release and optional pilot

The general website works with classroom delivery paused. The published school project currently reports an installed classroom endpoint without the v3 guard. A browser update cannot close that older endpoint. Before releasing the school build, apply the reviewed [direct v3 migration](../supabase/messages-classroom-v3.sql) as one transaction. This file accepts an existing classroom v1 installation. No intermediate installer, service key, storage bucket or client upload is needed.

The default pilot roster is empty. The authenticated RPC refuses every account outside that roster, including on a restored tab. Both participants must be admitted, verified, visible, unblocked student friends. There is no automatic enrollment. The general release requires no pilot accounts. A later, separately authorized pilot should use only designated fictional accounts on an isolated project. Site access alone grants no pilot permissions.

Only named activities may be sent. Free text, attachment delivery and image retrieval are disabled by the server. The older English and Filipino patterns are a limited display filter. Historical text can still appear until it expires. A future background photo must be private to its owner and the selected conversation. Uploads and image review are outside this release. No photo is sent as a chat attachment. Existing profile sharing is separate.

## Installation and validation

Use the school project qevqgbuyboeudxlhfiik. Preserve a restorable backup before changing the database. Rehearse in isolation. The migration checks platform 3, community 2, the classroom schema, private table RLS and grants, and an active hourly cleanup job. It refuses the test inbox. It does not change the learning schema or alter the cleanup schedule.

In Supabase SQL Editor use only the complete messages-classroom-v3.sql from this candidate. The expected first result is messages_version 3, retention_scheduled true, delivery_paused true and postcard_guard true. Rerunning preserves any existing pilot roster. Check Cron after the next scheduled run. An unexpected result is a stop condition. Keep school delivery paused. If a prerequisite fails inside the transaction, roll back the failed transaction and inspect the exception. Never rebuild the school database to fix a failed check.

The public status function exposes only a version and the existence of the guard. The release check refuses an installed older school service. Verify actual restrictions separately using authorized isolated accounts. Test denial for a third account, a blocked pair, new text and photos. Test a quoted postcard, retry, mute, report, unsend, private preferences, logout and re-entry. No production enrollment is performed by the migration or by the release workflow.

## Using Messages in an authorized pilot

- In **Science friends**, accept an invitation. Open **Together → Messages** and select a friend. Tap their name for shared details.
- Use **Add postcard** to choose Cells, Atoms, Forces or Solar System. **Try it** opens an activity. Back returns to the thread. Scores and answers remain private.
- **Conversation settings → Nickname and theme** stores a private nickname and Meadow, Aurora or Sunset for your side of one conversation. Reset and save to restore the shared name and default paper.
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
