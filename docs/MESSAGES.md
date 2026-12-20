# Private Messages for Science friends

## Upgrade an existing classroom

If Messages already works, run **only** [messages-classroom-v2.sql](../supabase/messages-classroom-v2.sql). On GitHub choose **Copy raw file**. As project owner, open a new query in the [school SQL Editor](https://supabase.com/dashboard/project/qevqgbuyboeudxlhfiik/sql/new), paste the whole file and click **Run**. Expect **messages_version = 2** and **retention_scheduled = true**. Refresh the site. There is no Storage bucket, public upload link or second build to configure.

For a school without the original Messages service, first run [messages-classroom-v1.sql](../supabase/messages-classroom-v1.sql) once, check for version 1 and an active cleanup job, then run v2 separately. Both scripts check prerequisites. Keep the private schema restricted. The fictional staging installer belongs on a separate test project.

## Using Messages

- In **Science friends**, accept an invitation. Open **Together → Messages** and select a friend. Both must be active, listed students with verified email. Tap the profile image in the list or the name in the conversation to see their shared details. Photo, bio and grade use the existing classroom sharing choices.
- The envelope opens **Add postcard**. Select Cells, Atoms, Forces or Solar System. **Try it** opens a short practice activity. Answers and results stay private.
- The picture button prepares a still image and shows it before sending. Share only schoolwork you have permission to share. Recipients choose **View photo**. The server checks the file container and dimensions. It does not screen image content. Photos can be copied by the recipient.
- Use the dots beside a message to reply, react, remove a reaction, report an incoming message or unsend your own. Unsending clears its contents from both chats, including quoted previews, on sync. It cannot remove copies a recipient saved. A prior report stays available to the reviewer.
- The original service still allows text and Cells postcards before v2 is installed. Other media and message actions appear only after the server confirms support. Never substitute a rehearsal endpoint for classroom delivery.

For a school smoke test, use two authorized accounts and an unrelated third account. Confirm that both friends can reopen their conversation, the third account has no access, blocked friends cannot exchange updates, and the friend's hidden details stay hidden. Test offline retry, a reply, reaction and unsend using harmless content.

## Privacy and owner review

Every load, refresh and write checks account access. Only accepted, unblocked friends can exchange text, approved activities and photos. A photo is resized to at most 960 pixels per side and 110,000 bytes. The private database stores its WebP frame with the message. A rolling limit allows up to 25 active photo messages per sender per 24 hours. Monitor database size. There are no arbitrary file URLs, scores or answer records. A basic language filter can miss harmful text. Muting hides previews. Blocking stops both directions. A report copies the selected incoming message to a private queue. There is no automatic email notification or emergency response.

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

Revert the website commit and use the normal Pages checks if the previous interface is needed. Preserve accounts, learning data, friendships, private tables and browser storage. Reapply the reviewed v2 upgrade to resume after resolving the problem.

## Developer verification

Run `npm run backend:sql` after editing the SQL template or shared operations. Check generated files with `npm run backend:sql -- --check`. Use `CSL_CLASSROOM=true npm run e2e:messages` for the classroom build on the Pages path. It uses fictional Auth, an isolated PostgreSQL database, and a scheduler fixture that executes the registered cleanup statement. The hosted scheduler and real email delivery require separate verification.
