# The Cozy Science Lab · Database guide

## Existing school project

Use the [SQL Editor](https://supabase.com/dashboard/project/qevqgbuyboeudxlhfiik/sql/new) as the project owner. The last owner check showed delivery v4, a two-person pilot, screened text on and no approved or saved drafts. Public status cannot confirm private launch settings. Check **Database → Backups** for a recoverable backup or use your school's existing backup process before applying DDL.

1. Open [classroom-v5-upgrade.sql](../supabase/classroom-v5-upgrade.sql). Use **Copy raw file**. In SQL Editor choose **New query**, paste everything with no selection and click **Run**. Expect `classroom_version = 5`, `postcard_guard = true`, `quick_chat = false` on first install and the previous audience and screening flags. The migration keeps all members and data. Rerunning it preserves existing Quick Chat settings. No other installation script is needed.
2. **Only for the existing two approved fictional friends**, if the result is `pilot` with `private_paper = false` and Quick Chat is off, run [quick-chat-pilot.sql](../supabase/quick-chat-pilot.sql) in a fresh query. Expect `pilot | true | false | false` in the order audience, quick_chat, screened_text, private_paper. The script refuses a different audience, extra testers, unconfirmed or blocked accounts, a missing friendship or an inactive retention job. It cancels pending screening tickets. No existing draft is sent.
3. Reload [Messages](https://julomjohnlouise19-cloud.github.io/SHEN-LOVE-EMU-HOUJO/#/messages) in two separate browser profiles. Choose the friend, tap **Choose a message**, select **Hi!** and press **Send**. Check the second account, reply with **Salamat!**, then reload both. Check a postcard, report handling, blocking and nonmember denial before considering a wider audience. This pilot never opens the school audience. Keep the existing owner review and school escalation process.

No installation of Node, new API key, Edge Function change or paid text processor is required. Normal Supabase plan limits still apply. Only the displayed whole phrases and approved activities are available. Search stays on the device. There is no arbitrary multilingual text classifier in Quick Chat. Blocking, reporting, rate limits and human oversight are still necessary.

### If anything fails

Stop on an unexpected result. Do not run legacy installers, reset the database, change RLS or clear browser storage. An error inside an upgrade transaction rolls back its changes. Open a fresh query to check status if the dashboard timed out. This read-only query also works on v4.

```sql
select audience, to_jsonb(l)->>'quick_chat' as quick_chat, screened_text, private_paper,
  (select count(*) from csl_private.dm_pilot) as testers,
  (select count(*)=1 from cron.job where active and jobname='cozy-messages-retention-v1'
    and schedule='7 * * * *' and command='select csl_private.purge_classroom_messages()') as retention,
  public.csl_backend_status()->>'postcard_guard' as guarded
from csl_private.dm_launch l;
```

A null quick_chat indicates v4. If the two-person pilot is active and needs to return to postcards only, run the following as owner. It does nothing for another audience.

```sql
select csl_private.dm_configure('pilot',false,false)
from csl_private.dm_launch where singleton and audience='pilot';
```

For an urgent access issue, `select csl_private.dm_configure('paused',false,false);` closes all message access. Keep the hourly job active. If the **v5 database definitions themselves** need rollback, use [classroom-v5-recovery.sql](../supabase/classroom-v5-recovery.sql) only on this version. This restores v4 read and delivery routines and the earlier RLS expressions, leaves all three text and photo switches off and retains the audience. In-flight checks become unusable. The inactive column and private helpers remain for a reversible reinstall. Close and reopen Messages to discard the old inbox tag. Keep the browser outbox, conversations and reports. Website rollback is independent. Use the last verified Pages commit via normal release checks.

## New environments

1. Create a separate Supabase project. Follow [Supabase setup](SUPABASE_SETUP.md) for email, site URL, teacher bootstrap, Storage and publishable client settings. For an empty database, use the complete [setup.sql](../supabase/setup.sql) once. Its question bank may exceed the dashboard limit. From a trusted terminal with PostgreSQL installed, copy the host, port, username and database from **Connect → Session pooler**. Use `PGSSLMODE=require psql -X -W -h HOST -p PORT -U USER -d DATABASE -v ON_ERROR_STOP=1 -f supabase/setup.sql` and enter the password only at the local hidden prompt. Verify 972 questions, platform 3, community 2 and credit rankings 1 via `select public.csl_backend_status();`.
2. For sites without Messages apply only [classroom-reads-v1.sql](../supabase/classroom-reads-v1.sql) after setup. For Messages enable Cron and Realtime and use [v1](../supabase/messages-classroom-v1.sql) → [v3](../supabase/messages-classroom-v3.sql) → [v4](../supabase/messages-classroom-v4.sql) → [v5](../supabase/classroom-v5-upgrade.sql). Check the guard, active retention and paused audience. Skip v2 and all staging installers. Follow [pilot enrollment](MESSAGES-LAUNCH.md#2-verify-the-website-and-test-only-an-authorized-pair) for a separately authorized test pair on that project.
3. Only the public project URL and publishable key belong in the website. Keep private roles, database credentials and processor keys outside Git and Vite. The browser uses Auth and the signed-in user's RPC permissions. Avoid running broad older upgrades over newer definitions.

## Data ownership

In the diagram, unqualified names beginning with `csl_` are public-schema objects. Other application tables live in `csl_private`. Lines describe logical ownership. A report survives its message and an existing conversation survives a change of friendship.

```mermaid
flowchart LR
  Auth[auth.users] --> P[csl_profiles]
  P --> csl_teachers
  P --> csl_preferences
  P --> csl_social_profiles
  P --> A[csl_quiz_attempts]
  question_versions --> A
  A --> csl_record_labels
  A --> csl_attempt_notes
  P --> W[csl_wallets]
  A --> L[csl_credit_ledger]
  daily_calendar_claims --> L
  daily_wheel_claims --> L
  csl_orders --> L
  L --- W
  P --> F[friendships]
  F -. authorizes .-> D[dm_pairs]
  D --> dm_member_state
  D --> M[dm_messages]
  M -. evidence .-> dm_reports
  M -. invalidate .-> csl_mail_signals
  dm_launch -. scope .-> D
  dm_pilot -. members .-> D
```

| Area | Authoritative data and purpose |
|---|---|
| Accounts | `auth.users` owns identity and verification. `csl_profiles` holds class, name, active status and avatar reference. `csl_teachers` alone grants the teacher role. `csl_preferences` stores theme and bio. Auth profile design metadata is validated separately. Storage keeps private media under owner policies. |
| Learning | `questions` is the current bank. `question_versions` preserves grading revisions. `csl_question_overrides` records teacher edits. `csl_quiz_attempts` stores server-graded completed runs once per user and client run ID. `csl_attempt_notes` holds feedback. `csl_record_labels` controls archive status and revision. Unfinished rounds, notebooks and the pending upload queue stay on device. |
| Credits | `csl_settings` holds class rules. `csl_wallets` is the spendable balance. `csl_credit_ledger` records each adjustment once per user, kind and reference. `csl_items` owns stock. `csl_orders` owns reservation and collection state. Local practice merits are separate. |
| Claims | `daily_calendar_config` holds defaults, `daily_calendar_members` freezes participant rules and `daily_calendar_claims` stores receipts. `daily_wheel_claims` holds spin receipts. Unique request and date constraints protect concurrent claims. |
| Classroom | `csl_teacher_activity` is the audit trail. `teacher_requests` prevents duplicate commands. `csl_suggestions` holds student submissions and responses. `csl_arcade_sessions` and `arcade_commands` preserve historical game evidence and retries. |
| Social | `csl_social_profiles` controls sharing. `social_presence` holds last activity, `friendships` is one ordered pair with consent and block state, `social_actions` records retries. The private `community_best` view derives daily best results. Credit rankings read wallets. The private `visible_students` function checks active, listed, nonteacher and unblocked status. |
| Messages | `dm_launch` owns scope and feature flags. `dm_pilot` lists authorized testers. `dm_pairs` owns one persistent ordered pair and revision. `dm_member_state` separates each participant's read cursor, mute, nickname and appearance. `dm_messages` owns content, reply references and reactions. Sender plus request ID is unique. `dm_reports` keeps only reported evidence. `dm_checks` holds short-lived external screening tickets and fingerprints. Quick Chat creates none. `csl_mail_signals` carries recipient-only invalidations. |

## Operating notes

- Keep the private schema off the API schema list. Only `csl_mail_signals` belongs in Realtime for chat. Each refresh still checks account access, friendship, blocks, expiry and roles. The optional inbox tag suppresses an unchanged response body. It never authorizes access.
- After deployment, check **Cron → Jobs → cozy-messages-retention-v1** and its run history. Expect hourly success at minute 7. The app hides messages after 30 days. Report evidence is available for up to 90 days from send. See the [owner review procedure](MESSAGES.md). Backups have their own lifecycle.
- A v5 migration adds one mode flag. It adds no table, trigger, index or public RPC. The history and grading plans used the existing pair and user/time indexes. The two historical timestamp indexes order tied quiz IDs differently. Retain them pending production workload evidence. No duplicate content stores are needed.
- Frozen migrations remain unchanged. For a new version, add a new numbered source and assemble a transactional upgrade with `npm run backend:sql`. Check with `npm run backend:sql -- --check`. Run `npm run backend:test` and `CSL_CLASSROOM=true npm run e2e:messages` against network-isolated Docker PostgreSQL. Fixtures simulate Auth, Storage, Cron scheduling and the HTTP transport. Actual PostgreSQL roles, constraints, transactions and grants run in the container. Rehearse recovery and reinstall before publishing.

## Measurements on fictional data

PostgreSQL 17 ran in a network-isolated container. Each row is the median of 11 calls after two warmups using the same authenticated role, database, fixtures and query before and after the combined migration. Times are server-side milliseconds. They exclude mobile network, Auth and rendering time.

| RPC | v4 | v5 |
|---|---:|---:|
| Student quiz records | 196.421 | 0.848 |
| School credit ranking | 152.933 | 4.273 |
| Classmate directory | 24.265 | 3.985 |
| Friends page | 11.140 | 5.141 |
| Messages inbox | 11.066 | 4.948 |
| Social summary | 1.704 | 1.915 |
| Message history | 1.598 | 1.938 |
| My Lab | 0.094 | 0.107 |

The fixture used 1,000 profiles, 20,000 quiz attempts, 57,600 accepted pairs, 64,000 postcards and 64 friends on the measured account. In the old plan, checking visibility once per candidate cost about 24 ms just for 1,000 IDs. Single-user attempt and thread probes already used the expected indexes. Session checks now run once per statement. Rankings build at most 20 visible cards plus the caller. An unchanged inbox still checks permissions and sends 289 bytes of JSON instead of 18,100. The first tagged inbox is 18,195 bytes. The sizes are PostgreSQL JSON text before transport compression. Three short calls had small increases and are shown for completeness.

Compared the two ranking scopes, directory, friends, social summary, inbox, history, lab and records with the same data, excluding clock and new protocol fields. Results matched. The automated upgrade test also compares an off-page student, teacher records, blocked users, hidden grades and the paused account. It checks retries on separate database connections and confirms that resubmitting the read cursor leaves the row version unchanged.
