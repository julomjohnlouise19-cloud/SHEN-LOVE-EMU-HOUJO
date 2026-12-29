# The Cozy Science Lab — build plan

## Service activation and delivery

- [x] Check public Supabase email settings and Realtime delivery on an isolated channel. Compare the public homepage, offline worker, scripts, styles and fonts to the production build after publishing.
- [x] Separate failed first-time signup from a pending confirmation. Keep resend and code entry accessible after a refresh and preserve server verification and request limits.

## Personal portraits, notebooks, JERRY and partner study

- [x] Answer short introductions and questions about JERRY without losing an active lesson. Make both chats keyboard-scrollable. Reserve room for the phone study controls and align search fields, classroom actions, icons and text across themes.
- [x] Keep multiple-badge notifications compact on small screens so learners can reach quiz results. Keep individual award names in the quiz feedback and growth garden.

- [x] Check natural website questions, link directly to Study Room shelves and account forms, and give role-appropriate routes for Teacher Studio. Keep lesson explanations separate from similarly named settings.

- [x] Use each learner’s own portrait by the garden. Make it editable and keep the illustrated fallback and guest refresh behavior.
- [x] Remove the separate Field notes gallery, duplicate photo downloads and repeated branch thumbnails. Preserve lesson references, attribution and distinct subject motion.
- [x] Add a full-screen rich notebook with named collections, image insertion, cross-tab conflict handling, local autosave, draft recovery and search.
- [x] Bring JERRY to the lower left of the welcome, student and teacher screens. Connect website answers to actual destinations, learner-specific study advice and the 27 lesson guides.
- [x] Add invitation-only study sessions with encrypted messages and two paired games. Exercise the Supabase client against a WebSocket relay fixture and test guest practice in two tabs.
- [x] Validate app and classroom builds, keyboard navigation, photo restoration, accessible controls, small phone layouts, lesson content and offline loading under the Pages path.

## Publish illustrated practice with the existing Supabase classroom

- [x] Confirm GitHub Pages uses the Supabase build and that the workflow can reach the classroom and all 972 questions.
- [x] Run the remaining classroom checks. Correct the Teacher Studio sidebar title contrast found in the accessibility, palette and interface checks.
- [x] Recheck Teacher Studio on desktop and phone and across six light and dark theme combinations. Pass lint, type checking, all 130 unit tests, question validation and production builds.

The hosted workflow runs the full browser suite and requires a successful Supabase check before publishing. No database migration or account changes are required for this release.

## Illustrated field notes and science practice

- [x] Pair the welcome artwork with its source photos, a six-observation field guide and offline credits. Reuse the guide on Science Island.
- [x] Give each of the five branches a different transition, respect motion preferences and give all 27 decks distinct labeled diagrams.
- [x] Add three-question previews with explanations and missed-card retries. Keep these separate from saved work, class credits and mastery.
- [x] Add keyboard topic search to My lab, grade and progress filters to the branch pages, and an eight-flower garden using daily practice totals.
- [x] Verify light and dark palettes on phones, inspect the new diagrams and check keyboard navigation. Run lint, type checking, the unit suite, science validation, reading checks, reward simulation and SQL consistency checks.
- [x] Complete production browser checks and confirm that offline photos and questions work at the GitHub Pages path.

Local verification covers 130 unit and property tests, 972 reviewed questions, 891 misconception repairs and 3,800 generated items. Across the full run and targeted reruns, all 110 standard browser scenarios passed. The initial run exposed an outdated fallback color assertion. A repeat run also exposed a test that assumed a shuffled deck always started with multiple choice. The test now accepts either a written or selectable first question and checks keyboard focus on a fixed multiple-choice example. All 17 affected startup, welcome, preview and feedback scenarios passed together on the final build.

The separate Pages test passed with all six photos and a sample quiz available offline. Thirty selected classroom scenarios passed using a simulated service. Checks used local builds, fixture media and local science reference validation. No changes were deployed to a live classroom.

## Restore supplied videos and reliable pictures/icons

- [x] Restore exactly the original 23 PDF-supplied videos and real category counts; retain search, source links, thumbnails, playback and study focus.
- [x] Audit visible bundled pictures/icons and reproduce recoverable cached-asset failures.
- [x] Fix confirmed asset delivery issues and verify image/icon visibility, phone layouts, offline behavior and unchanged saved learning.
- [x] Pass the release checks, publish and verify the public assets and final screens.

Application source **5be5567acf086caba3c5a23919309fe0d6e72523** is published by approved [run 45217669863](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/45217669863). Both build and deployment jobs pass. The full gate includes lint/typecheck, all **130 unit/property checks**, all **217 unique browser scenarios** (102 standard, 114 cloud and one Pages/offline), unchanged **972-question** validation, science references, handbooks, economy simulation, SQL consistency and isolated database permissions/grading. Six video/focus cases also run before the full suite, for 223 browser executions. The actual classroom readiness check passes its existing installed capabilities. No SQL, Google Cloud project or YouTube API setup is required.

The video collection restores exactly the **23 original IDs from Math Research - Group 1.pdf**. Real category counts are **7 Biology, 4 Chemistry, 7 Physics, 3 Earth and 2 Space**. The banner reports five science corners, and the collection details refer only to the supplied links. Category chips, collection totals, four pages of up to six cards, filtering/search, exact-video thumbnail requests, original links, source notes and the floating timer remain functional. Tests assert the exact supplied ID set and visible icons in all six light/Dark phone/desktop palettes. The updated [video guide](docs/SCIENCE_VIDEOS.md) lists the original collection.

A real browser regression first reproduces a valid cached logo failing when its server returns HTTP 503. The service worker now recovers existing same-origin cached files on 404, 408, 429 and server errors, preserving genuine errors when no cached resource exists. The Pages check verifies cached artwork and application code during HTTP failures, then normal offline use and complete-PDF/range behavior. Authenticated cross-origin services remain outside this worker. Saved learning, accounts, pictures and appearance settings are retained.

The public entry is **index-CUb7CveU.js**. All **74 checked public code/style/art/font/service-worker/handbook files** match the immutable verified build. A separate audit verifies all **31 bundled public pictures, logos, portraits and decorative frames**, with exact source bytes and raster decoding. Fresh public Chromium checks on **24 November 2026 (Asia/Manila)** pass 21 actual guest answers, saved badge pins, retained My lab history, calendar removal from My growth, sound/confetti controls, study/timer handoffs and the restored collection. A real reload during simulated picture HTTP 503 and application-script HTTP 404 still renders the logo and category icons; both responses match their valid cached bytes and learning remains unchanged. Final public category and phone screens were inspected.

Diagnostics show zero unexpected UI errors, failed site assets, pending site requests or anonymous private requests. The workspace's 5 blocked backend-status reads are separate from the passing hosted readiness check. External player and thumbnail fixtures are explicit across browser setup, with exact source/iframe and fixture-use assertions; site console checks remain strict. Live YouTube/thumbnail responses are not claimed as verified. No failed build was published, and no real signup email, personal password, production wallet or migration was changed. The final documentation commit records these results and current instructions without changing deployed application files.

## Familiar sounds, correct-answer confetti and focused My growth

- [x] Refine the seven familiar built-in sound cues for clarity and smooth transitions, preserving saved mute/volume and account/background cleanup.
- [x] Celebrate genuine correct quiz, activity and practice answers with one short themed confetti burst; prevent replay/overlap and respect reduced motion.
- [x] Remove the large learning calendar from My growth; preserve the small My lab week, history popup and actual saved activity.
- [x] Pass targeted and full release checks, publish, verify the live site and update final student instructions.

Application source **a54d358020c0a9226a014bcf0dc95895c6178077** is published by approved [run 45030174653](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/45030174653). Both build and deployment jobs pass. The final gate includes lint/typecheck, all **130 unit/property checks**, all **217 unique browser scenarios** (102 standard, 114 cloud and one Pages/offline), unchanged **972-question** validation, science references, handbooks, economy simulation, SQL consistency and isolated database permissions/grading. Six focus/video cases also run before the full suite, for 223 browser executions. The actual classroom readiness check passes the installed schema/platform, reward calendar, class-credit wheel, rankings and sharing capabilities. This frontend update needs no SQL or YouTube API setup.

The familiar seven sound signatures keep saved volume/mute and now use bounded per-cue gains, a brief sustain and smooth interruption/release. Genuine correct answers receive one twelve-piece, palette-colored confetti burst; wrong answers and reopened feedback do not. Mute leaves visual feedback available, while user/device reduced motion removes particles. Navigation, hidden pages and account changes clear transient effects. My growth has no learning calendar; real dated activity remains in the compact My lab week and its history popup.

The public entry is **index-CzPHo243.js**. All **74 checked public code/style/art/font/service-worker/handbook files** match the immutable verified production build. Fresh public Chromium checks on **22 November 2026** pass 21 actual guest answers, a genuine new-buddy unlock, saved profile badge pins, compact history, My growth calendar removal, sound previews/mute and correct-answer confetti. They also pass the fifty-video collection/search/source links, six-palette phone/desktop layouts, the lower-right focus timer, retained element/model state, handbook chapters and nested study handoffs. **Fifteen rapid nested video/notes keyboard lifecycles pass on the public site**, alongside the full production-preview check and fifteen earlier preview lifecycles. Final public phone screenshots were inspected.

Keyboard regressions deliberately delay a previous animation frame and a notes panel's native close event; neither may steal the student's next selection. Escape now tears down a video's iframe first and uses the shared modal's immediate, single focus restoration. Original strict Enter/Escape and genuine window-focus-refresh assertions remain. Diagnostics show zero unexpected UI errors, failed site assets, pending site requests or anonymous private requests. Four workspace-blocked backend-status reads are recorded separately from the successful hosted readiness check. Live YouTube/thumbnail responses remain unverified here; media integration uses explicit fixtures and original-video links remain available. No real signup email, personal password, production wallet or migration was changed. The final documentation commit records verification and student instructions without changing deployed application files.

## Compact learning, consistent palettes and floating study focus

- [x] Replace the large My lab calendar/growth shortcut row with a compact, interactive weekly calendar while retaining full learning history and saved progress.
- [x] Keep selected colors stable when opening panels, with coordinated modal surfaces and a neutral backdrop.
- [x] Replace the immersive focus dialog with a lower-right timer that follows study notes, guides, videos, models and the periodic table without moving their content.
- [x] Remove Science Wonders and expand the video library to 50 distinct videos, ten per existing category, with original links, study notes and accurate source metadata.
- [x] Audio direction resolved: the user supersedes the exact YouTube clips with refined familiar built-in cues. No source-file dependency remains; implementation and verification are tracked above.
- [x] Verify ownership, countdown/quiz flow, modal/video interactivity, all palettes, phone/keyboard layouts and offline behavior; publish and verify the actual website.


Application source **bc869a92366e4d9afb89e78ac6df371bf0a8ef4f** is published by approved [run 44983273335](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44983273335). Both build and deployment jobs pass. The clean hosted gate includes lint/typecheck, all **130 unit/property checks**, all **215 unique browser scenarios** (100 standard, 114 cloud and one Pages/offline), unchanged 972-question validation, science references, handbooks, economy simulation, SQL consistency and isolated database permissions/grading. Six focus/video scenarios also run before the broad suite, for 221 browser executions. The actual classroom capability check confirms schema 1, platform 3, 972 questions, installed suggestions, community 2, shared banners, credit rankings, the seven-week calendar and server-owned class-credit wheel. No SQL or YouTube API setup is needed for this frontend update.

The public entry is **index-Bh4wNJh5.js**. All **75 checked public code/style/art/font/service-worker/handbook files** match the immutable verified production build. Fresh public Chromium checks on **22 November 2026** pass the small weekly calendar/full history, My lab vocabulary, fifty-video collection/search/source links, themed lower-right 50/10 clock and real countdown, pause/break/topic-quiz controls, retained element search, interactive circuit, handbook chapters and nested video/guide/timer handoffs. They also pass twenty actual guest answers, a genuine new-buddy unlock, saved three-badge profile pins, the island map, sound preview/mute, separated recovery actions and phone/desktop light/Dark layouts. The original strict video close/return assertion and a forced real window-focus refresh pass. Final public clock and handbook screenshots were inspected.

Diagnostics show zero unexpected UI errors, failed site assets, pending site requests or anonymous private requests. Four workspace-blocked backend-status reads are recorded separately from the successful hosted readiness check. Live YouTube/thumbnail responses cannot be verified from this workspace; explicit fixtures test the media integration and original-video links remain available. The earlier exact-clip request was later superseded by the user’s preference for refined built-in cues, tracked in the next phase above. No real signup email, personal password, production wallet or migration was changed. Existing artwork is reused; total compressed JavaScript/CSS increases by 2,830 bytes from the preceding release.

Two earlier hosted attempts stopped publication on a video-poster focus assertion. A deterministic focus-refresh regression exposed detachment of a reused control during shell rebuilding; that control is now preserved only within the current account/page and while no dialog is open. The final hosted run, repeated local lifecycles and public checks pass the original strict assertion and the forced-refresh regression. The early six-scenario gate and failure-state diagnostics remain to catch deployment-browser regressions promptly. No failed build was published. The final documentation commit records these results and the student guide without changing deployed application files.

## Vocabulary on My lab and a study focus room

- [x] Move the existing interactive daily vocabulary card to My lab and remove it from Study Room, keeping the welcome compact and science facts available in their own shelf.
- [x] Add an optional Pomodoro focus room to the periodic table and every interactive science model, with pause/resume, an optional break and a relevant existing topic quiz.
- [x] Verify meaning/source/practice controls, classroom-midnight refresh, navigation/reload, palette/phone layouts and unchanged saved learning; update student instructions.
- [x] Publish through the approved checked workflow and verify the live location.

Application source 87263aa488675c92e1f15365680736386670664c is published by approved [run 44910639889](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44910639889). Both build and deployment jobs pass: lint/typecheck, all 128 unit/property checks, all 212 browser scenarios (97 standard, 114 cloud and one Pages/offline), the unchanged 972-question validation, science sources, handbooks, economy checks and database permissions/grading. Focus tests cover real 25/5 and 50/10 controls, pause/resume, all 118 elements, six light/Dark palette combinations at phone/desktop widths, navigation/back, retained filters and a real topic-quiz launch. Only legitimate presence revision/lastSeen metadata is normalized in the clock tests; account, learning and economy assertions remain strict. The final cold-load check retains the original filtered input after quiz dismissal.

The public entry is index-DWNhMgcM.js. All 77 checked public code/style/art/font/service-worker/handbook files match the immutable verified build. Fresh public Chromium checks completed on 22 November 2026 and pass My lab vocabulary with meaning/source links, its absence from Study Room, retained science facts, the themed 50/10 clock, a working countdown, pause/break/quiz controls, retained element filters and restored interactive circuit state. The same check passes the existing video, badge, calendar and island-map flows, including twenty actual guest answers, a genuine new-buddy unlock and saved profile pins. Final public clock screenshots were inspected. Diagnostics show zero unexpected UI errors, failed site assets, pending site requests or anonymous private requests. Four workspace-blocked backend-status reads stay separate from the passing hosted readiness check; external-media behavior uses explicit fixtures and live YouTube responses are not claimed. The earlier automatic-review usage-limit block on the live browser was resolved through the normal approval process. No real email, personal-account password, production wallet or SQL migration was changed. The final documentation commit records these results and the student instructions without changing deployed application files.

## Discovery adventure map

- [x] Replace the Discovery Activities entry banner with a themed Snoopy mini-map preview and a clear route into the activity world.
- [x] Give the activities hub four distinct illustrated islands, useful saved-progress details, branch-aware working routes and a concise passport dock.
- [x] Preserve all games, hints, sound, source notes, badges, owner isolation and saved rounds; keep My lab compact and use the existing cached artwork.
- [x] Verify real activity completion/resumption, readonly browsing, phone/keyboard/reduced-motion behavior, all palettes and offline navigation; publish and verify the final website.

Application source ab10dbbf7085b9b98826ed97e8ea1c21b302653e is published by approved [run 44906186083](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44906186083). Both build and deployment jobs pass: lint/typecheck, 124 unit/property checks, all 210 browser scenarios (95 standard, 114 cloud and one Pages/offline), canonical content/economy checks, science sources, handbooks and database permissions/grading. The new regression audits entry and map contrast in all six palette/mode combinations at 1280, 768 and 320 pixels, solves a real Word Hunt word and verifies the selected branch and 1-of-6 progress survive reload. Browsing leaves saved learning/activity data unchanged. The new map reuses the cached artwork and adds approximately 2.6 KB of compressed code/styles.

The public entry is index-DBdJSc12.js. All 78 checked public code/style/art/font/service-worker/handbook files match the immutable verified production build. Fresh public Chromium checks pass the four-island entry/map, keyboard Word Hunt launch, saved hint, selected-branch reload and readonly browsing, along with the Snoopy calendar, compact welcome, Study Room vocabulary, actual twenty-answer daily stamp/new-buddy earning, three saved profile pins and companion focus refresh. Public light/Dark phone/desktop checks pass; final screenshots were inspected. Diagnostics show zero unexpected UI errors, failed site assets, pending requests or anonymous private requests. Four workspace-blocked backend-status reads are recorded separately from the passing hosted readiness check. External thumbnails/player behavior uses explicit fixtures because live YouTube responses cannot be verified here; original-video links remain. No real email, personal-account password, wallet or database migration was changed. The final documentation commit records verification and current student instructions without changing the deployed application files.

## Cozy learning calendar and a calmer My lab

- [x] Redesign the learning-progress calendar with twelve supplied-reference Snoopy science scenes, distinct Meadow/Aurora/Sunset details, practice stamps and readable monthly totals.
- [x] Add useful month/day navigation, eight-answer progress, relevant learning actions and honest empty/future states; preserve classroom dates, saved learning and credit separation.
- [x] Keep My lab to a compact welcome/introduction, one next/resume action, three small progress details and quiet calendar/growth links; use the dedicated areas for full tools and categories.
- [x] Give vocabulary/science facts a Study Room shelf and retain the tiny-lab entry with illustrations, without losing their working interactions or existing bookmarks.
- [x] Verify actual dated activity, keyboard/month boundaries, rollover, owner isolation, light/Dark phone layouts, offline assets and zero unexpected browser errors.
- [x] Publish through the approved checked workflow, verify the live calendar and update the student instructions.

Application source c0689319e9df61309c5cac40c22fc0a3117dbeea is published by approved [run 44903502905](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44903502905). Both build and deployment jobs pass: lint/typecheck, 124 unit/property tests, all 209 browser scenarios (94 standard, 114 cloud and one Pages/offline), canonical questions, economy, science sources, handbooks and database checks. The final gates include the owner/day companion-state fix and deterministic illustrated-quiz contrast in all six palette/mode combinations at phone/desktop widths.

The public entry is index-DhrVFPdk.js. All 77 checked public code/style/art/font/service-worker/handbook files match the immutable tested production build. Fresh public Chromium checks pass the Snoopy diary, compact welcome, relocated daily word, actual twenty-answer daily stamp, genuine new-buddy earning and three saved profile pins after reload. A real focus refresh preserves the companion response and leaves saved learning unchanged. Light/Dark 1280/320 layouts and AA scans pass with zero unexpected UI errors, failed site assets, pending requests or anonymous private requests. The workspace's three blocked backend-status reads and explicit external-media fixtures stay separate from the passing hosted readiness check; no real email, password, wallet or SQL migration is changed. The next activity-map request is tracked above and uses a separate local build until checked publication.


## Profile badge showcase and exact-video covers

- [x] Replace the illustrated-avatar picker with an earned-badge showcase, three selectable pins, explicit save/clear controls and a profile display.
- [x] Preserve photos, banners, illustrated fallbacks and existing learning data; keep badge selection account-scoped alongside device learning progress with safe cross-tab saves.
- [x] Use the exact YouTube IDs for lightweight, lazy thumbnail covers with consistent 16:9 framing, accessible playback and a themed offline/missing-image fallback.
- [x] Separate password-reset actions clearly, retain working cooldown/error/recovery behavior, and verify the request and verified-password screens on phones in both modes.
- [x] Give My growth a useful next-badge goal, direct practice/profile actions, concise collections and an expandable title trail without changing earning rules or duplicating rewards.
- [x] Add distinct, clearer answer/hint/flip/completion/badge/level sounds, saved account volume and an interactive cue preview while preserving mute and background shutdown.
- [x] Finish the live-review popup polish: compact badge artwork, readable text, a wrapping layout, palette colors and a large action target.
- [x] Add the eleven newly supplied animal badges with distinct, evidence-based learning tasks, compressed transparent artwork and real earning/notification/profile support.
- [x] Keep the next-goal chooser to four suggested milestones/buddies, remove topic/deck options there, and let badge details set a different goal without a long list.
- [x] Verify earning/selection/persistence/account isolation, media fallbacks and phone/light/Dark accessibility; publish and verify the live website.

Application source 91dcd252738b5fbbaeb7d5012b89ba3ae57853a2 is published by the approved [run 44881951691](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44881951691). Both build and deployment jobs pass, including lint/typecheck, 124 unit/property tests, all 206 browser scenarios (91 standard, 114 cloud and one Pages/offline), question/economy/source/document checks, canonical SQL consistency and isolated database permissions/grading. The hosted readiness check confirms the existing classroom backend and rewards are installed. No new owner approval, SQL or YouTube API key is required.

The eleven supplied animals are retained in one transparent WebP atlas (291,898 bytes, reduced from a 1,722,208-byte PNG). CSS viewports isolate each animal and its props without changing the original edited sheet. The new file is included in the existing repository-path offline cache; the Pages/offline scenario verifies the new images offline. docs/COZY_BADGES.md lists every new name/task and docs/QUICK_START.md contains the final student instructions. New badges use the existing role-checked answer/notification path and add no XP or class-credit award.

The public entry is index-mRvdwnPh.js. All 74 checked public files match the isolated production build byte for byte: JavaScript/CSS, both badge atlases, logos, service worker, fonts, retained seal and handbooks. Fresh public Chromium checks pass light/Dark layouts and WCAG AA at 1280 and 320 pixels, all six popup palettes, sources and nested focus return, sound/mute, password-reset spacing, learning calendar and vocabulary. Twenty actual anonymous quiz answers earn Brave Little Bean; its compact popup opens My growth, the chooser stays at four non-topic goals, and three saved profile pins including the new animal survive reload. The final phone popup and saved-pin screenshots were inspected.

Both production-preview and public diagnostics show zero unexpected UI errors, failed site assets, pending requests or anonymous private requests. Three workspace-blocked backend-status reads are reported separately from the passing hosted readiness check. Live YouTube/thumbnail responses are blocked here, so media integration uses explicit fixtures and retains original-video fallbacks. No real email, personal-account password, production wallet or database migration was changed. The sound readiness and iframe-close focus races are corrected with strict assertions retained; the final full hosted run passes both regressions.

## Study Room videos and little learning discoveries

- [x] Rename the existing reading-room entry to Study Room, preserve its notes, models, periodic table, documents and bookmarks, and add the 23 unique YouTube links supplied in the research PDF.
- [x] Build an accessible category/keyword video collection with related notes, explicit original YouTube links, tap-to-load privacy-enhanced players, connection recovery and no API key or automatic external downloads.
- [x] Improve existing earned-achievement notifications and quiet optional sounds, retaining account ownership, mute, reduced motion and durable notifications.
- [x] Add an interactive monthly learning-progress calendar from actual saved quiz activity and an original-study-guide vocabulary of the day with meaning and useful onward actions.
- [x] Apply the user's supplied Cozy logo consistently across welcome, navigation, dialogs, startup and favicon; retain the full website name and existing saved data.
- [x] Verify actual earning, day/month rollover, filtering/player lifecycle, offline boundaries, account isolation, light/Dark palettes and phone/keyboard accessibility alongside the existing learning/account gates.
- [x] Publish the tested update, verify the actual website, and give concise student/owner instructions without claiming live YouTube playback or private Gmail delivery was verified from this workspace.

Local checks pass lint/typecheck, 112 unit/property checks, the unchanged economy simulation, canonical SQL consistency, 14 source addresses and the existing guides/elements/models/handbooks checks. All 196 unique browser scenarios are covered across the broad runs and corrected focused reruns: 82 standard, 113 cloud and one Pages/offline case. The broad audit found an invalid empty-notice list role and redundant calendar/profile sound controls; both are corrected, with the original account/credit regression retained. Final focused cases pass the calendar, vocabulary, account separation, preview/mute, all six palette/mode combinations, full 23-video pagination/search, source links, intentional player loading, offline recovery and close/navigation cleanup. Phone visual review led to six-card pages, palette-colored play marks and rounded note actions. Both active transparent logos total 52,492 bytes and replace the unused 1,192,294-byte seal in offline downloads. The isolated production preview has passed desktop/phone checks without unexpected UI errors, failed assets or private guest requests. Publication and public verification remain. No classroom migration, real signup/email or production wallet change was performed.

Application source 9bcd70172fe1dbcc87cdbe55b350e9372c5de894 is published. [Run 44699976380](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44699976380) passed both build and deployment jobs, 112 unit/property checks and all 196 browser scenarios (82 standard, 113 cloud and one Pages/offline case), plus code/science/source/document/economy/SQL and isolated PostgreSQL checks. Actual readiness verifies schema 1, platform 3, 972 questions, existing-account community version 2, shared banners, current-credit rankings, the seven-week reward calendar and the server-owned class-credit wheel installed. This frontend update needs no owner database or YouTube API setup.

The public entry is index-CY8k3ZNs.js. All 73 checked public JavaScript/CSS, active logos, badge artwork, service worker, fonts, retained seal and handbooks match the isolated production build byte for byte. Fresh public Chromium checks pass the video catalog/pages/search/original links, deliberate player setup/cleanup, supporting notes and nested focus return, daily vocabulary, learning calendar, empty achievements, sound preview/mute, Dark mode persistence and decoded logos. Light/Dark mode desktop and 320-pixel layouts pass WCAG AA and bounds checks; public screenshots were inspected. Diagnostics show zero unexpected UI errors, failed assets, pending site requests or anonymous private requests. Two workspace-blocked backend-status requests are recorded separately; GitHub verified the actual service. Live YouTube playback is not available to this workspace, so automated player checks use explicit fixtures and every card retains the original-video fallback. No real signup/email, personal account, production wallet or database migration was changed. docs/QUICK_START.md contains the final instructions. The final documentation commit records these results without changing the deployed application files.

## Cozy learning titles and badge garden

- [x] Fix the newly reported pale diagram canvas and difficulty choices, and extend Dark mode coverage to science drawings, deck pickers and the complete student/teacher interface.
- [x] Build a shared, deterministic XP/title ladder and honest achievement criteria, preserving earned badges and existing account/device progress.
- [x] Add an interactive growth garden with title milestones, earned/in-progress badge details and topic shortcuts; connect the dashboard, profile, quests and quiz results.
- [x] Celebrate genuine level/badge unlocks with accessible mascot feedback; keep practice XP separate from trusted class credits.
- [x] Use the five supplied science-animal pictures as transparent badge/title artwork, with themed frames and reliable lazy loading in both modes.
- [x] Compress/cache the shared badge artwork, keep phone controls large, and add saved optional sound/mute and reduced-motion preferences with actual level-up confetti.
- [x] Verify earning, replay/reload/tab/account behavior and phone/light/Dark mode accessibility.
- [x] Publish and verify the live update.

Application source 04aeded4f93efe314424e7fc22338591b2419c99 is published. [Run 44511987961](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44511987961) passed both jobs, all 105 unit/property checks and all 192 browser scenarios (78 standard, 113 cloud and one Pages/offline case), plus code/content/document/source/economy/SQL and isolated database checks. Hosted readiness verifies schema 1, platform 3, 972 canonical cards and the existing calendar, class-credit wheel and current-credit rankings. No owner database step is needed for these frontend features.

The published entry is index-CZ9iNum2.js. All 71 checked production JavaScript/CSS, shared WebP badge artwork, service worker, fonts, school seal and handbook files match the isolated production build byte for byte. Fresh public checks pass My growth, all five character images, the profile growth shortcut, sound/mute and calm-motion preferences, badge-to-study actions, and light/Dark mode phone/desktop accessibility. The actual Genetics dialog has a dark diagram canvas and readable working difficulty controls. Public and production-preview screenshots were inspected. Final diagnostics show zero unexpected UI errors, failed assets, pending requests or anonymous private requests; one workspace-blocked backend-status request is recorded separately, while GitHub verified the actual service. Authenticated flows used fixtures, without a real personal signup/email, class-credit mutation or production migration. Android coverage uses touch emulation at 360×740, 75 KB/s downlink, 180 ms latency and a 4× CPU slowdown; no physical handset was available. The shared transparent artwork is 254,488 bytes, 80% smaller than its source sheet, and works offline after installation. docs/QUICK_START.md contains the final instructions. The final documentation commit records verification without changing deployed application files.

Local gates pass lint/typecheck, 105 unit/property checks, the unchanged 30-day economy simulation, canonical SQL consistency and all reading-library checks. The five new standard scenarios pass real quiz earning/reload/actions, all three palettes in both modes, source-controlled diagrams/deck pickers/models, sound/mute and reduced-motion behavior, and touch Android emulation with a slow connection and a 4× CPU slowdown. Three cloud scenarios pass account/tab isolation (including sound/motion preferences and unchanged class credits), populated student/teacher tables and the full interface/dialog audit in both modes. The activity matching/earned-passport regression and the Pages-path/offline case also pass, including the shared artwork offline. Final audio shutdown was rechecked with both experience cases; compressed artwork retains its dimensions and alpha. Desktop/phone badge and Genetics screenshots were inspected. A first quiz test read the previous prompt before the next question rendered; waiting for the existing Check my answer control corrected that test race. No classroom migration or real personal signup/email/wallet change was performed.


## Cleaner saved daily-wheel result

- [x] Remove Refresh wheel and the duplicate disabled completed button; consolidate the saved total, science fact and next-spin timing into one responsive themed card.
- [x] Describe zero-credit outcomes accurately, remove the redundant wallet toast, preserve normal server-owned awards and retain automatic updates and connection recovery.
- [x] Verify positive/zero results, two tabs, day rollover without a manual refresh, retry/reload/account isolation, keyboard focus and phone/dark-mode layouts.
- [x] Publish the fix and verify the deployed website.

Local lint/typecheck and all 99 unit/property checks pass. All seven focused cloud-wheel scenarios pass, including an interrupted read with a real retry, lost-response idempotence, simultaneous tabs, automatic next-day availability, zero-credit copy, account isolation and teacher/guest gates. Routine unchanged wheel updates preserve keyboard focus. Desktop and 320-pixel Dark mode contrast/layout checks pass; the saved-result screenshots were inspected. No database, wallet rule or reward range changed.

Application source 0bd40a4346e72568f2d73cf48fb26022d635a4da is published. [Run 44465821598](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44465821598) passed both jobs, 99 unit/property checks and all 186 browser scenarios (73 standard, 112 cloud and one Pages/offline case), plus the science, code, document, source and isolated database gates. Hosted readiness confirms the existing calendar and server-owned class-credit wheel are installed; this UI fix requires no SQL step.

The public entry is index-DEd47TK9.js, and all 67 checked production JavaScript/CSS, service worker, fonts, seal and handbook files match the isolated verified build byte for byte. A fresh public browser passes the wheel's guest sign-in action, removed Refresh wheel control, light/Dark mode accessibility and bounded 1280/320-pixel layouts. Public and saved-result screenshots were inspected. Final diagnostics show zero unexpected UI errors, failed assets, pending requests or anonymous private requests. One workspace-blocked backend-status request is recorded separately; GitHub verified the actual backend. An initial smoke script navigated before guest login finished; waiting for the existing ready state corrected that test race. Signed-in awards and zero-credit receipts were exercised through fixtures, without a real signup, wallet mutation or production migration. The production preview also passes the existing profile coach, guide dismissal, palettes, activity counters, rewards, profiles and periodic-table checks. The final documentation commit records verification without changing deployed application files.

## New-student profile welcome and guide dismissal

- [x] Start unseen student guides with an optional profile-customization welcome; provide working photo/name, banner and color/Dark mode shortcuts with a cute coach and no forced edits or new login name.
- [x] Make Don’t show again explicit and persistent for the current account/role/device; retain completion flags, teacher steps, reload/navigation dismissal and manual reopening through the question mark.
- [x] Test signup → eight-digit verification → customization, mobile Dark mode, banner focus return, unchanged credits, saved preferences and permanent dismissal; publish with all earlier fixes and final instructions.

The full 73-case standard browser suite passed after correcting activity progress panels to semantic palette backgrounds/ink. Hosted run 44456953627 had exposed three old pale activity counters inheriting the new light ink; the palette audit now covers active match/word/card routes in every light/dark color story, and the bright-surface audit explicitly includes those counters. This is separate from the new welcome-guide work below.

The subsequent guide changes pass lint/typecheck, 99 unit/property checks and all 16 targeted cloud scenarios. The eight-digit signup case now follows the new student into the profile coach, focuses the actual name settings, opens/closes the banner studio with focus return, saves Sunset, enables Dark mode and passes phone WCAG AA. Reload preserves the preference and hides the completed guide; the question mark manually reopens it, Don’t show again closes it permanently for automatic display, and another reload stays clear. Credits remain unchanged. The separate guide replay/dismissal, mobile account/teacher layouts and account verification/recovery checks also pass. The 320-pixel coach screenshot was inspected.

Application source 00d759318a728fae8fda16440399ba6b01a3162f is published. [Run 44459807795](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44459807795) passed both jobs, all 99 unit/property checks and all 185 browser scenarios (73 standard, 111 cloud and one Pages/offline case), plus the code, science-content, document, source and isolated database gates. The full local cloud suite also passed all 111 scenarios. Hosted readiness verifies schema 1, platform 3, 972 canonical questions, the seven-week calendar, server-owned class-credit wheel, current-credit rankings and authorized profile/banner sharing installed. No new database step is needed for palettes, the website overview or profile onboarding.

The final public entry is index-BijY-CQo.js. All 67 checked JavaScript/CSS, service worker, fonts, school seal and handbook files match the isolated production build byte for byte. A fresh public browser passed the actual profile coach and remembered guide dismissal, six-stop website guide, all three palettes in both modes, autosave/reload, active activity counters, preserved quiz drafts/routes, rewards/week navigation/focus, single-X profiles, expanded About us and all 118 periodic elements. Desktop and phone screenshots were inspected. Final diagnostics show zero unexpected site errors, failed assets, pending requests or anonymous private requests. Initial public reads hit a transient upstream 503; retry succeeded before recording the final result. Three workspace-blocked backend-readiness calls are recorded separately; the hosted checks verified the actual service. Signed-in/private flows use fixtures, without sending a real verification email, accessing a personal inbox, spending class credits or applying a production migration. The user reported receiving eight-digit email and selecting OTP length 8; private sender settings and template publication remain under the owner's dashboard. docs/QUICK_START.md contains the final instructions. The final documentation commit records verification without changing the deployed application files.

## Working site-wide color stories

- [x] Repair palette selection with immediate application and independent saving, readable active/saving/error feedback, account isolation and cross-tab updates without saving an unfinished biography.
- [x] Give Meadow, Aurora and Sunset coordinated surfaces, controls and distinct dark versions across learning, social, reward, profile and teacher areas; preserve photos, banners and scientific categories.
- [x] Verify all three styles in both display modes, saving/reload/failure/account changes, key populated routes, phone header spacing and the interactive introduction; publish and verify the public build.

Local gates pass lint/typecheck, all 99 unit/property checks, 13 combined activity/palette/help/reward scenarios and all four new cloud palette scenarios. The latter retain unsaved biography drafts, roll back failed saves, preserve another account's saved fields and balances, and synchronize a second tab without replacing its draft. Sixty additional WCAG AA scans cover all three palettes in both modes across learning, profiles, populated teacher controls, Science friends and credit standings. A faint Sunset rank number was corrected before the final passing run. Teacher gradient backgrounds are included in the distinct-color checks. Phone/tablet header checks now explicitly prevent the logo/help overlap, including 320/390/768/1024/1100/1280 widths. Desktop and phone palette screenshots were inspected.

Hosted run 44306609162 exposed the existing matching test racing the next pair against a pending save. The activity stage now visibly pauses action buttons during a save and restores them safely on completion/error; the regression waits for committed progress. All seven activity cases passed, then the matching case passed two additional repetitions with the final button-state helper. The four palette scenarios passed again with the final Sunset contrast correction. No new dependency, classroom migration, production email or real account/wallet mutation was needed. docs/QUICK_START.md contains the final student, teacher and email-owner instructions.

## Logo help and eight-digit verification

- [x] Match the user's selected eight-digit email standard, accept complete older six-digit messages and preserve exact server verification without truncating codes. Update the owner guide and token template.
- [x] Add a question-mark button beside the logo on welcome, student and teacher screens, opening a cute mascot introduction and six interactive tour stops with keyboard tabs, Previous/Next controls and a simple first step.
- [x] Verify light/dark phone/desktop layouts, keyboard and nested guide focus, unchanged science cards/routes/balances and correct online reward explanations; publish with the earlier Dark mode and shared-wheel work.

The user now reports receiving eight-digit email and explicitly selecting length 8. The completed email gates pass lint/typecheck, 99 unit/property checks and 11 account scenarios, including transmission of the full eight-digit token, wrong-code rejection, older six-digit verification, pending-account rejection and cross-tab delivery throttling. No private inbox or real token was accessed by this chat.

The interactive help passes both standard browser scenarios, covering welcome access before signup, all six tabs, arrow/Home/End keys, Previous/Next wraparound, nested guide focus, unchanged science cards/routes/balances, light/Dark mode and 1280/768/390/320 widths. Twelve combined cloud guide/code scenarios pass visitors, students and teachers, actual shared-reward copy and complete eight-digit server verification. All 99 units and SQL/document/economy checks pass. The existing school identity, rewards and experience regressions also passed. The desktop and phone guide screenshots were reviewed; the phone step controls have separate count and button rows for readability.

The isolated production preview also passed complete quiz-draft preservation, all six guide stops, reward-popup weeks/focus, Dark mode reload/sign-out, compact profiles, Review Box, expanded researcher bios and all 118 periodic elements without unexpected errors or anonymous private requests. Screenshot review caught the shrinking header brand allowing the help button to overlap the seal at 320 pixels despite the page remaining bounded. Reserve the brand/help widths and hide the small balance shortcut below 381 pixels; balances remain available in the profile and shop. Add a direct logo/help non-overlap regression.

## Complete Dark mode surfaces and honest inbox verification

- [x] Reproduce the pale Review Box and About us chips; unify dark panels, chips, buttons, selected/hover/focus states and native controls while retaining readable scientific art and original photos.
- [x] Clearly distinguish a pending email request from verified inbox access; reject impossible Gmail primary lengths and require server-confirmed email state before entering a cloud account.
- [x] Improve code-entry recovery for missing mail and audit actual request/resend/error handling; diagnose accessible service settings without claiming SMTP delivery has been repaired without evidence.
- [x] Reuse signup section choices in student and teacher profile editing; preserve existing custom sections. Theme banner tabs, focus controls, presets and preview states.
- [x] Replace the online practice wheel with server-awarded daily class credits, durable receipts, atomic wallet/ledger writes, account-bound retries and a tested owner activation script.
- [x] Audit completed route renders and empty/populated/dialog states on phones and desktops in both themes; verify keyboard behavior, existing accounts, rewards and zero unexpected console errors.
- [x] Run the required checks, sync GitHub, verify the published website and report any private sender-setting/logs dependency accurately.
- [x] Verify daily-wheel activation: although the earlier user reply said the SQL had not been run, the subsequent hosted backend check in run 44301978956 explicitly reports the server-owned daily class-credit wheel installed. No production migration or wallet mutation was performed from this chat.

Local gates passed lint/typecheck, 99 unit/property checks, all 972 reviewed questions, generated SQL/document consistency and economy checks. The complete isolated PostgreSQL suite passed, including the new wheel's wallet/ledger atomicity, roles/RLS, forged-user/stale-day/reused-ID rejection, concurrent claims, lost-response retries, zero prizes, wallet limits, captured Manila midnight and additive reruns. Six new wheel browser scenarios passed shared balances and unchanged practice merits, durable reload, server-save/response loss retry, two tabs, next-day zero receipts, account switching, guest/missing-capability gates and teacher preview/maximum controls. Five code cases passed malformed/overlong Gmail rejection before POST, correct/wrong code verification, pending-state and missing-mail help, phone accessibility, cooldown aliases, auto-confirmation misconfiguration and unverified server-user rejection. The corrected profile-section test passes preservation of a legacy section, the shared 20 options, student persistence/reload and teacher saves. Three standard scenarios pass empty/populated Review Box, expanded About us cards/hobbies and complete banner upload/focus/presets/final preview/apply/reload in Dark mode at desktop/phone widths and light-mode checks.

The wider route audit now waits for the actual rendered route, fixing an old-heading race that could scan the preceding page. It performs 130 WCAG AA/bounds checks across student and teacher routes and account screens in both themes at 1440/320 pixels, with an additional bright-surface check in Dark mode. It found and repaired remaining circle buttons, planet answer buttons, island labels, stock labels and banner view buttons. The final four-case audit/profile/calendar/section group passes. An initial local check overlapped two suites that rebuild dist and produced a module-MIME error; suites were rerun sequentially and the final group had no unexpected console errors. The source changes add no dependency and lazy-load the online wheel interface. No personal account, real verification email, classroom wallet/stock or production migration was mutated. The user-provided Auth log shows HTTP 200 signup/resend requests and an unconfirmed address, without an SMTP error; actual Gmail delivery cannot be inferred from those logs or verified from this chat. The updated email guide explains that distinction and the owner sender checks.

## Consistent layouts, readable controls and email-code signup

- [x] Correct the profile identity rectangle/cover layout, activated teacher-calendar panels, header guide control and periodic-table Dark mode shown in the screenshots.
- [x] Consolidate duplicate dialog exits into one X and simplify page returns while retaining accessible names, Escape, nested focus return and clear destinations.
- [x] Add Gmail signup validation and a server-verified six-digit email-code form, retaining terms, passwords, existing sign-ins, rate limits and failure recovery. Prepare the exact owner email template and configuration guide.
- [x] Audit populated student/teacher routes and important dialogs in both themes and on phones; fix the further contrast, clipping and readability defects found.
- [x] Run the required checks, synchronize GitHub, verify publication and state any remaining owner email-template step accurately.

Focused verification passes lint/typecheck, 95 unit/property checks, all 972 reviewed questions, SQL/document consistency and the economy simulation. Fifteen standard browser scenarios cover About us, profiles, reading and Dark mode including all 118 periodic elements, ten family colors, filters, detail/focus return and phone card view. The populated cloud audit performs 70 WCAG AA scans across student/teacher routes and account screens in both themes; two profile/calendar scenarios verify uploaded photos, long names, four widths, single-X focus return, calendar confirmation/retry/reload and unchanged wallets/stock. Nine email scenarios cover malformed Gmail addresses, rejected/accepted requests, wrong/correct server codes, phone Dark mode, alias/cross-tab cooldowns, disabled-confirmation detection, reload and existing non-Gmail sign-in. The broader audit found and repaired additional quests, badges and experiment-readout contrast defects. The first full cloud run exposed three older signup tests still using non-Gmail fixture addresses; those fixtures and the old resend label were corrected, and all 21 combined account/platform/code regression scenarios then passed, retaining the existing-account login assertions. No real email, personal login or production data was changed. The owner must save docs/email-code-template.html in Confirm signup and keep Confirm email enabled; this chat has no authenticated Auth-management connection and cannot publish private email settings.

An older Dark mode audit also assumed every randomized Cells question had answer buttons. It now handles text, matching and ordering cards before asserting feedback; both complete repetitions passed (eight Dark mode scenarios), including the periodic table and cross-tab preference updates. The rewards-popup test had the same assumption and now verifies the complete answer draft across all question formats; all three reward scenarios pass. These changes affect the test harness only, preserving the actual question mix and science answers.

Application source b85e0077adbb7c02393de822a5adabf46c96354b is published. [Run 44115746102](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44115746102) passed both jobs, all 95 unit/property checks and all 165 browser scenarios (67 standard, 97 cloud and one Pages/offline case), plus the code/content/document/source checks and isolated database suite. Actual readiness verified schema 1, platform 3, community 2, 972 questions, shared profile styles, credit rankings and the installed daily calendar. Public entry index-CJZtlLDn.js and all 63 checked JavaScript/CSS, service worker, fonts, school seal and handbook files matched the production build byte for byte. The final isolated preview and fresh public browser passed phone/tablet/desktop rewards, unchanged quiz answers and route, nested focus return, compact profiles with a single X, all 118 periodic elements and detail/card views, and Dark mode reload/sign-out persistence. Public screenshots were inspected. There were zero unexpected site errors, failed assets, pending requests or anonymous private requests; two workspace-blocked readiness requests were recorded separately, while GitHub verified the actual backend. Student/teacher private screens and email verification were tested with fixtures, without sending a real email, entering a personal account, changing classroom data or applying a production migration. The private Confirm signup template remains an explicit owner setup step; the exact template and short guide are committed. The final documentation commit records this result without changing the published application files.

## Readable teacher and student tables

- [x] Replace the pale Dark mode table headers, stock/access/availability tags and reservation chips with readable themed surfaces.
- [x] Improve table action buttons, focus/hover feedback and mobile touch targets using shared CSS without rebuilding table data.
- [x] Verify populated teacher reports, scientists, stock, questions, claims and audit history, plus student records/reservations, in both display modes and on phones; publish and check the final website.

Focused verification passes lint/typecheck, all 92 unit/property checks, 972 reviewed questions and three cloud browser scenarios. The new populated-table scenario performs 17 WCAG AA scans across six teacher sections at 1280/320 pixels, student records/reservations and a return to light mode. It exercises profile, supply-edit and audit dialogs by keyboard, verifies focus return and bounded layouts, and confirms that stock, reservations and credits are unchanged. Header, stock/access-state and phone-reservation screenshots were inspected. The shared correction uses CSS colors and short optional hover transitions, with reduced-motion support and 44-pixel phone actions; it adds no requests, scripts or render loops.

Application 3bfd0e40d0493d54317850db85b8fafd7d208d63 is published. [Run 44063734172](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44063734172) passed all code/content/database gates, 92 unit/property checks and all 157 browser scenarios (66 standard, 90 cloud and one Pages/offline case). The current backend again verifies the daily calendar, credit rankings and authorized profile-style bridge installed. Public entry index-BtYteTKI.js and all 63 checked JavaScript/CSS, service worker, fonts, seal and handbooks matched the verified production build byte for byte. The isolated production preview and a fresh public browser passed Dark mode, reload/sign-out persistence, mobile layouts, rewards, week browsing and preserved in-progress answers/focus. The public helper was corrected to support randomized text/matching/ordering cards as well as answer buttons. There were zero site errors, failed assets, pending requests or anonymous private requests; two workspace-blocked backend-status calls were recorded separately, while GitHub verified the actual service. The populated teacher/student screens were tested with fixtures; no personal account, email, stock, wallet or production database was mutated. The final documentation commit records verification without changing published application files.

## Daily rewards button and optional site-wide Dark mode

- [x] Replace the sidebar entry with an always reachable header reward button, alongside notifications, that opens the calendar without changing the current page.
- [x] Reuse the existing claim interface in a compact, accessible popup with reliable close/focus return, nested day details and honest availability/claimed indicators.
- [x] Complete the requested redo with compact week browsing, per-week progress and keyboard/today shortcuts.
- [x] Add a profile Dark mode switch for the entire website, with account-scoped device persistence, cross-tab updates and readable dark surfaces; retain Saved records after the user cancelled its removal.
- [x] Verify phones, keyboard use, account changes, claim refresh/retry and the existing learning flow; sync GitHub and verify publication.

Final focused verification passed lint/typecheck, 92 unit/property checks, all 972 reviewed questions, six standard browser scenarios and eleven cloud-fixture scenarios. Checks cover week browsing and keyboard/today navigation, preserved quiz choices/routes, nested focus return, bounded rewards at 320/390/768/1280 pixels, global Dark mode contrast across 15 learning/account routes plus quiz feedback, phone profiles/rewards, welcome/sign-in, populated credit rankings/friends/shop and Teacher Studio, reload and cross-tab persistence, account switching and unchanged synced palettes/Saved records. Calendar cases also cover cross-tab claims, delayed pre-claim reads, slow-load close/reopen, a seven-digit balance at 320 pixels and unchanged teacher confirmations. Screenshots were inspected. Earlier in this task the complete 63-case standard suite and repository-path/offline case passed; the final full CI and production preview/publication remain the delivery gate. No reward rule or SQL changed, and Dark mode requires no owner setup.

Application c825c2630edec3e239ee482fd2d04614c3c5b1ee is published. [Run 44059192765](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/44059192765) passed all code/content/database gates, 92 unit/property checks and all 156 browser scenarios (66 standard, 89 cloud and one Pages/offline case). The live backend now verifies the daily class-credit calendar, credit rankings and profile-style bridge installed; no activation step remains for this classroom. The published entry index-CZHB74h_.js and all 63 checked JavaScript/CSS, service worker, seal, fonts and handbooks matched the verified production build. Fresh public and isolated-preview browsers passed the reward button, seven-week browsing, quiz preservation, nested focus return, phone/tablet/desktop accessibility and whole-site Dark mode with reload/sign-out persistence. A smoke helper was corrected to wait for guest entry before navigating, matching the test fixture. There were no site errors, failed assets, pending requests or anonymous private requests; two workspace-blocked backend-status calls were recorded separately. GitHub verified the real backend. The new phase above extends contrast coverage to populated teacher tables and status chips reported in the user's screenshots. No production account, email or database mutation was performed.

## Science Island · Discovery Activities

- [x] Add a clearly nested, responsive Discovery Activities hub with matching, word search, flashcards, Planet Explorer and an achievement passport.
- [x] Build deterministic science activity rules with genuine matching/word validation, hints, flashcard retry, planet knowledge checks and earned badges.
- [x] Persist account-scoped activity progress safely across refresh/tabs; keep class-credit authority in the existing backend.
- [x] Add optional user-enabled sound effects, accessible pointer/tap/keyboard controls, clear returns and reduced motion.
- [x] Add a derived daily-wheel notification and a seven-week, 49-day class-credit claim calendar, protected by server dates, ownership, idempotency and an additive database update.
- [x] Improve incorrect-choice explanations, review Cells difficulty, enlarge supporting text and give guest Records a direct sign-in action.
- [x] Verify logic, learning sources, mobile accessibility, persistence/offline/account isolation, calendar credit integrity and existing learning; sync GitHub, publish and check the public website.

Implementation and initial verification: all 92 unit/property checks, 972-card validation, generated SQL consistency, reading/source integrity, economy simulation and the full isolated PostgreSQL suite pass. Seven calendar browser cases pass, including receipt loss/retry, competing tabs, account isolation, teacher confirmation/save recovery, 320-pixel accessibility and the guest Records action. The first standard run passed 58 of 60 cases; two new test defects were identified: an automated drag jumped to an off-screen destination before a native drag began, and a test looked for a photosynthesis word absent from the actual medium prompt. Continuous native dragging was verified independently, and the scenarios now use the real gesture and exact contextual prompt. Final focused browser checks pass: the real matching gesture, specific mitochondrion feedback, optional evidence practice, device-day wheel reminder, six fresh randomized Word Hunt boards, six cross-tab account restore/claim cases, and the extended repository-path/offline case. The full cloud run passed 84/85; its remaining case reached the restoring-session screen beyond the five-second assertion window. The test now explicitly waits for account readiness (up to the existing network window) and passed all six repeats in roughly five seconds each. No credit rule was weakened. Publication and public verification remain.

- [x] Owner activation verified by run 44059192765: the daily class-credit calendar, credit rankings and profile-style bridge are installed on this classroom. The setup script remains available for another project; this chat did not apply a production migration.

Application source 49eb13ee993ecd8225e4207889b0a41a325136e7 is published. [Run 43790687949](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43790687949) passed all code/content/database gates, 92 unit/property checks and all 146 browser scenarios: 60 standard, 85 cloud and one extended Pages-path/offline case. The actual backend reports schema 1/platform 3/972 questions, community 2, enhanced teacher profile details, suggestions, credit rankings and the profile-style bridge installed. The new daily calendar is not installed; its honest preview is live and the owner step above remains necessary. The public source check again recorded DepEd HTTP 403, while NASA and the listed OpenStax references returned HTTP 200; local notes and handbooks remain independent.

The published entry index-6IpmZDzN.js and all JavaScript/CSS, service worker, school seal, fonts and five handbooks matched the verified production build byte for byte (63 assets). Fresh public desktop/320-pixel checks passed the nested activity hub, real pair and letter validation, saved completion/badges, flashcard reveal/review, a planet stamp, all six activity screens' WCAG AA/bounded layouts, direct guest Records sign-in, the 49-day preview, mobile notification drawer, disappearing wheel reminder and the specific mitochondrion explanation with optional Cells evidence practice. Screenshots were inspected. The production preview on port 5173 passed the same flow from an isolated build copy. There were zero site errors, failed assets, anonymous private requests or pending site requests; three workspace-blocked backend-status requests were recorded separately, and GitHub verified the real service. No personal signup/email, production account mutation, database migration or cloud-environment publication was performed. The final documentation commit records these results without changing the published application.

## Reliable images, banner-focused profiles, credit rankings and requested science topics

- [x] Reproduce and repair both image inputs, including missing file labels, browser decoding fallback, camera-size photos, interrupted edits and account-safe saves.
- [x] Remove the profile border-selection interface as the user's latest correction; retain a focused banner editor and preserve existing saved profile data.
- [x] Make Anatomy explicit in the complete body-systems deck/notes and expand Anatomy and Volcanoes with accurate labelled models, sources, self-checks and matching PDF handbooks.
- [x] Change the student leaderboard to current server-owned class credits, with fair ties, current-balance refresh and the existing sharing/access rules; prepare the additive activation SQL.
- [x] Restyle the daily wheel with the supplied gold/orange rim, lights, bright segments, center pointer and pedestal while preserving outcomes and daily limits.
- [x] Verify image errors/recovery, both topics, rankings/privacy, mobile accessibility and existing learning; publish and report actual backend readiness.
- [x] Owner activation verified: run 43790687949 reports current-credit rankings and the authorized profile-style bridge installed on the live classroom.

Local verification passed lint/typecheck, 78 unit/property tests, all 972 reviewed questions, generated SQL consistency, the economy simulation, 14 source addresses and all 27 notes/118 elements/12 models/five matching handbooks. The full isolated PostgreSQL suite passed, including the new authoritative credit balances, earning/spending, shared ties, opt-outs, private fields, friends, blocks/bans, teacher exclusion and additive reruns. Fifty focused browser scenarios passed across 18 standard, 31 cloud and one Pages-path case. They cover both file inputs without MIME labels or createImageBitmap, corrupt-file recovery and files above the former 5 MiB limit, cancelled late banner decoding, cleanup failures, photo/banner account switching, draft/apply/reload/reset, no border chooser, mobile WCAG AA and visible controls, both science topics/models/sources/playable decks, unchanged daily wheel limits, credit sorting/spending/ties and an honest pre-activation state. The first fallback-decoder reproduction failed on both inputs before the fix; one new assertion was corrected to inspect the now-hidden empty banner error after successful recovery. Desktop/phone banner and wheel screenshots were inspected. Current terms version 1.1 discloses listed credit balances without altering older recorded agreements. Website publication and public checks are the remaining delivery gate.

Initial release attempt 95bc08ed15afdb51032e4271ad5ced0b8798e81b reached GitHub but was not published: run 43365049643 passed all code/content/database/source gates and 51 standard scenarios, then failed the existing simultaneous-email scenario (76 other cloud cases passed). The readiness annotations verified schema 1/platform 3/community 2/972 questions and confirmed credit rankings and the optional banner bridge still need the owner SQL step. Keep publication blocked while fixing the cross-tab email reservation; use an IndexedDB transaction and an explicit stale-compatibility-storage regression.

The email reservation repair passed lint/typecheck, all 78 unit/property tests, all ten email/recovery scenarios and twelve repeated cross-tab cases (six normal, six forced-stale compatibility views). IndexedDB serializes the deadline read and write; the existing hashed localStorage deadline is retained as a compatibility mirror, and preflight requests are excluded from the email POST count. No SMTP or production account data was changed.

Run 43366916627 passed 51 standard cases and 77 of 78 cloud cases, but did not publish: the normal two-tab test required a rate-error message even when the repaired UI had already disabled its submit button and shown the cooldown. The exactly-one-POST assertion passed, as did the stale-storage regression. Correct the test to await both initially enabled forms, identify the tab that did not submit, and verify its disabled countdown plus the visible one-email-at-a-time status. No further application change is needed. The corrected state check passed six repeated cases locally; final ready-form checks and publication follow.

Application source fabd3fd4b8892a962a14149a7264743d2b1e82b4 is published. [Run 43368254335](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43368254335) passed both jobs, all code/content/document/database gates, 78 unit/property tests and all 130 browser cases (51 standard, 78 cloud, one Pages). The account suite includes both simultaneous email cases with ready forms, exactly one POST and the waiting tab's disabled countdown. The actual readiness check verified schema 1/platform 3/community 2/972 questions; it explicitly reported that credit rankings and the optional authorized banner-sharing bridge still require the owner script. The online source check reported the new Anatomy reference as HTTP 200 and the DepEd curriculum PDF as HTTP 403; the locally hosted notes, models and five handbooks remain available independently.

The published entry index-DrqGiei_.js, shared authentication/client modules, banner/community/model modules, stylesheet index-C7fCL-kI.css, service worker and all five handbooks/manifest matched the verified production build byte for byte (21 public assets). A fresh public browser passed the banner-only editor, unlabeled-file/fallback decoding, live focus, final wide/phone preview, Apply/reload/reset, visible controls, nested focus return, 320-pixel WCAG AA and bounded layout, the carnival wheel and saved daily award, and both Anatomy/Volcano notes/models. It recorded zero site errors, failed assets, pending site requests or anonymous private requests. Three workspace-blocked backend status requests were recorded separately; GitHub verified the real service. The final production preview on 5173 passed the same checks from an isolated build copy. The public build's application sources match the final release; the final commit only corrected the test and plan. No personal login/email, production migration, stock/wallet edit or cloud-environment publication was performed. The single tested owner activation step is documented in docs/CREDIT_RANKINGS_SETUP.md.

## Outside portrait frames and reliable banner preview

- [x] Place the original decorative frames outside a full-size circular portrait and reserve space in profile, classmate and teacher layouts.
- [x] Fix the banner's white decorative blocks with a dedicated cover and readable identity area, shared by the actual profile and editor previews.
- [x] Add a complete final preview with wide/phone views, clear editing/saving states and improved upload/focus controls.
- [x] Verify photo/frame geometry, banner preview-to-save behavior, account persistence, phone/keyboard accessibility and existing learning; publish and check the live result.

Lint/typecheck, 75 unit/property tests, 972 reviewed questions, generated SQL consistency and the configured production build passed. The five focused standard scenarios passed all 17 outside-frame/full-portrait geometry checks, live focus and full final review, wide/phone views, saved cover with transparent identity copy and no decorative blocks, readable phone names, 320-pixel accessibility/bounded width, visible controls, offline persistence and Cells/mastery/review. The Pages-path/offline case passed. Across the focused cloud runs, all 19 account/design/Studio scenarios passed, including all five final design cases: no account write before Apply, save/reload without new SQL, compensated uploads/retry, replacement failure, unavailable-banner removal, pinned account changes, shared frames and teacher review. One old assertion was updated to check the active final-review image after a rejected save; it had been checking the now-hidden edit preview. Visual review caught and corrected a phone container-query specificity issue and brought the final card into view automatically. The banner repair replaces the overly broad direct-child background selector that painted decorative orbit elements as white blocks. Existing banner files, positions, border IDs and privacy settings use the same backend format; no new migration is needed for this repair.

Application commit c218a2c409f2286f838252b93aa49fc0fa7bae29 is published. [Run 43354218301](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43354218301) passed both jobs, 75 unit/property tests and all 117 browser scenarios (49 standard, 67 cloud, one Pages), plus code/content/document and isolated database gates. The actual readiness check verified platform 3 and 972 questions. This interface repair uses the existing account format and requires no new SQL; the optional shared-design bridge remains a separate owner setup as documented. Public entry index-DFPIuvG-.js, stylesheet index-BQNC53uF.css, profile-design-htSB_qTl.js, the shell and all 17 original border images matched the production build byte for byte. A fresh public desktop/320-pixel browser verified outside-frame/full-portrait geometry, the dedicated cover without blank overlays, wide/phone final review, focus/apply/reload/reset, readable phone names, WCAG AA, bounded panels, visible controls and nested focus return. There were zero site errors, failed assets, pending site requests or anonymous private requests. Two workspace-blocked backend status requests were recorded separately; GitHub checked the real service. The stable production preview on 5173 passed the same checks from its own build copy. Tests used guest-local data and controlled accounts; no production email, private login, database migration or cloud-environment publication was performed.

## Student border gallery and personal banner

- [x] Add the 17 distinct supplied border designs (one PDF image repeats), plus a clear no-border choice, in a dedicated profile design editor.
- [x] Add an uploaded banner with live preview, repositioning, apply/remove/reset controls and readable profile text on any image.
- [x] Save personal designs to the existing account and guest designs on this device; preserve photos, colors, bios, progress and private storage ownership.
- [x] Integrate saved designs with avatars and authorized profile views; prepare a tested additive sharing bridge for teacher/classmate views.
- [x] Verify persistence, upload validation/failures, account changes, privacy, phone/keyboard accessibility and existing learning; publish the compatible website and report live sharing readiness.

Lint/typecheck, 75 unit/property tests, all 972 reviewed questions and generated SQL consistency passed. The complete isolated PostgreSQL suite passed, including all 17 approved border IDs, owner/teacher reads, private banner redaction, deliberate sharing and revocation, storage ownership, blocks/bans, bounded metadata and non-destructive reruns. All 34 focused cloud browser scenarios passed: the five new design cases cover account persistence before the sharing bridge exists, rejected-write upload cleanup and retry, failed replacement/removal, a pinned in-flight save across account switching and separate classmate/teacher banner access. Existing account, community, guide, stock and Studio scenarios remained green. All 18 focused standard scenarios passed, including offline design persistence, invalid images, 320-pixel WCAG AA and visible controls, nested focus return, About us, Cells/mastery/review, daily spin, shop and logout. The Pages-path case passed with a decoded original border and all 17 border assets in the offline cache. Reading/document/source consistency and the economy simulation passed. The editor uses original exported artwork, a category gallery and separate banner controls; phone inner-panel width and nested-dialog focus were corrected during visual/accessibility review. The optional sharing SQL and owner guide are prepared; no production database migration or personal login/email has been performed.

Application commit f9916f56bcc6ddbc8df5555c802a1fdfe1847681 is published. [Run 43347979432](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43347979432) passed both jobs, all 75 unit/property tests, all 116 browser scenarios (48 standard, 67 cloud, one Pages), code/content/document checks and the complete isolated PostgreSQL suite. Actual readiness confirmed schema 1, platform 3, community 2 and 972 questions, and explicitly reported that personal borders/banners use existing accounts while teacher/classmate design views still need the owner to run profile-styles-upgrade.sql. The tested short SQL and simple guide are in the repository; this chat has no authenticated database administrator connection. Public entry index-BStBp436.js, shell-FywC_ciV.js, stylesheet index-C0_qzUoN.css, profile-design-QLRsB9Pp.js, all 17 original border JPEGs and existing researcher assets matched the production build byte for byte. A final fresh public browser passed 17 decoded borders, preview/position/apply/reload/reset, unchanged URL/balance, 320-pixel WCAG AA, bounded inner panels, visible save/return and nested focus return, with zero site errors, failed assets or anonymous private requests. An initial transient asset response/font-loading stall cleared on sequential rechecks. Two workspace-blocked status requests were recorded separately; GitHub verified the real service. The stable production preview on 5173 passed the same checks from a separate build copy. Verification used guest-local data and controlled test accounts; no real email, personal login, production migration or cloud-environment publication was performed.

## About us researcher panel

- [x] Add a compact About us button that opens an in-page panel without changing the current URL or session.
- [x] Include the user's exact introduction and the seven researchers' original PDF portraits, names, bios and hobbies.
- [x] Give the portraits original moon, stars, cloud and lotus decorations inspired by the supplied frame, with colorful readable cards.
- [x] Verify phone/desktop layout, keyboard close and focus return, loaded photos, offline reading and existing learning flows; publish the tested update.
- [x] Apply the clarified leaderboard order: highest points first, clear fair ties, distinctive leader cards and an accessible ordered ranking list; verify rank changes after refresh.

Native lint/typecheck, 71 unit/property tests, 972 reviewed questions and SQL/PDF consistency checks passed. The new About us scenarios passed all seven loaded portraits, exact introduction, individual/all-bio expansion, unchanged URL/session/balance, offline portraits and bios, desktop/mobile menu entry, keyboard return and phone WCAG AA/bounded width. The shared modal supports an explicit return-focus target for the lazy-loaded About us button; existing callers retain the original behavior. The Cells/mastery/review slice passed. All ten community scenarios passed, including a lower-scoring account moving into first place after refresh, equal 100-point accounts sharing rank one, and a lower score remaining below them. Weekly rollover, sharing choices, friendship actions and phone accessibility still passed. The repository-path/offline scenario passed with explicit portrait and frame URL checks. Portraits were visually reviewed at the original image aspect ratios; cards use blue/lilac/mint and the final card is centered on wider layouts. About us needs no SQL or new URL. No classroom data, records, account borders or reading-room content changed.

Application commit f3c200431fcc8edaf0f536f597d71478ab5e3df8 is published. [Run 43335835596](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43335835596) passed both jobs, 71 unit/property tests, all 108 browser scenarios (45 standard, 62 cloud, one Pages), code/science/document gates and the complete isolated PostgreSQL suite. The actual readiness check now confirms community version 2 installed alongside schema 1, platform 3 and 972 questions; no further community SQL is required for this update. Public entry index-B_TPoVCM.js, shell-TFwEIw1H.js, About us module about-BMuBXsa6.js, stylesheet index-CITP-H9-.css, all seven portrait JPEGs and the decorative SVG matched the production build byte for byte. A fresh public browser passed seven decoded portraits, bio controls, desktop/320-pixel dialog accessibility, bounded layouts, unchanged URL and focus return, both community navigation routes, profile sharing, email sign-in and guest privacy gates. Zero unexpected errors, failed site assets, anonymous private-community requests or navigation cancellations occurred. One workspace-blocked status request was recorded separately; GitHub verified the real service. The stable preview on 5173 serves a separate production build copy and passed the same checks. No personal login, email, production score/friendship write, database migration or cloud-environment publication was performed.

## Easy account discovery and live weekly standings

- [x] Remove separate public-username creation and reuse existing account identity for friend lookup and cards.
- [x] Open Science friends to an attractive active-student directory, with honest recent-activity indicators and easy invitations.
- [x] Show weekly rankings immediately, including a classroom-timezone week range, reset countdown and automatic refresh.
- [x] Preserve explicit sharing opt-outs, optional photos/private fields, friendships, blocking and existing learning data across the additive upgrade.
- [x] Verify database permissions/migration, existing-login search, live directory/weekly rollover, mobile/accessibility and publication.
- [x] Verify live community activation: run 43335835596 subsequently confirmed community version 2 installed; the interface update needs no further SQL.

Local checks passed lint/typecheck, 71 unit/property tests, 972 reviewed questions, source/PDF/SQL consistency and the economy simulation. All 30 community/account/platform/guide browser scenarios passed, including the nine updated community cases, existing-login and private email lookup, duplicate account names, immediate classmate/weekly entry, two-account acceptance, crossed requests, explicit photo/visibility choices, automatic activity expiry and a simulated Monday rollover retaining all-time points. The Cells learning/mastery/review slice, local account/password change, safe user text and repository-path/offline scenario also passed. Phone WCAG AA and width checks passed; the classmate layout was tightened and rankings moved before the personal summary. The final complete isolated PostgreSQL suite passed default profile creation, server-clock presence, week metadata, privacy/RLS, friendship concurrency/limits and a version-1 upgrade preserving deliberate opt-outs. An existing legacy reload test now sets an active test window explicitly so process startup cannot consume its one-second rejection interval; product timing is unchanged. The current community-upgrade.sql and simple owner guide install capability 2 from either no community service or version 1. Existing features remain compatible before that owner-only database step. No production email, login, friend request or database migration was performed.

Application commit c7e0d638b204aeef543171c97332f6dcd2933ce0 is published. [Run 43179025888](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43179025888) passed both jobs, 71 unit/property tests, all 104 browser scenarios (42 standard, 61 cloud, one Pages), code/science/document checks and the complete isolated PostgreSQL suite. The live readiness check verified schema 1, platform 3, 972 questions, the suggestion inbox and enhanced teacher profile details, and explicitly reported the community update still required. Shared student data remains gated until the owner applies the updated SQL; a publishable key cannot apply it and this chat has no authenticated database administrator connection. Public entry index-CfMdUr2V.js, shell-D--HNFOk.js and stylesheet index-_fZTGrUs.css matched the configured production build byte for byte. Fresh public desktop/320-pixel browser checks passed the new friends heading, both navigation links, renamed Classroom sharing profile control, email sign-in path, guest privacy gates, phone WCAG AA, bounded width and decoded school seals. There were zero anonymous private-community requests, unexpected browser errors, failed site assets or navigation cancellations. One workspace-blocked backend-status request was recorded separately; real readiness was checked by GitHub. The stable production preview on 5173 passed the same fresh-browser checks and serves a separate copy of the production build. No actual personal login, production friendship, email, database migration or cloud-environment publication was performed. The reading room and cancelled profile-border work remain unchanged.

## Student leaderboard and science friends

- [x] Add a shared, server-scored student leaderboard with weekly/all-time views, fair repeated-play handling, ranks and public learning cards.
- [x] Add unique classroom usernames, deliberate profile sharing, friend requests by username, accept/decline/cancel, removal and blocking.
- [x] Connect responsive leaderboard/friends pages and profile controls; preserve private account fields and existing photos/teacher access.
- [x] Test permissions, ranking, request concurrency, username uniqueness, mobile/accessibility and existing learning/account flows.
- [x] Publish and verify the compatible website; report the installed live community capability and any owner-only activation step precisely.
- [x] Verify owner activation: the community service was pending in run 43156891647 and subsequently confirmed installed at version 2 by run 43335835596.

Local verification passed lint/typecheck, 70 unit/property tests, all 972 reviewed questions, source/PDF/SQL consistency and economy checks. The complete isolated PostgreSQL suite passed, including new daily-best scoring/ties, shared-field and current-photo RLS, unique usernames, actor-bound requests/retries, concurrent crossed requests and last daily slots, blocking, bans and additive reruns. Browser checks passed 22 combined community/platform/account scenarios plus a focused crossed-invitation case, the Cells learning/mastery/review slice, local signup/password changes, safe user text and the repository-path/offline scenario. This covers all seven new community cases, actual two-account acceptance/removal, deliberately enabled photos and stale actions; 320-pixel ranking/card/friends accessibility passed and phone/desktop screenshots were inspected. Shared photos and page caches are scoped to the current authenticated account. The user received the tested community-upgrade.sql and a simple activation guide; applying it requires the owner's SQL Editor because this chat has no authenticated database administrator connection. Existing classrooms remain compatible before activation. No real friend request, email, private login or production database migration was performed by these tests.

Application commit 7095c9f2a24538498308a2b3c26e6e778f56e9d8 is published. [Run 43156891647](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43156891647) passed both jobs, all 70 unit/property tests, all 102 browser scenarios (42 standard, 59 cloud, one Pages), science/content and complete isolated PostgreSQL gates. Final coverage also verifies hidden-grade filter guidance and the teacher's noncompeting view. Actual backend notices verified schema 1, platform 3, 972 questions, the suggestion inbox and enhanced scientist details, and explicitly reported the community upgrade still required. The interface is published; shared rankings/friendships remain gated until the owner runs the prepared SQL. Public entry index-L6dp6luW.js, shell-CU81c0Om.js and stylesheet index-DpIpGr4e.css matched the configured build byte for byte. Live desktop/320-pixel checks passed leaderboard/friends links and headings, profile username controls, the email sign-in path, guest privacy gates, accessibility, bounded width and decoded school seals, with zero anonymous private-community requests, unexpected errors, failed site assets or navigation cancellations. One workspace-blocked backend-status request was recorded separately. The stable production preview is running on 5173 from a separate build copy and passed the same fresh-browser checks. No personal login, production friend request, email, database migration or cloud-environment publication was performed. The reading room and cancelled profile-border work remain unchanged.

## Reading room study library

- [x] Add original structured study notes for all 27 decks, preserving existing source cards, citations and reading controls.
- [x] Add a searchable 118-element periodic table with accurate groups/periods, family explanations and accessible phone controls.
- [x] Add labelled interactive science illustrations and downloadable, self-contained PDF study handbooks.
- [x] Verify content, periodic-table data, documents, offline reading, accessibility and existing learning/account flows.
- [x] Publish and verify the complete reading room on the public website.

Local checks passed lint/typecheck, 66 unit/property tests, all 972 reviewed cards, 13 curated reference addresses, generated SQL consistency, economy simulation and PDF source/artifact integrity. The complete 42-case standard browser suite passed. All four reading-library cases passed again after the final handbook regeneration and print fix; five cloud guidance/source/suggestion/teacher-stock cases and the Pages-path case also passed. Coverage includes all 27 guides and their self-checks/citations, all 118 elements, exact-symbol search, family filters, element-dialog focus return, ten labelled models, circuit switching, 320-pixel accessibility/bounded scrolling, real PDF downloads, offline reading and cached PDF byte ranges. Printing hides the app only while a study guide is open; other pages retain normal print visibility. PDF metadata/text and phone/desktop screenshots were inspected; an actual browser print export retained the complete Cells guide and its citations. The water-cycle model distinguishes soil from surface water. Final screenshot review caught the shared outline-button hover style overriding selected backgrounds; the reading controls now preserve selected contrast, and focused periodic/model accessibility scenarios passed with explicit hovered shelf, layout and label checks. Existing source cards, citations and short topic reading are preserved. No database migration, private credential or real email request is needed for the library. The development preview is running and passed fresh-browser library/element checks with zero errors.

Application commit 9ef3a58b35607a8f685a5c9f56e589845104861c is published. [Run 43144185169](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43144185169) passed both jobs, 66 unit/property tests, all 95 browser scenarios (42 standard, 52 cloud, one Pages), code/content, isolated PostgreSQL and PDF integrity gates. Actual readiness notices verified schema 1, platform 3, 972 questions, suggestion inbox version 1 and enhanced teacher profile details installed. Public entry index-Cq7Oaz7D.js, shell-CkNJ26Rf.js and stylesheet index-k0YFfYOv.css matched the configured build byte for byte. Live phone/desktop checks passed the original source notes and links, full Cells guide/self-check/citations, 118-element lookup and element-dialog focus return, ten illustration cards, circuit switching, all five PDF signatures/sizes/SHA-256 hashes and a real downloaded PDF. Offline reload retained the document shelf; Cells notes and the water-cycle model worked without internet; a PDF range returned the exact 32 bytes with HTTP 206 and the correct total size. Phone element accessibility, bounded layouts, decoded school logos and screenshots passed inspection. There were zero unexpected browser errors, failed site assets or navigation cancellations. Two workspace-blocked backend-status requests were recorded separately; real readiness was verified by GitHub. The existing DepEd publisher still returned HTTP 403 in GitHub's external check; the new self-hosted notes and PDFs provide independent reading without claiming that upstream restriction was removed. No real email, private account login, database migration or cloud-environment publication was performed.

## Signup section choices

- [x] Replace the signup section text field with a native dropdown containing the 20 unique supplied section names.
- [x] Verify selected sections are retained and sent correctly, and check signup on phones and in the local demo.
- [x] Publish the tested change and verify the list on the public website.

Native lint/typecheck, 63 unit tests, 972-card validation and SQL consistency passed. Updated existing browser coverage passed four cloud signup/email-recovery scenarios, the local signup/password-change case, the Cells learning slice and the Pages-path case. Selected Grejalde is preserved through the terms dialog and sent in Auth metadata; SSC survives local registration and failed-confirmation form recovery. The configured production build passed.

Application commit 6774d6f7773fa58273ff34c4401667dcc0134346 is published. [Run 43134035500](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43134035500) passed all code, database and 91 browser scenarios and Pages publication. Published entry index-DkTaOKLm.js and shell-CnSAlnhZ.js matched the configured build byte for byte. Live phone/desktop checks verified all 20 exact names in the supplied order, unique Estiola, every option selectable, selection retention through Sign in/Join and reading terms, and 16-pixel phone controls with no horizontal overflow. Screenshots were inspected. No unexpected browser errors or failed site assets occurred; the known workspace restriction on the backend-status host was recorded separately. No actual signup email or production record was created during verification.

## Reliable password-reset links

- [x] Reproduce the email-link return that fails to open the new-password form, including a previously signed-out browser.
- [x] Restore only verified recovery sessions, keep the form usable after refresh and handle missing/expired links clearly.
- [x] Make recovery independent of classroom database availability and improve the account reset controls on phones.
- [x] Pass code, content and account/browser checks, publish and verify the public reset interface; document any owner-only email-template/redirect settings.

Reproduced the reported return failure with an actual SDK recovery-code exchange after logout: the old per-tab logout flag prevented classroom identity binding, so the new-password form never opened. The new Auth-only recovery handler revalidates a short-lived tab marker and supersedes that old logout flag only for the verified account. Native checks passed lint/typecheck, all 63 unit/property tests, 972 reviewed cards, SQL/source consistency and the economy simulation. Browser coverage passed all 52 cloud scenarios, ten standard learning/welcome scenarios and the repository-path scenario; seven focused reset checks also passed. New cases cover logout then callback/reload/save/continue, a delayed unavailable classroom backend, absent browser verification, expired codes and a normal session with only a recovery URL. The 320-pixel verified form passed WCAG AA checks and its screenshot was inspected. No real reset email, personal login or database mutation was performed. The exact owner-only email button/redirect setup and complete template are prepared in docs/PASSWORD_RESET.md and docs/emails/reset-password.html.

Application commit c1b3dee227bdfd412ad9ca609608dad3fe40b613 is published. [Run 43129575302](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43129575302) passed the full 91 browser scenarios (38 standard, 52 cloud, one Pages), code/content and isolated PostgreSQL gates, and Pages publication. The live entry index-CxcpLM40.js and shell-Dmv7a-sd.js matched the configured production build byte for byte. Public 320-pixel checks passed the reset request, edited-email retention, unverified-link instructions, absence of password controls without proof, URL cleanup, reload and decoded school logos, with zero unexpected errors or failed site assets. An earlier request cancellation during navigation was identified as ERR_ABORTED; the logo returned HTTP 200 and decoded correctly, and the completed run had no cancellations. The known workspace project-host proxy restriction was recorded separately. Real personal email delivery and the private project's email-template/redirect settings were not exercised or changed. GitHub also verified that enhanced teacher profile details are now installed on the live project.

## Account agreements, scientist profiles and school collection

- [x] Add readable classroom terms/privacy information and an explicit, initially unchecked signup agreement; retain a versioned acceptance record.
- [x] Show profile photos and detailed scientist records in Teacher Studio, with server-checked access to biography, account email and agreement details.
- [x] Add clear ban/restore actions with confirmation and reasons; enforce existing server account-access checks and preserve student records.
- [x] Add teacher-editable collection instructions, reservation confirmations and persistent pickup reminders for the Grade 10 SSC classroom.
- [x] Verify signup, photos/privacy, bans/restoration, reservations, mobile layouts and additive database compatibility; publish and verify live capabilities.
- [x] Owner activation: accounts-upgrade.sql is installed on the live project. Run 43129575302 reported enhanced teacher profile details installed, enabling email, biography and agreement details.

Local release checks passed: lint/typecheck, 63 unit/property tests, all 972 reviewed questions, source/SQL consistency, economy checks and 86 browser scenarios (38 standard, 47 cloud, one repository-path). A focused rerun verified the latest teacher photo-removal refresh and phone terms/profile layouts. Browser fixtures made no real accounts or email requests. Isolated PostgreSQL tests verified teacher-only profile fields, omitted credentials, submitted/legacy consent, banned account reads/writes, ban/restore with reasons and idempotent audit, teacher protection, pickup validation, unchanged records/wallets/orders and repeated upgrades. The configured production build passed.

Application commit cb5308bac21f3e6c37fdb5ab4129b2147f682a26 is published. [Run 43124111510](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/43124111510) passed all gates and Pages publication. Its actual backend check confirmed schema 1, platform 3 and 972 questions; it reported enhanced teacher email/biography/agreement details awaiting accounts-upgrade.sql. Public entry index-PqSEWn6a.js and shell-B2ZBu3ku.js matched the configured build byte for byte. Live phone tests verified unchecked signup gating, readable terms without automatic acceptance, in-app science reading, eight 320-pixel routes, touch navigation/help, Daily spin persistence and landscape profile controls. Published terms and source screenshots were inspected. There were zero unexpected application errors or failed site assets. The workspace's known project-host proxy restriction was recorded separately; no real signup email, private account login, production ban or database mutation was performed. At that release the account-details activation still awaited the owner. It was subsequently verified installed by run 43129575302. The tested guide and complete script remain in docs/ACCOUNT_UPGRADE.md and supabase/accounts-upgrade.sql for other installations.

## Reliable, readable science sources

- [x] Replace the generic DepEd destination with a science-specific reference and make publisher links explicit.
- [x] Provide useful local reading for every deck, clear copy/open controls and mobile-friendly source search/empty states.
- [x] Verify sources, reading, navigation, offline behavior and existing gates.
- [x] Publish and verify the live source update.

The restored workspace retained the source repair and completed logs: lint/typecheck, 62 unit tests, all 972 reviewed questions, SQL consistency, economy checks and 80 browser scenarios passed (38 standard, 41 cloud and one repository-path). New source scenarios read all 27 decks, reload notes offline, filter/reset with accessible empty states, exercise denied-clipboard selection and verify same-tab document navigation. Source commit 39d846c09e24880816c465c152a576b1a781208f passed publication in run 43118964630. Live in-app reading and the PDF destination were verified again with the account release above. GitHub reported HTTP 403 from the DepEd PDF server, independently of the workspace's proxy restriction; do not claim that upstream restriction was removed. The local reading alternative remains functional.

## Stable mobile experience

- [x] Audit student and teacher pages, account dialogs and learning controls at 320/390-pixel portrait, tablet and short landscape sizes.
- [x] Fix phone typography, touch targets, safe areas, scrolling and long content without changing saved data or classroom rules.
- [x] Make the mobile menu dismissible, keyboard-contained and independent of background scrolling; keep guide and notifications accessible on phones.
- [x] Make teacher and saved-record tables readable and actionable on narrow screens, preserving selection, editing and accessibility.
- [x] Verify mobile account, learning, profile, shop and teacher workflows and complete existing code/content/browser gates.
- [x] Publish to GitHub Pages and verify the actual phone interface and deployed backend readiness.

Local validation passed lint/type checking, all 62 unit/property tests, 972 reviewed cards, SQL-generation consistency, economy checks and all 77 browser scenarios (35 standard, 41 cloud, one repository-path). Touch checks cover 16 student routes at 320 × 568, 390 × 844, 768 × 1024 and 844 × 390; all ten teacher sections at phone, tablet and landscape sizes; long names; profile/feedback/claim/question dialogs; form values through resizing; stock/availability save and reload; record selection/archive/restore; and a complete eight-card Cells session. Drawer focus remains contained through a background render and returns to the trigger; background scrolling stays fixed. Native dialog padding taps no longer dismiss forms. Source and stock-dialog accessibility checks passed, and phone stock/landscape profile screenshots were inspected. The initial full run caught collection text sharing an element with hidden card labels; separating the value fixed it, and the complete final rerun passed. No new dependency, SQL migration, account-data reset or environment publication is required.

Run 42967941133 passed live readiness, code/content and PostgreSQL checks but failed its standard browser step, so publication remains gated. Its check annotation contains only an exit code, and the workspace proxy denies the separate results-receiver.actions.githubusercontent.com log host. Add the standard GitHub test reporter to expose specific browser assertions through the already available check annotations; keep all scenarios and assertions in place.

Run 42968730983 stopped in the isolated PostgreSQL check before reaching browsers. The same complete database suite passed locally. Inspection of the official image's entrypoint confirmed a temporary Unix-socket-only server before its final restart; change the test probe to loopback TCP so it cannot mistake initialization for readiness. The updated complete PostgreSQL suite, lint and typecheck passed locally. Database exceptions are now annotated before being rethrown, preserving the failing exit and container cleanup. No classroom SQL or records were changed.

Run 42969490317 passed database verification and 34 standard browser scenarios. The new annotations isolated the remaining failure to the new touch test reading the previous question's heading during the next-screen transition. Wait for the actual question number and answer controls before reading its prompt; likewise wait for the requested teacher page's breadcrumb before its loading indicator. The complete focused eight-answer touch lesson and loaded teacher-layout audit both passed after these synchronization fixes. No scenario, assertion or timeout was removed or relaxed.

Run 42970483750 passed all 35 standard and 40 of 41 cloud scenarios. Its remaining existing draft-recovery test reloaded immediately after clicking an asynchronous save, before the storage transaction confirmed completion. Wait for the existing “Draft saved on this device” confirmation before testing reload recovery. That focused scenario, lint and typecheck passed with the confirmation wait; the same saved-value and eventual classroom-delivery assertions remain required.

Release e8609d3b7feedec30311d95fc6c0364f7fb00ed8 is published. [Run 42971638100](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42971638100) passed both jobs, including all 62 unit tests, database assertions and 77 browser scenarios. Its live notices again verified schema 1, platform 3, 972 questions and suggestion inbox version 1. The public entry index-Di-doU82.js and shell-YT9aFxEW.js matched the configured production build byte for byte. Live 320-pixel touch checks passed the email form layout, drawer/help and focus return, eight page layouts, the retained Daily spin and saved reward after reload; the 844 × 390 profile used its compact return header. Phone menu and landscape profile screenshots were inspected. There were zero unexpected browser errors and failed website assets; two workspace-blocked backend status requests were recorded separately, with real readiness verified by GitHub. No personal credentials, real signup email, database migration or cloud-environment publication was used. Reload the existing website link to receive the mobile update.

## Scope and architecture
Build a complete local-first, mobile-friendly science learning game with Vite and strict TypeScript, no UI framework. The supplied brief ends at §4.8; references to §§5–16 and Appendix A are absent. Decisions below replace only absent specifications, not supplied requirements. No design reference images were supplied.

Functional rules live in `src/core/`; commands return patches, events and inverses. `src/store/` owns localStorage, versioning, migrations, atomic transactions, sessions and cross-tab updates. Views in `src/ui/` consume those commands. Question JSON is dynamically imported per branch and never persisted. All illustration is inline SVG. Manila calendar days govern daily rewards.

## File tree
```
src/{core,store,ui,data/questions,styles}
scripts/{validate-questions,generate-questions,simulate-economy,seed}.ts
tests/{core,questions,resilience}.test.ts
e2e/{app,resilience,purchase-safety}.spec.ts
public/{school-seal.webp,sw.js}
PLAN.md AGENTS.md DECISIONS.md README.md
```

## Data model
Versioned AppState: users (password hash/salt, grade, section, avatar, balance, XP, streak, per-day counters, mastery, Leitner review cards, notes, badges), sessions, inventory, purchases and redemption/claim status, audit events, notifications, editable rules, question overlays and revision. A run records eight question IDs, answers, score, misconceptions and reward. CommandContext injects clock, seeded RNG and rules. Question schema follows §4.1, with explicit accessibility text and data for diagrams/tables where needed.

## Build order and gates
Each phase: lint, typecheck, unit tests, phase Playwright smoke, question validation, no browser console errors; then commit. Gates run on the current dataset (coverage completeness required in Phase 3).

### Phase 1 — foundation and vertical slice
- [x] §0 P0: plan, enduring instructions, decisions, scripts and phase commits
- [x] §2.1–2.4 P0: strict TS/Vite, pure commands, clock/RNG, atomic persistence, cross-tab sync, migrations, quarantine, quota handling
- [x] §2.5–2.6 P0: PBKDF2 auth, role guards, limiter, CSP, safe DOM, validated imports, backup/export
- [x] §4 P0: Cells Medium eight-card run → feedback → results → mastery → Review Box
- [x] Phase 1 gate

### Phase 2 — complete product shell and loops
- [x] §1 P0: cozy responsive dashboard, Science Island, subject/deck sheets, grade recommendations
- [x] §1–2 P0: merits/XP/caps/combos, quests, streak, daily fact/challenge/spin, badges, leaderboard
- [x] §1–2 P0: atomic stock purchase, unique redeem code, student redemption, admin claim, notifications, audit and safe undo
- [x] §1–2 P0: admin mission control, user/section analytics, misconception heatmap, editable rules/content, online presence
- [x] §1 P0: notebook, misconception suggestions, challenge links, boss practice, interactive tiny lab
- [x] Phase 2 gate

### Phase 3 — content and science engines
- [x] §3–4.8 P0: all 27 decks, 12 questions × 3 levels each, 15% Philippine contexts, source notes and grade bands
- [x] §4.3 P0: 60+ misconceptions with tagged distractors and repair feedback
- [x] §4.4 P0: all specified seeded calculators, independently checked across 200 seeds each
- [x] §4.6 P0: shared accessible DiagramKit, mixed answer types, hard data/calculation coverage
- [x] §4.7–4.8 P0: schema/readability/duplicates/bias/coverage validator, one-deck-at-a-time validation and skeptical review
- [x] Phase 3 gate

### Phase 4 — resilience, accessibility, delivery
- [x] §1–2 P0: offline shell/data cache, responsive keyboard-friendly UI, reduced motion, accessible contrast
- [x] §2.1 P0: all required scripts work, economy simulator and safe seed command
- [x] §0 P0: functional/a11y/mobile/multi-tab browser tests, production build, docs and final clean gate
- [x] Save tested environment install/start instructions
- [x] Phase 4 gate

No P2 work is planned. Features with absent specifications use documented conservative defaults.

## Risks
Client-only security and rewards are demonstrations; a backend must enforce real inventory, roles and school claims. Large content scope needs automated structural checks plus careful science review. localStorage is quota-limited and not multi-device. Web Locks is preferred; the lease fallback needs explicit concurrency tests. Undo must never overwrite intervening transactions. Missing sections cannot be claimed implemented verbatim.

## Final verification

All application phase gates are green. See docs/VALIDATION.md for the checks, content counts, browser scenarios and limitations. The user published the environment, and the restored instance retained the checkout, Node/npm, Chromium and installed dependencies. No environment configuration was changed during the GitHub/display repair.

## GitHub connection and website publication

- [x] Verify the existing GitHub connection and remote main without overwriting remote work.
- [x] Support the GitHub Pages repository path for scripts, fonts, favicon and offline assets.
- [x] Pass root-path regression checks and a production repository-path browser test.
- [x] Add the tested GitHub Actions build/deployment workflow and publishing documentation.
- [x] Upload the completed project to the user's main branch with a normal fast-forward push.
- [x] Identify the exact publication prerequisite: enable Pages with GitHub Actions in repository settings, then run the workflow again. The original instance's network policy blocked GitHub's API; this was resolved by the user's environment publication.
- [x] Verify the live website after Pages is enabled and deployment succeeds.

The first GitHub Actions run passed its check/build job, including both browser suites, then stopped in configure-pages because no Pages site existed. See [run 42179117736](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42179117736). The GitHub Actions Pages source is now enabled. The corrected [run 42183402991](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42183402991) passed both jobs without annotations, and the live website was verified in Chromium.

## GitHub errors and display repair

- [x] Inspect the failed job, website response and restored environment; preserve the published environment configuration.
- [x] Add a styled, accessible HTML fallback linking to the online lab when app scripts cannot run.
- [x] Replace deprecated Pages action runtimes with verified official releases and use a stable Ubuntu runner.
- [x] Validate the restored environment, normal application, repository path and source HTML fallback.
- [x] Push the fixes without overwriting remote work and inspect the new GitHub run.
- [x] Confirm that the GitHub Actions Pages source is enabled. Site creation through the connected integration returned 403, so the owner-facing setting was required; a later API read confirmed build_type=workflow.
- [x] Verify the corrected workflow and live public website.

The live site returned HTTP 200 and its module URL matched the locally verified Pages build. Desktop/mobile screenshots and the tested WCAG AA checks passed. A full eight-card Cells session updated mastery and opened the Review Box. An offline reload and a previously unvisited Chemistry deck both worked. Zero console errors and zero failed resource responses were observed. The restored development server was also started and verified through the dashboard and a loaded Cells question.

## Welcome hub and logout

- [x] Replace automatic guest login with an explicit welcome hub for first visits and ended sessions.
- [x] Add a visible, accessible Log out control and confirmation interface; preserve saved progress.
- [x] Guard private routes, browser Back, expired/revoked sessions and open profile dialogs after logout.
- [x] Preserve incoming deck/challenge destinations through sign-in, registration and explicit guest entry.
- [x] Test desktop/mobile, account creation, guest entry, logout/cancel/reload, session expiry/revocation, offline behavior and the existing learning/reward flows.
- [x] Push tested fixes, verify GitHub deployment and check the live welcome/logout flow.

All 45 unit/property tests, 23 root browser scenarios and the repository-path browser scenario passed. [GitHub Actions run 42353452310](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42353452310) passed both jobs without annotations. The public build matched the tested module and returned HTTP 200. Live desktop/mobile hub checks, account creation, both logout controls, cancel/confirm, reload/Back protection, saved notebook recovery, guest learning and offline logout/reload passed with zero console errors and zero failed resources. The running development server was also verified through the hub, guest dashboard and a Cells question.

## The Cozy Science Lab — school identity and experience

- [x] Apply the full name consistently to navigation, page titles, loading/error states and documentation.
- [x] Add the supplied school seal to the left of welcome, desktop/mobile application headers and dialog interfaces, with a matching favicon and offline caching.
- [x] Improve discovery with a cross-branch topic search and clear result/empty states.
- [x] Make unfinished learning easy to resume from the dashboard without resetting answers or rewards.
- [x] Improve mobile tap targets, navigation and offline feedback while preserving welcome/logout privacy.
- [x] Pass required code/content/browser/accessibility gates, deploy and verify the live experience.

All 45 unit/property tests, 27 root browser scenarios and the Pages-path scenario passed. [Run 42543853391](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42543853391) passed build and deployment with no annotations. The public site returned HTTP 200 and matched the tested module. The new name, school logo/favicon, 320/390 px and desktop layouts, menu Escape/home behavior, topic search/level gate, unchanged answers/rewards on resume, offline logo/banner and logout privacy passed live checks with zero browser errors and failed resources. The restored development server was verified through the branded hub, guest dashboard and a loaded Cells question.

## Supabase backend connection

- [x] Add guarded public client configuration and the official browser SDK; never bundle a private key.
- [x] Provide a complete SQL setup with Auth-linked profiles, teacher-only access, immutable quiz records, server grading and idempotent submissions.
- [x] Add optional cloud email authentication, durable quiz upload/retry, student records and teacher reports/CSV.
- [x] Preserve the local demo and existing data; clearly distinguish cloud quiz records from local-only practice/rewards.
- [x] Test SQL/RLS in PostgreSQL, cloud flows with controlled API fixtures, existing app/browser gates and production configuration.
- [x] Document the exact owner actions needed to apply the real database setup and confirm project access.
- [x] Publish the cloud-enabled website after owner setup and authorization; verify the successful deployment and public interface. The environment draft remains unapplied.

All 51 unit/property tests, 27 existing browser scenarios, seven cloud scenarios and the Pages-path scenario passed. The final guest-entry change was rechecked against email-confirmation and missing-database scenarios. Real PostgreSQL tests covered all 972 canonical graders and alternatives, Auth profile creation, metadata role spoofing, row level security, account mismatches, immutable quiz records, retries, pagination and setup reruns. Code/content/economy checks and both local/cloud builds passed. Healthy browser flows had no unexpected console or application errors; negative API fixtures intentionally exercised HTTP failures. The development preview was restored and verified through the welcome hub, guest dashboard and a Cells question.

At preparation time, the actual Supabase project had not been verified: its domain addition remained in the unapplied environment draft, and publishable keys cannot create tables or assign teacher access. The owner workflow is in docs/SUPABASE_SETUP.md, including the generated setup.sql and owner-only teacher bootstrap. No private credential was used. Local development still defaults to the demo; production now selects Supabase directly.


Publication was authorized on 10 November 2026. The initial production checks identified an invalid backend-mode repository value, so the workflow now selects Supabase directly and requires only the public project URL and publishable key. Readiness errors produce actionable GitHub check annotations. [Run 42733010959](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42733010959), source commit 7f7b13e2a33cbca7b00f7e5f98ce5b5de04537ca, passed both jobs with zero annotations. Its real Supabase readiness check verified schema version 1 and all 972 questions; code/content/economy, PostgreSQL permissions/grading, 51 unit tests and all 35 browser scenarios passed before upload.

The public website returned HTTP 200 with the configured Supabase origin in its CSP and entry module index-C6SAQG2Y.js. A live browser verified the cloud Email field, absence of demo admin credentials, 320 px layout, guest Cells lesson and logout, with zero application errors and zero failed site assets. The workspace still blocks direct Supabase requests until its saved domain rule is applied; the real backend was verified by the deployment check, and production sign-in/teacher access with personal credentials was not exercised. No password, private key or real signup email was used in testing. A GitHub log-host domain was also added to the environment draft; applying it remains an environment-owner review action and is separate from the completed website publication.

## Science arcade, teacher studio and experience refresh

- [x] Implement a complete nine-question target game: four science categories, three levels, timer, aiming/shooting, one-second reload, score/combo, round coins, power-ups, sounds, effects and saved rankings.
- [x] Add private profile photo upload/removal with safe image normalization and ownership rules.
- [x] Build a separate teacher studio for analytics, student profiles/credits, inventory/prices, collection/cancellation, learning content/settings and audited edits.
- [x] Add an idempotent database upgrade with server-owned game sessions, credits, stock reservations, photo storage and teacher permissions; preserve existing accounts/quiz records.
- [x] Refresh shared UI and authentication, respect reduced motion, and remove provider/implementation terminology from website flows.
- [x] Handle email delivery limits with persistent cooldowns, useful recovery and a concrete owner SMTP guide.
- [x] Validate core rules, PostgreSQL/RLS/concurrency, new and existing browser flows, mobile/accessibility and the Pages path.
- [x] Upload tested changes to GitHub, verify the real platform-2 readiness gate and publish when the owner's database upgrade is installed.

Application commit ec3c49448286af6d71147604e6f53e6bc839f61f was pushed to main. [Run 42757833757](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42757833757) passed the actual platform-2 readiness gate, all code/database/browser checks and Pages publication. Both jobs had zero annotations; the repository's Supabase Preview check also succeeded. The public module index-Bq0dZZ97.js matched the verified production build. Live account layout, a complete guest arcade score/ranking, phone game, decoded school seal, logout/reload and welcome accessibility passed with no application errors or failed assets. Direct account requests remain blocked by the workspace's unapplied network draft, so personal sign-in and real email delivery were not exercised. SMTP settings/quotas remain project-owner configuration; the site handles limits without repeated email requests. The updated development preview is running on port 5173 and passed a fresh-browser readiness check.

## Colorful experience, navigation and classroom record care

- [x] Refresh the complete shared design, add three persistent accessible color themes, and redesign the profile with clear sections and useful progress.
- [x] Add consistent destination-labeled Back links and breadcrumbs, and make dialog return/close controls clear on phones.
- [x] Add clean, filterable quiz/arcade records with summaries, date ranges, sorting, feedback and exports.
- [x] Expand Teacher Studio with arcade analytics, audited bulk archive/restore, record health and server-checked teaching-role controls.
- [x] Supply and test an idempotent platform-3 upgrade preserving existing records, credits, stock and teacher edits.
- [x] Pass code/content/database/browser/mobile/accessibility checks, push to GitHub and verify the configured deployment.
- [x] Owner activation: run studio-upgrade.sql on the live project and refresh to enable advanced record/role controls. Run 42919438297 subsequently verified schema 1, platform 3 and all 972 questions.

- [x] Prioritize fast email login, nonblocking welcome, clearer error/loading states, password recovery and a verified reset form.


Application commit dbdfcebed3e2229dae50088a3b349b8300a716ce and capability-report commit a098f02cac1fc9adef342029b9d0a249f75b2251 are on main. Runs 42773209629 and 42773721321 passed both jobs. The final readiness notice explicitly verified schema 1, platform 2 and 972 questions. Login/design remain compatible; archive/record-health/delegation activate after owner-run studio-upgrade.sql. The Supabase Preview check succeeded. The public module index-W8JEQqVe.js matched the verified configured build; live login/recovery UI, phone bounds, profile theme/bio persistence, sticky return controls, Back navigation, guest arcade scoring, logout/reload and welcome accessibility passed. No real email was requested or personal account credentials used. The workspace's direct project host is still blocked by the unapplied environment draft.

## Email delivery failure and recovery

- [x] Explain confirmation/reset delivery failures without exposing mail-server errors or claiming an email was sent.
- [x] Add useful confirmation recovery, preserved signup details, visible request countdowns and atomic cross-tab email cooldowns.
- [x] Document the observed incorrect Gmail SMTP host and the correct private dashboard configuration.
- [x] Pass code/content/browser/accessibility gates, push and verify the website deployment.
- [ ] Owner configuration: replace the SMTP Host settings-page URL with smtp.gmail.com and verify the private Google App password.

Historical owner-only configuration note: the user subsequently reported receiving eight-digit email and explicitly choosing OTP length 8. This chat did not access or change the private SMTP host/password, so that older checkbox is not marked as a performed action. Use the current docs/EMAIL_CODE_SETUP.md sender diagnostics if delivery fails; the latest application accepts the complete eight-digit code and requires server-confirmed inbox verification.

Code lint/type checks, 60 unit/property tests, all 972 reviewed questions, deterministic economy checks and generated SQL consistency passed. Browser verification passed all 31 standard, 29 cloud and one repository-path scenarios, including failed signup/reset email, preserved non-password signup details, failure/accepted resend states, persistent countdowns, explicit guest practice, confirmed-account login during a cooldown and one shared request across simultaneous tabs. Mobile mail recovery passed WCAG AA checks and fit 390 px. Automated tests sent no email. No SQL or saved records were changed for this repair. A separate existing deployment notice (run 42919438297) confirmed the owner's live platform-3 upgrade.

Application commit 07f68329e791ca27b78f7addca6b4595dba6d192 is on main. [Run 42923224980](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42923224980) passed build and Pages publication, including PostgreSQL permissions/grading and all browser checks. Its notice again verified schema 1, platform 3 and all 972 questions. The public HTML loaded index-DfT1cxxH.js; both that entry and shell-D15NvNA1.js matched the verified configured production build byte for byte. Private SMTP configuration and real email delivery were not exercised: the owner must correct the invalid Host shown in their screenshot and verify their Google App password in the private dashboard.

The requested project-scoped Supabase MCP entry was added to the installed Codex CLI. OAuth metadata discovery could not connect under the current runtime network policy; MCP/project domains remain only in the saved, unapplied environment draft. No authenticated Supabase MCP tools are available in this chat. No environment was published and no private key or SMTP password was used.

## Reliable account entry and a learning-first lab

- [x] Reproduce and repair successful sign-in that remains on the welcome hub, including old cached identities, saved destinations and teacher entry.
- [x] Remove only the Science Arcade/shooting area from active student and teacher interfaces and handle old links cleanly. Keep and improve Daily spin; retain the other learning/classroom features and the local practice leaderboard.
- [x] Make the learning dashboard more personal and interactive with a real progress trail, science discovery controls and a distinctive responsive design.
- [x] Preserve existing accounts, notebook pages, quiz evidence, balances and historical records; document the simpler owner steps.
- [x] Pass the required code/content/browser/accessibility gates, upload to GitHub and verify the public deployment.

Reproduced the reported welcome-hub symptom with a recreated account whose email matched an old cached identity: sign-in showed a success toast while no valid local session could open. The repair keeps the previous identity's notes separate, restores a previously duplicated cache without resetting it, validates session envelopes, and only reports success for an active verified account. A second regression exposed competing post-login redirects; capturing the requested destination before sign-in preserves the correct notebook/learning page. Student entry, teacher entry and notebook retention now pass dedicated tests.

The shooting arcade's pages, audio, client commands, rankings/history controls, teacher settings and unused styles were removed. Legacy links redirect to learning/class reports. The daily wheel and local practice leaderboard remain; the wheel has themed sectors, a consistent daily landing, saved reward feedback and topic/notebook actions. Rewards and one-spin-per-day limits are unchanged, including two-tab protection. The learning trail uses actual practice data and curated science facts. No SQL, server records, wallets or stock were changed.

Lint, type checks, 60 unit/property tests, all 972 reviewed questions, SQL consistency and economy checks passed. All 32 standard browser scenarios passed. Cloud checks passed 31 of 32 on the final full local run; the remaining records-reload check exceeded its five-second expectation during a slow startup, then passed unchanged on a focused rerun. The repository-path scenario passed, completing 65 unique browser scenarios. The tested dashboard themes and narrow wheel passed WCAG AA checks with no unexpected browser errors. Desktop and 320-pixel screenshots were inspected. GitHub's full checks and public asset verification remain the final publication gate.

Application commit 111e1cf3fdc11fa716ec7643c5820d88fb67985f is published. [Run 42937525420](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42937525420) passed its complete code, database, browser and Pages gates, including the previously slow local reload scenario. It verified schema 1, platform 3 and 972 questions. Public index-Dp_gF6nr.js and shell-CnQaU5zf.js matched the configured production build byte for byte. The bundle includes the retained daily wheel and learning trail and no shooting-start client. Only the arcade/shooting interface was retired; the daily wheel and other learning/classroom features remain. The owner needs only an online hard refresh and normal website sign-in. No SQL, new keys, SMTP change or clearing of browser site data is required for this update. No real credentials or email deliveries were used in automated verification, and no environment was published.

## Clear guidance, science references and classroom suggestions

- [x] Make page returns and dialog save/return actions prominent on desktop and phones.
- [x] Add a skippable personal guide after account entry, with student/teacher steps and an always-available replay.
- [x] Link all 27 decks and answered cards to relevant educational references, distinguishing original questions and constructed practice data from quoted sources.
- [x] Implement a private, durable suggestion box with student history and a teacher inbox/status/reply workflow, including an idempotent existing-project SQL upgrade.
- [x] Fix teacher shop edits: include the category required by the server; verify stock, availability, saved state and student-shelf behavior.
- [x] Complete database, code/content, browser and accessibility gates; publish and verify the actual deployed capabilities.

Local checks passed lint/type validation, 62 unit/property tests, 972 reviewed cards, SQL generation consistency, economy checks and all 70 browser scenarios (32 standard, 37 cloud, one repository-path). The teacher regression explicitly verifies category submission, hiding with zero stock, checked-state persistence after reload, re-listing with three items and the student's reserve control. Guide completion/replay, 27-deck reference coverage, safe citation links, private student/teacher messages, saved drafts while the live inbox is unavailable and reply visibility passed. PostgreSQL tests enforce actual student ownership/actor binding, teacher authority, daily limits, idempotency, optimistic versions, audit history and upgrade preservation. No personal email or private account credential was used. The new shared inbox requires the additive suggestions-upgrade.sql on the live project; compatibility checks report its installation separately from platform 3.

Application commit 857acff0e42d0dbe3982219eb1cd1af852bc47e0 is published. [Run 42961444956](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/42961444956) passed every build/database/browser check and Pages publication. Its actual backend notices verified schema 1, platform 3, 972 questions and **suggestion inbox version 1 installed**. The previously described owner activation step is therefore complete on this project; no additional SQL or keys are needed. Public index-BISM_jRp.js and shell-Dk_8NA3j.js matched the configured production build byte for byte. Live 320-pixel checks passed reading-room/source dialog content, accessible source controls, prominent returns, guest draft access and the signed-in-only send guard; source and suggestion screenshots were inspected. The workspace proxy still blocks the direct backend-status request; that expected restriction was recorded separately from application errors and failed website assets. Real backend readiness was verified by GitHub's live check, while ownership and teacher reply behavior were exercised in PostgreSQL and controlled browser tests. No real signup email or personal login was used, and no cloud environment was published.

## Release review of the existing study flow

- [x] Walk signed-out Cells through an incorrect answer, feedback, score and one-card retry. Verify that the preview leaves the profile and rewards untouched.
- [x] Walk a test student through a saved round, reload, resume, completion and scheduled review. Check keyboard return to the original Science Island branch.
- [x] Check phone and desktop layouts, both display modes, enlarged text, reduced motion and accessible navigation. Preserve the existing artwork and palettes.
- [x] Confirm that a delayed calendar response cannot restore the ready marker after a successful claim. Check the next classroom day and account changes.
- [x] Build for the repository path, run the code and science checks, and exercise the Pages bundle offline.
- [x] Confirm that the first saved student Cells practice stamps the result and adds one garden leaf on this device. Test failed uploads, reload, review, and two tabs independently from daily flowers.
- [x] Verify the opt-in fictional Messages build with two accepted friends, an unrelated user, SQLite history, unread counts, a resized phone viewport, a Cells postcard, return to thread, reconnect, duplicate sends, mute, local reporting and blocking.
- [x] Check both themes at all four widths for each palette, enlarged text and calm motion. Exercise a service worker upgrade and offline resume from the published path layout.
- [ ] Leave real student Messages disabled pending school identity and permission enforcement, report handling and retention approval. A local preview cannot validate production access.
- [ ] Verify the configured cloud backend, real account delivery and physical phone keyboards with authorized test accounts and devices.
- [ ] Candidate CI and publication approval remain outstanding. No merge or deployment in this pass.

### Unpublished Living Field Guide candidate

- [x] Run lint, strict typecheck, 139 unit/property checks, science and offline reading validation, merit simulation, generated SQL consistency and isolated PostgreSQL tests. Verify geometry across 960 combinations and recheck quiz position in 12 first-visit sessions.
- [x] Pass 122 local and 118 simulated Supabase Chromium tests, then verify the repository-path build with the Pages test against its extracted ZIP. Verify the separate fictional server across a real process restart.
- [ ] Live backend check exited 1 because cloud configuration is unavailable to the local runner. All 14 curated links passed address validation, but public reachability was unverified. No exact-candidate CI run or production email delivery is claimed.

### Private Messages · Supabase test build

- [x] Add a separate, opt-in tester installation and instructions. Leave the ordinary setup, classroom data, Pages and the local fictional rehearsal intact.
- [x] Exercise Science friends invitations and acceptance, text, the Cells postcard round trip, reload, lost response, offline retry, unread counts, earlier history, mute, report and blocking in two Chromium sessions against isolated PostgreSQL. Verify access denial for third parties, blocked users and impersonation.
- [x] Check lint, types, 139 unit tests, 972 reviewed questions, generated SQL, reading library, reference format, merit simulation and PostgreSQL. Pass 13 focused local tests, 18 simulated cloud tests, one Pages path test and one two-browser messaging test. Recheck the separate SQLite preview.
- [ ] Connect the private launcher to an authorized isolated hosted project. The required cloud check exits 1 without configuration. Verify hosted Auth and PostgREST, physical keyboards and the test accounts there. Confirm report reviewers, retention and explicit student rollout approval before enabling any real messaging.

### Test inbox setup and recovery

- [x] Check a single installation against three confirmed fictional profiles. Reject unconfirmed and extra users, roll back an ineligible profile, and preserve an existing message on rerun.
- [x] Give a new student a direct path from Messages to Science friends. Distinguish setup, enrollment, search and connection issues. Verify keyboard, focus, enlarged text, retry and invitation acceptance.
- [x] Check the portable preview with simulated Auth, the Supabase client, a local HTTP bridge and isolated PostgreSQL. Compare all 123 served assets with the build, including the configured project and cache version. Confirm the printed SQL is identical and reject classroom and private credentials.
- [x] Run lint, strict types, 139 unit checks, generated SQL, question and reading library validation, source address checks, the Pages path test, 18 simulated cloud checks, 2 focused Messages tests and the separate SQLite rehearsal.
- [ ] The user confirmed platform 3, community 2 and 972 questions. The hosted test inbox, actual account login and physical phone keyboard still require verification. Real student access and publication remain disabled.

### Main application and private inbox

- [x] Group Science friends under Together and simplify friend search, counts, filters and actions on small screens. Keep the classroom and existing game behavior separate from the tester inbox.
- [x] Open the ordinary connected app with both rehearsal flags off. Restrict private links to the three fictional accounts on a separate project and recheck the latest permitted contacts when opening from a friend card. Keep the enrollment, participant, sharing and block rules on the server.
- [x] Update JERRY’s directions and verify the Cells postcard, keyboard, retry, unread count, older messages, a stale friend card, immediate reload after closing a postcard, and Back after a reload during an activity. Verify both launcher and regular Supabase builds against isolated PostgreSQL with simulated Auth. Keep the existing SQLite rehearsal working.
- [ ] No production rollout. School approval of reporting, retention and access is outstanding. Hosted login, actual phone keyboards and same-commit CI remain outside this local verification.
- [x] Local checks passed for lint, strict types, 141 unit checks, 972 reviewed questions, offline reading and the production build. Browser runs passed for 14 local cases, 21 simulated classroom cases, one Pages/offline case and the same two Messages checks in each of three builds. The SQLite rehearsal also passed.

### Approved website release

- [x] Keep the answer positions stable in the short Cells preview. Check feedback, score, retry and focus on 320, 390, 768 and 1440 px screens with Meadow, Aurora and Sunset, light and dark modes, normal and enlarged text. Recheck fast keyboard input with motion on and reduced motion.
- [x] Make JERRY distinguish the available partner session from the private test inbox. Check the classroom bundle omits the test-only assets and the isolated project still permits the authorized two-browser postcard exercise.
- [x] Check the local build, types, lint, unit tests, science content, reading library, PostgreSQL grading and permissions, focused browser flows and Pages offline path. The existing Pages workflow checks the connected build and public file hashes.
- [ ] Keep the school inbox disabled pending a named reviewer, report procedure and approved retention and deletion rules. Test credentials and private launcher settings remain outside the public build.

### Study flow and offline maintenance

- [x] Preserve committed quiz explanations across a refresh. Check incomplete matching, per-round hints, saved responses, Next, retry, reward replay, cross-tab garden state and recovery after refocusing a notebook search.
- [x] Improve phone sign-in and quiz spacing, keyboard focus, the enlarged welcome notice and private rehearsal controls. Verify that guest labels and checked-answer status describe what is actually stored.
- [x] Defer screens outside the initial route. Separate release installation from runtime navigation, verify offline handbooks and exercise an interrupted update with a fictional recovery URL.
- [x] Check private threads with fictional accounts, service failures, denied access and a disposable database. Preserve the production exclusion from D-169.
- [x] Confirm hosted Supabase readiness and an isolated Realtime broadcast. The public build still excludes classroom messaging.
- [ ] Confirm real verification email delivery separately and recheck the DepEd reference when available. PHIVOLCS responded successfully from GitHub.
- [x] Local verification passed for lint, strict types, 141 unit tests, science, reading, SQL generation and disposable PostgreSQL. Browser coverage included 124 local and 119 simulated cloud cases. After the last welcome spacing fix, 31 local and 29 simulated cloud cases plus both Pages checks passed. These counts overlap. The upgrade and rollback rehearsals each preserved the saved guest note and offline Cells practice.
- [x] Reproduce logout followed by reload with a pending browser write. Revoke tab access immediately and check both the interrupted and completed paths. All 11 welcome and field guide scenarios passed twice after the fix.
- [x] Check the guest account notice offline and on reconnect. Replay a failed handbook download with the previous and new production builds, then verify saved notes and Cells offline. Wait for the refreshed blocked list before adding a fictional invitation in the cloud test.

### Together · Private Messages

- [x] Integrate verified student Messages, accepted Science friends, JERRY and the pre-install directory without changing partner games or exposing test endpoints.
- [x] Verify account, participant, friendship, report, block and 30/90-day cleanup rules with fictional accounts on disposable PostgreSQL.
- [x] Check phone and desktop layouts, keyboard, accessibility, sign-out and activation after a capability refresh.
- [x] Verify the production bundle and local release checks. Lint, typecheck, 142 unit tests, science, economy, reading, SQL generation and backend tests passed. Playwright passed 13 learning, 13 cloud fixture, 2 Pages, 5 classroom Messages and 4 rehearsal scenarios. The school bundle uses the classroom RPC and all 115 precache paths resolve.
- [ ] Confirm the school migration, scheduled cleanup and a hosted two-friend exchange with approved accounts.

### Together · Message profiles and shared activities

- [x] Confirm version 1 on the school service, retire partner rooms and keep private conversations separate from individual practice.
- [x] Show shared profiles and explain per-message expiry. Use the full viewport and distinguish photo and postcard controls.
- [x] Verify private photos, four activities, replies, reactions, owner-only unsend, language filtering and report preservation with fictional students.
- [x] Verify local release gates and the Pages build. Lint, typecheck, 143 unit tests, 972 reviewed questions, backend grading, retention, 6 classroom Messages scenarios and 2 Pages tests passed.
- [ ] Confirm owner installation of the v2 upgrade and hosted exchange with authorized friends.

### Unpublished release review after b7b93df

- [x] Inventory student, guest, teacher and local administrator surfaces. Keep the baseline and student storage keys intact.
- [x] Reproduce and repair stale quotes and the misleading notebook check. Verify retry and a blocked pair with isolated fixtures.
- [x] Rehearse upgrade with real local pg_cron and fictional rows. Preserve reports and check 30/90-day expiry.
- [x] Measure the cold phone start, check 200% zoom and retest the phone header, Study Room and My Lab.
- [x] Complete local gates and record the review in docs/RELEASE-REVIEW.md. 143 unit tests and 260 Playwright checks passed. Hosted rollout remains blocked.
- [ ] Separately authorize and verify hosted email, classroom migration and school exchange before publication. Keep moderation holds in place.

### Two-stage release after 53c6fb2

- [x] Check public project metadata without reading student records. Rehearse direct classroom v1 to v3 on isolated PostgreSQL with active pg_cron.
- [x] Protect both ends of each thread. Test per-member nicknames, themes, four reactions, expired originals, denied sends and removing a pilot account.
- [x] Defer account navigation on Welcome and stabilize phone login. Compare the same throttled quiz path.
- [ ] Confirm the hosted v3 result, scheduled cleanup and both owner test emails. Keep main unchanged until the general deployment gates pass.
- [ ] Separately verify an authorized hosted pilot before admitting anyone. Chat uploads and free text remain off.

### Delivery version 4
- [x] Reconfirm 01f04a6 on Pages and hosted v3. Owner confirmed email flows, retention and pause.
- [x] Add separate launch settings, RLS-protected hints, fail-closed screening and owner-only chat backgrounds. Exercise approval, rejection, outage, retry and access changes in isolated fixtures.
- [x] Prepare the owner checklist and reversible pause procedure.
- [ ] Verify the hosted fictional pilot, provider policy, live moderation, Realtime and scheduled cleanup before any school activation.
- [x] Rehearse owner steps and scheduled expiry with isolated pg_cron. Inspect logical replication output for content. Verify the browser socket hint and polling after disconnection.
- [x] Upgrade affected development tools and compare the local build to the previous candidate. Keep the notebook on structured data and track the upstream low-severity Quill HTML-export advisory.

### Study flow and island refinement
- [x] Confirm the deployed v4 baseline and owner-reported paused configuration. Record cold phone timing and student routes before edits.
- [x] Replace topic percentages with counts and repeat recall from individual rounds, preserve an unfinished round on deck entry, and prioritize due cards.
- [x] Link the five illustrated landmarks to the existing keyboard-accessible branch controls. Preserve island return and sidebar position.
- [x] Stabilize the quiz toolbar, split account settings after entry, and make the three Cells preview cards available on first tap.
- [x] Check 8220351 locally before the follow-up release. Hosted pilot and school screening approval are independent.

### Classroom release after 8220351
- [x] Reproduce an unrelated save deleting an unfinished page. Isolate recovery copies, including those from the previous release, and retest across reloads.
- [x] Reproduce focus moving off the active postcard. Verify append, reaction, phone resize, interrupted delivery and blocking against fictional accounts.
- [x] Align the shared navigation, consolidate guest storage guidance and defer the discovery term banks until a learner enters.
- [x] Rehearse retention and logical change signals in isolated PostgreSQL. Preserve the owner-confirmed two-person pilot. Gate general publication on the complete candidate checks.
- [x] Put the correct explanation immediately after its answer and label the comparison with a missed choice.
- [x] Reproduce a reload during Keep with a held browser lock. Verify a single completed page, recovery from a stale edit and the option to save a separate copy.

### Database and Quick Chat
- [x] Measure existing records, rankings, directory, friend and Messages reads on disposable PostgreSQL. Check actual role filters, saving, retention and request IDs.
- [x] Improve measured reads and bound profile work without changing existing migrations or student visibility.
- [x] Use the existing thread for a server-selected set of study phrases, without processing custom drafts or pictures. Keep rollout separate from migration.
- [x] Verify clean installation, repeated upgrades, concurrent requests, rollbacks and the two-friend browser flow. Document one owner path and the schema.

### Castella’s guest review · journal and practice
- [x] Reproduce feedback motion at the original desktop and tablet sizes and anchor the answers. Add targeted coaching and guest study after the score.
- [x] Give the reading view a persistent index, topic practice, section focus and an in-tab place for each reader. Pair every daily word with a plain example and the existing definition.
- [x] Show due review with the active round, link notebook topics to the journal, and prevent simultaneous review saves from creating two copies.
- [x] Hold a second tab’s write lock immediately after sign-in. Separate quiz upload recovery from navigation and tie the delayed work to its original account.
