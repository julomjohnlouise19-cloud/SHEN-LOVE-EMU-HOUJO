# The Cozy Science Lab · Private Messages test

This is a separate test build. **Leave the existing classroom project and GitHub Pages unchanged.** The older SQL rehearsal ended with ROLLBACK. You do not need to edit that file or run it again.

## 1. Set up a test project

1. In the [Supabase dashboard](https://supabase.com/dashboard), use an empty, separate test project. Keep student data out of this project. Leave public signup off under **Authentication → Sign In / Providers** and keep email/password sign-in available. Use the dashboard to create the test accounts below.
2. Open **SQL Editor → New query**. On a fresh project only, paste all of `supabase/setup.sql` from the extracted kit and choose **Run**. This installs the classroom schema and science content. If the **test** project already has platform 3 and community 2, skip this file.
3. In a new query, run the entire `supabase/messages-staging.sql`. It installs private storage and one authenticated function. It starts with an empty tester list. The script refuses a project containing any account outside `@example.test`.
4. Under **Authentication → Users → Add user → Create new user**, create these three accounts with unique test passwords. Choose **Auto Confirm User** for each. These fictional addresses cannot receive mail. Do not invite anyone.

| Sign-in | Name | Role in the test |
| --- | --- | --- |
| student1@example.test | Mika Reyes | Sends the invitation |
| student2@example.test | Lea Santos | Accepts and shares a Cells postcard |
| noel@example.test | Noel Diaz | Stays outside the friendship |

5. Run the entire `supabase/messages-testers.sql` in a new query. Expect **enrolled_testers = 3**. The script enrolls these addresses only. It gives generic profiles their fictional names and leaves friendship decisions to the app.

Run only the three files named above from the `supabase` folder. Never run the files in `scripts` in SQL Editor. Keep Row Level Security enabled. No public table grants, public Realtime channels, Storage bucket changes, SMTP changes or service-role key are needed for Messages. The test client checks for updates every three seconds while its tab is visible. Opening public Broadcast access is unnecessary.

## 2. Open the private preview

Install Node.js 24. Extract the **whole** kit and open a terminal in the folder containing `package.json`. Run the following commands in order.

```sh
npm ci --no-audit --no-fund
npm run preview:messages
```

At the two prompts enter the **test** Project URL from Supabase Connect and the **publishable** key from Settings → API Keys. The key starts with `sb_publishable_`. Keep passwords, database URLs and secret keys out of the launcher and chat. The launcher refuses the known classroom project and serves a local preview. The compiled test folder contains the public test configuration. Do not upload it.

Open the Local URL printed by the launcher in two separate browser profiles, such as a regular window and a private window. Two ordinary tabs share a sign-in. Use a third profile for Noel. Keep the terminal open.

## 3. Walk the conversation

1. Sign in as Mika and Lea separately. If a setup screen opens, finish the test profile and keep classroom sharing enabled.
2. As Mika, open **Science friends**, find Lea and select **Add friend**. Try **Together → Messages** before acceptance. Lea should not be available yet.
3. As Lea, open **Science friends → Invitations** and choose **Accept invitation**.
4. As Mika, open **Together → Messages → New message**, search for Lea and send a question. Check the unread count as Lea.
5. As Lea, open Mika's thread and reply. Choose **Add postcard → Send Cells postcard**. As Mika, choose **Try it**, then Back. Reload and check that the same history returns.
6. Leave Noel unrelated. Noel must not see either conversation. Return to Mika’s thread with Lea. Try **Conversation settings → Mute**, then **Report message** on a received message. Test **Block friend** last. Blocking changes the Science Friends relationship and closes the thread for both users.

The built-in language check covers a small set of English and Filipino terms. It cannot guarantee moderation. Reports stay in the private test database and do not notify a teacher. A Cells postcard carries only the approved activity reference. Replies, answers, grades and notebooks are not bundled with a postcard.

## Stop or reverse the test

Press Ctrl+C to stop the launcher. To close access for all testers while preserving their test history, run the following only in the isolated test project's SQL Editor.

```sql
delete from csl_private.dm_testers;
```

The next authorized check will deny access. Close any open test tabs. Re-enrollment restores eligibility for still-accepted friends. Removing access does not erase messages. There is no automatic expiry or live moderation queue in this test. Before a student rollout, agree on retention, deletion, escalation, responsible reviewers and student privacy notices. A production review and separate authorization are required.

## Developer verification

`npm run e2e:messages` requires Docker on /var/run/docker.sock, the postgres:17-alpine image and Chromium. Set CHROMIUM_PATH if needed. It launches the staging build, signs in two browser contexts with simulated Auth, and passes their Supabase client calls to the real SQL functions in an isolated PostgreSQL container. The HTTP bridge substitutes for hosted PostgREST. It does not prove hosted credentials, email delivery or physical phone behavior. No production credentials are used. The ordinary build excludes this test surface. The repository README also covers a separate local SQLite demonstration.
