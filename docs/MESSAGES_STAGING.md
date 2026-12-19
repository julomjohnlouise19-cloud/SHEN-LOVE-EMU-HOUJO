# The Cozy Science Lab · Private Messages test

Use a separate Supabase test project. **Leave the existing classroom project and GitHub Pages unchanged.** The older SQL rehearsal ended with ROLLBACK. You do not need to edit that file or run it again.

## 1. Set up a test project

1. In the [Supabase dashboard](https://supabase.com/dashboard), use an empty, separate test project. Keep student data out of this project. Leave public signup off under **Authentication → Sign In / Providers** and keep email/password sign-in available. Use the dashboard to create the test accounts below.
2. If this test project already reports platform 3, community 2 and 972 questions, skip the classroom setup. For an empty test project, load `supabase/setup.sql` once through a direct PostgreSQL connection. The complete classroom script exceeds the dashboard editor’s single-query size limit. Leave the existing classroom project alone.
3. Under **Authentication → Users → Add user → Create new user**, create these three accounts with separate test passwords. Enable **Auto Confirm User**. These fictional addresses cannot receive mail. Do not send invitations by email.

| Sign-in | Name | Role in the test |
| --- | --- | --- |
| student1@example.test | Mika Reyes | Sends the invitation |
| student2@example.test | Lea Santos | Accepts and shares a Cells postcard |
| noel@example.test | Noel Diaz | Stays outside the friendship |

4. With Node.js 24 installed, open a terminal in the folder with the single-file preview. Print the combined installer with `node Cozy-Messages.mjs --sql`. The supplied **Cozy-Messages-Install.txt** contains the same SQL. With a repository checkout, run `node --import tsx scripts/messages-setup.ts` after installing dependencies.
5. In the test project's **SQL Editor → New query**, paste just that SQL and choose **Run**. Expect **enrolled_testers = 3** and **messages_installed = true**. If the check fails, verify the selected test project and the three confirmed addresses. Keep any existing accounts intact.

The combined installer wraps `supabase/messages-staging.sql` and `supabase/messages-testers.sql` in one transaction after verifying the accounts. A failed enrollment rolls back the installation. Repeating a successful installation preserves the test conversation. No friendships are created automatically. Temporary developer files under `scripts/` are never SQL Editor input. Keep row level security enabled. No public table grants, public Realtime channels, Storage bucket changes, SMTP changes or service-role key are needed for Messages. The test client checks for updates every three seconds while its tab is visible.

## 2. Open the private preview

The regular site also supports this test on the separate project. In a private build configured for that project's Supabase URL and publishable key, sign in normally. No Messages flag or extra installer is required after enrollment. The classroom backend stays unchanged. The UI checks the current verified account and project. The database decides whether each request is permitted.

For a quick check, open **Together → Science friends → My friends**. Choose **Message** beside an accepted friend. The site checks the latest inbox before opening a conversation. Use **Back to inbox** to return to Messages. Partner games are separate. JERRY can explain both paths.

With the single-file preview, run `node Cozy-Messages.mjs`. It uses only Node.js 24 and listens on the local computer. It does not run the SQL or create users.

With a source checkout, use the following commands in the folder containing `package.json`.

```sh
npm ci --no-audit --no-fund
npm run preview:messages
```

At the two prompts enter the **test** Project URL from Supabase Connect and the **publishable** key from Settings → API Keys. The key starts with `sb_publishable_`. Keep passwords, database URLs and secret keys out of the launcher and chat. The launcher refuses the known classroom project and serves a local preview. The portable file configures the test project in memory. The source launcher writes a local test build with public configuration. Keep both off Pages.

Open the Local URL printed by the launcher in two separate browser profiles, such as a regular window and a private window. Two ordinary tabs share a sign-in. Use a third profile for Noel. Keep the terminal open.

## 3. Walk the conversation

1. Sign in as Mika and Lea separately. If a setup screen opens, finish the test profile and keep classroom sharing enabled.
2. As Mika, choose **Together → Messages → Open Science friends**, find Lea and select **Add friend**. Try **Together → Messages** before acceptance. Lea should not be available yet.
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

Run `CSL_SITE=true npm run e2e:messages` to exercise the ordinary connected build at the Pages base path with both launcher flags disabled. The same suite covers a stale shortcut after a sharing change, keyboard focus, reload during a postcard, and privacy checks. The tests use the isolated PostgreSQL setup below.

Run `npm run pack:messages` to write `dist-rehearsal/Cozy-Messages.mjs` using placeholder configuration. Run `CSL_PORTABLE=true npm run e2e:messages` on a POSIX shell to test that file against the isolated database. The launcher prompts separately for the project URL and publishable key. Its `--sql` option only prints SQL.

`npm run e2e:messages` requires Docker on /var/run/docker.sock, the postgres:17-alpine image and Chromium. Set CHROMIUM_PATH if needed. It launches the staging build, signs in two browser contexts with simulated Auth, and passes their Supabase client calls to the real SQL functions in an isolated PostgreSQL container. The HTTP bridge substitutes for hosted PostgREST. It does not prove hosted credentials, email delivery or physical phone behavior. No production credentials are used. The ordinary build excludes this test surface. The repository README also covers a separate local SQLite demonstration.

## Classroom integration

For the official site use the [classroom guide](MESSAGES.md). Keep these rehearsal instructions and their three test users on the separate project. The two installers reject mixed installations.
