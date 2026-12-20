# The Cozy Science Lab · Release review

**BLOCKED for school publication.** The classroom server must enforce the same restrictions as the browser. Older endpoints can still accept text and photos. Real email delivery, the hosted migration and an authorized exchange are unverified. Use only the local practice preview and isolated fixtures during review.

The baseline is b7b93dff3ac4580eb5b2aeab5effd86e722c0d78 on main. The last successful Pages run identified was 50578826363 for that baseline. The candidate is local on release/study-flow-polish. No candidate CI result, push, hosted database access or deployment was used.

## Coverage by route

A pass covers the actions named in that row. Local browser accounts and simulated hosted Auth use fictional identities. Database tests run separately on isolated PostgreSQL. Messages exercises the actual SQL through a local fixture. Screen sizes and input tests use Chromium.

| Screen | Role | Action and failure path checked | Result |
| --- | --- | --- | --- |
| Welcome · /welcome | Visitor | Find and start the three-question sample, answer incorrectly, read feedback and retry misses with no account reward. Recheck mobile identity and artwork loading. | FIXED AND RETESTED |
| Sign in and sign out | Student | Wrong password, cooldown, sign-in to My Lab, session expiry, logout during pending storage and Back without a private view. | PASS |
| Registration and recovery | Simulated student | Consent, failed delivery, code cooldown, expired or reused token, verified reset and missing session. | PASS |
| Hosted email | School account | No live confirmation or reset was sent. Verify delivery and link return with an authorized test mailbox before rollout. | BLOCKED |
| My Lab · / | Guest and student | Start or resume Cells, compact header, large text, greeting and garden order. Resume the same prompt after re-entry. | FIXED AND RETESTED |
| Cells · /play and /review | Guest and student | Wrong answer, explanation, Next focus, saved feedback after reload, results, missed-card practice and empty Review Box. | PASS |
| Discovery and garden | Student | One leaf after an eligible save. Refresh, another tab and reviewing a miss do not create a second leaf. Guest has no account award. | PASS |
| Science Island · /island and /branch | Guest and student | Choose a branch and activity. Back mid-transition restores trail, position and focus even with delayed art. | PASS |
| Activities · /island/activities | Player | Flashcard reveal and resume, Word Hunt paths and offline progress, Planet Explorer checks and stamps. | PASS |
| Challenge · /challenge | Visitor | Preserve a challenge deep link through guest entry. Old room links return to learning. | PASS |
| Study Room · /sources | Guest and student | Large shelf labels, long reading content, search, periodic table filters, offline PDF range access and absent video covers. | FIXED AND RETESTED |
| External curriculum guide | Reader | DepEd returned a maintenance page with HTTP 403. Retry the official reference. Bundled chapters and handbooks remain accessible. | BLOCKED |
| Notebook · /notebook | Local writer | Edit and reload. Simulated quota exhaustion keeps the draft, removes the saved check and offers export and retry. Successful retry restores the check. | FIXED AND RETESTED |
| Experiment · /experiment | Guest | Keyboard run and pause. A force of 8 N on 5 kg gives 1.60 m/s². | PASS |
| Growth and quests · /growth and /quests | Player | Check earned XP, badges and goals, an empty shelf and completed state. Verify reward caps in the economy simulation. | PASS |
| Rewards · /daily-rewards and /spin | Student and teacher | Clock boundary, pause, missing setup, interrupted read, repeated claim IDs and competing tabs. Calendar scroll stays inside the board. | PASS |
| Shop · /shop | Student and teacher | Availability, redemption, last item race, cancellation, credit refund and verified collection. | PASS |
| Rankings and friends · /leaderboard and /friends | Student | Credit ties, opt-out, private fields, invitation acceptance, crossed requests and blocks. | PASS |
| Suggestions · /suggestions | Student and teacher | Submit, update progress, preserve unavailable-service draft and enforce ownership and rate limits. | PASS |
| Records · /records | Classroom student | Filters, evidence access and export. Guest receives a sign-in path. | PASS |
| Profile and Settings | Student and teacher | Restore preferences and theme, retry failed palette save, keep drafts account-specific, reject corrupt profile images and remove a banner independently. | PASS |
| Help, About and JERRY | Visitor and student | Open guidance by keyboard, return to the current card, read offline bios and navigate to a specific shelf from the assistant. | PASS |
| Teacher Studio · overview, students and reports | Teacher | Authorized reports, archive and restore without score loss, reason for suspension, reinstatement and delegation. Reject student access. | PASS |
| Studio · suggestions, health, shop and claims | Teacher | Inbox updates, ledger checks, touch stock edits, availability and cancellation. Exercise missing configuration and insufficient permissions. | PASS |
| Studio · content, settings and activity | Teacher | Save a reviewed card, confirm reward changes, recover a failed setting change, check audit and export. | PASS |
| Local administration · /admin and /undo | Demo administrator | Demo tools are excluded from the school build. Role separation and demo collection ran locally. | NOT IN RELEASE |
| Messages · /messages | Accepted fictional friends | Inbox, profile consent, Cells postcard and return, reopen, quote removal after unsend, reaction retries and owner-only unsend. Check non-member and blocked access. | FIXED AND RETESTED |
| Inbox behavior | Two fictional friends | Fixture exchange, unread state, Back, scrolling older messages, reconnect, failed-send retry, mute, block and report. Keyboard resizing is simulated. | PASS |
| Classroom delivery | Authorized school testers | Install and verify the v3 restrictions on an approved isolated target first. A hosted pair and scheduler remain unverified. | BLOCKED |
| Chat text and photos | Classroom student | Legacy v2 exchange tested only in isolation. v3 rejects new text and photos and hides image retrieval. Legacy text can remain visible until expiry. | NOT IN RELEASE |
| Chat backgrounds, nicknames and themes | Classroom student | No approved screening, per-conversation customization or image review lifecycle. No pending, uncertain, approved or removal flow is claimed. | NOT IN RELEASE |
| Partner rooms and codes | All roles | Retired. Old links redirect and do not create sessions. | NOT IN RELEASE |

## Release checks run locally

| Check | Evidence | Result |
| --- | --- | --- |
| npm run lint and npm run typecheck | Both exited 0. | PASS |
| npm test | 143 tests across 25 files. | PASS |
| npm run validate:questions | 972 reviewed questions, 891 misconception repairs, 3,800 generated items. | PASS |
| npm run reading:check | 27 guides, 118 elements, 12 diagrams and 5 matching handbooks. | PASS |
| npm run sources:check | 14 unique HTTPS addresses across 27 decks. Optional online check returned 13 HTTP 200s and one 403, recorded separately above. | PASS |
| npm run sim:economy | Three 30-day simulations. Repeated play respected the 120 play-merit daily cap. | PASS |
| npm run backend:sql -- --check | Generated SQL matches 972 canonical cards. | PASS |
| npm run backend:test | PostgreSQL 17, 972 grading cases plus alternatives, teacher and student roles, RLS, account isolation, reward races, retry and upgrade tests. | PASS |
| Classroom SQL rehearsal | Clean local setup and upgrade from baseline through v1, v2 and v3. Reapply v3, preserve 3 messages and 2 reports before cleanup, check pg_cron and restore one hourly schedule. | PASS |
| npm run build | Production output at /SHEN-LOVE-EMU-HOUJO/. Verified 108 local practice resources over HTTP and 114 classroom resources on disk with dummy configuration. | PASS |
| npm run e2e | 127 of 127. An earlier mobile identity failure was fixed. The final run used the same suite and settings with a separate port and build directory. | FIXED AND RETESTED |
| npm run e2e:cloud | 120 of 120 with simulated hosted services. | PASS |
| npm run e2e:pages | 2 of 2 including interrupted service-worker update and private URL exclusion. | PASS |
| npm run e2e:messages | 7 classroom, 2 isolated site and 2 launcher scenarios. All 11 passed. v2 free text and file exchange are compatibility tests only. | FIXED AND RETESTED |
| Offline upgrade | Old release to candidate. Only the new 108-file cache remained. Reopened the same Cells question offline and advanced once. | PASS |

The six final Playwright runs total 260 passing tests. Focused reruns are excluded. No candidate CI checks were verified. A real phone keyboard, mobile Safari and real delivery latency were not measured.

## Layout and performance

The width sweep covered 13 guest routes at six settings. Meadow at 320 and 1440 px, Aurora at 390 px, and Sunset at 320 and 768 px covered normal and reduced motion, both modes and enlarged text. No page-level horizontal overflow occurred in 78 samples. A separate Chromium check used native 200% zoom at 1440 × 813, a 720 × 406 CSS viewport. It covered the same routes and the keyboard feedback path. This was a sample matrix, not every possible combination.

The following are medians of three cold Chromium runs per build at 390 × 844 with 150 ms latency, 200,000 bytes/s down and 93,750 bytes/s up. Service workers were disabled for the network comparison. Welcome uses the existing mark once, requests the illustration at low priority and loads the secondary font on demand. Other checks were active during collection. The small timing increases do not establish a speedup for input.

| Metric | Baseline | Candidate | Change |
| --- | --- | --- | --- |
| Largest contentful paint | 3,376 ms | 2,648 ms | −728 ms |
| Resource transfer excluding HTML | 473,685 B | 438,760 B | −34,925 B |
| Layout shift score | 0 | 0 | 0 |
| First contentful paint | 2,084 ms | 2,128 ms | +44 ms |
| Quiz button visible | 2,534 ms | 2,611 ms | +77 ms |
| Click to first answer visible | 304 ms | 312 ms | +8 ms |

## Migration and recovery

1. Keep publication paused. Confirm the target, version and retention job. Back up messages, reports, profiles and learning records. Rehearse restoration in isolation. Follow docs/MESSAGES.md and supabase/messages-classroom-v3.sql only after authorization.
2. For v2, apply v3. For an earlier install, compose the missing classroom stages in one reviewed transaction, with no exposed intermediate endpoint. Check the v3 status, one active job, unchanged row counts, denied direct table grants, two approved testers and a denied third account. Exercise the browser and RPC separately.
3. Ordinary messages expire 30 days after sending. Only reported evidence lasts up to 90 days from the original send. In the local scheduler test the 29-day message survived, a 31-day message was removed, a 31-day report remained and a 91-day report was removed. The project owner reviews reports and escalates safety concerns to school staff.
4. If a rollout fails, suspend execution of the classroom RPC as described in docs/MESSAGES.md. Keep v3 restrictions and cleanup in place, restore the prior static assets only with access paused and check offline resume. Preserve browser storage, learning keys, accounts, friendships, reports and reward ledgers. Do not rerun fresh setup over existing data.
