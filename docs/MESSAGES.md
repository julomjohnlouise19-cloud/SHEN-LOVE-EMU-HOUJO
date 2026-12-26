# Private Messages for Science friends

**Existing v4 classroom** — Use the [current database guide](DATABASE.md) for the v5 upgrade and optional Quick Chat trial. Skip earlier installers on this project.

## Current deployment

The owner last reported a v4 pilot with two accepted friends, seven attempted text checks and no approved or saved drafts. The v5 website keeps v4 compatibility. Switching to Quick Chat is a separate, owner-only step. Its database function accepts only the 94 complete phrases from the picker. It checks the same recipient, reply and quota rules as postcards and requires no external screening service. Search stays in memory on the sender’s device. Private photo backgrounds and custom text cannot be enabled alongside Quick Chat.

In the separate external screening mode, custom text and owner-only backgrounds require a fresh decision on the exact payload. The authenticated API checks the pair, quotas, draft and any quoted original before review and at commit. A 90-second ticket is valid only for that user, peer and draft. The private quota table keeps a fingerprint and identifiers for one hour plus the hourly cleanup delay. No unapproved content is saved by the application. The processor's separate data controls require approval. The server limits screening to 15 attempts per minute and six wallpaper checks per hour per sender. Messages share a limit of 45 sends per minute. Backgrounds expire after 30 days and can be removed sooner. Photo attachments remain disabled. The owner reviews only reported items. No private table is subscribed to Realtime. A per-account change signal requests a fresh, permission-checked sync. Polling continues when push delivery is unavailable.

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
