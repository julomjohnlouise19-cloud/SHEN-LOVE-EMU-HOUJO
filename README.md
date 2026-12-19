# The Cozy Science Lab

Read the [student and teacher quick start](docs/QUICK_START.md) for the final website instructions.

**Discovery Activities** has a Snoopy adventure map with Connection Cove, Wordwood Grove, Memory Meadow and Starlight Lookout. The Science Island entry previews the four places. Destinations keep the selected branch, show actual saved-round/planet progress and open the existing games; a passport dock leads to activity badges. Phone layouts use a vertical trail, with keyboard links, coordinated light/Dark colors and reduced motion. See the [map guide](docs/DISCOVERY_MAP.md).

A local-first science learning game for Philippine Grade 7–10 students. Vite + strict TypeScript, no UI framework. The optional Supabase backend uses the official browser SDK. Learning illustrations are inline SVG; the supplied Cozy wordmark and matching circular logo are shared across the website as small transparent images. Google Fonts are self-hosted with OFL licenses.

## Review a private release candidate

Use Node 24 and `npm ci`. For an ordinary build, leave `VITE_MESSAGES_PREVIEW` and `VITE_MESSAGES_STAGING` unset. The first saved full Cells practice for a signed-in student adds one garden leaf per account on this browser. An offline cloud submission waits for a server receipt. Preview quizzes and review sessions do not award leaves. The keepsake is independent of XP, the daily flowers and the completion records.

**Together → Messages** gives verified students a private conversation with each accepted Science friend. See [classroom installation and owner report review](docs/MESSAGES.md). The existing school project needs only the small, versioned Messages migration. Until it is installed, the directory shows real friends and explains why delivery is unavailable. Partner games and the teacher suggestion box stay separate.

**Supabase Messages test** — Follow the [private test project guide](docs/MESSAGES_STAGING.md) with a separate project and three fictional accounts. Run `npm run preview:messages` for a local, unpublished browser preview. For a single file, run `npm run pack:messages`, then `node dist-rehearsal/Cozy-Messages.mjs`. Append `--sql` to the Node command to print the optional installer for a separate, initialized Supabase test project with the three confirmed fictional accounts. Run `npm run e2e:messages` to verify the database rules and the two-browser flow in an isolated PostgreSQL container. This test uses simulated Auth and an HTTP bridge. The ordinary Supabase app can show Together → Messages for the three fictional accounts on the separate test project. Use `CSL_SITE=true npm run e2e:messages` to exercise that build with both preview flags off. This rehearsal never grants school access. Guests and teachers have no student inbox.

**Fictional Messages rehearsal only** — Build into a separate directory. The ordinary Pages build excludes this inbox. Never upload the rehearsal folder to Pages or use real student information.

```sh
VITE_BACKEND_MODE=local VITE_MESSAGES_PREVIEW=true VITE_BASE_PATH=/SHEN-LOVE-EMU-HOUJO/ npm run build -- --outDir dist-rehearsal
node scripts/verify-messages.mjs dist-rehearsal
node scripts/messages-preview.mjs dist-rehearsal
```

The verification command expects Chromium at `/usr/bin/chromium` or `CHROMIUM_PATH` and uses a temporary in-memory database. The interactive server listens on loopback. Open Mika and Lea in separate browser profiles and select **Explore as guest**. Open Noel in a third profile for an unrelated account. Return through **Messages · Preview**. The practice account and the fictional contact are separate. The server keeps history and reports in `messages.sqlite.local` outside the app bundle. Ctrl+C stops the server. Restart from the same folder and use the new links to see the same inbox. No moderator is contacted. Real messaging requires a school service enforcing friend, participant and block rules plus approved report handling and retention.

To roll back, preserve site data, sync any pending outbox when possible and export a backup. Restore the previous app at the same origin and base path, let the service worker update and check offline resume before reopening use. No database rollback or clearing browser storage is required.

## Open the website on GitHub Pages

**Focus & practise** opens a lower-right Pomodoro timer throughout Study Room, topic notes, handbook chapters, videos, models and the periodic table. Choose 5/15/25/50 minutes, then start; the clock folds into a small pause/resume chip while you study. Expand it for details or **Finish studying** early, take an optional five-minute break (ten with 50-minute study), then open a related eight-card quiz. One temporary session follows resource navigation and nested panels without moving their content or restarting elapsed time. End it with X; reloading, leaving the account or starting its quiz ends it too. It follows Meadow/Aurora/Sunset and light/Dark mode. Timer use awards no progress or credits and needs no service, key or database setup.

Play at **https://julomjohnlouise19-cloud.github.io/SHEN-LOVE-EMU-HOUJO/**. GitHub Pages serves the built website. Open **Profile → Appearance → Dark mode** for an optional dark display across the whole website. The header’s **Daily rewards** gift button opens the seven-week class-credit calendar in a popup with week-by-week browsing. **Science Island → Discovery Activities** contains matching, Word Hunt, flashcards, Planet Explorer and earned discovery badges. The bell reminds you about an unspun daily wheel. Selected-choice explanations, Cells evidence practice, readable supporting text and the guest Records sign-in action remain available.

**My lab** is a compact welcome with one useful next/resume action, three small progress details, **Vocabulary of the day** and **Your little week**. The small seven-day calendar lets students tap or use arrow keys to inspect actual dated answers, browse earlier weeks, return to today or open full learning history from its calendar icon. A quiet My growth link leads to badges. Vocabulary keeps its meaning, notes, sources and practice action; the word follows the classroom day. Full functions stay in their dedicated areas. The full history keeps twelve cached Snoopy scenes, monthly browsing, practice-day jumps, eight-answer goals and updates from other tabs. Browsing awards no learning or credits.

**Study Room** brings together 27 topic guides, **the original 23 science videos from the supplied PDF**, the periodic table, models and five PDF handbooks. Science Wonders is removed; its old bookmarks open study notes. **Illustrations → Try the tiny lab** retains the physics experiment. Videos have category counts, keyword search, six-card pages, exact-video posters, related notes and supporting sources. Only a selected player loads; original YouTube links remain available. The [video guide](docs/SCIENCE_VIDEOS.md) lists all 23 supplied links and related notes. Opening panels keeps the selected palette and uses the same surface colors with a neutral backdrop.

Video covers now use the exact linked video's lightweight YouTube thumbnail, with lazy loading and themed missing/offline states. My growth recommends an unearned badge from real progress, lets students choose a goal and open its practice, and keeps the title trail expandable. **Arrange my badge shelf** opens Profile → Appearance, where up to three earned science buddies can be pinned and saved to the owner's profile. Pins follow the existing account/device practice-badge scope and preserve photos/banners. Seven distinct optional sound cues have a saved volume and individual previews; mute stops playback. Reset-password actions are clearly separated and preserve the verified recovery/cooldown flow. These frontend changes need no new SQL or YouTube API key. The user now chooses the familiar built-in sound family, refined for clarity, with brief correct-answer confetti. See [sound design notes](docs/REQUESTED_SOUNDS.md).

Cached website artwork and application files now recover from temporary loading failures, including missing deployment files when a valid cached copy exists. This keeps bundled logos, badges and interface icons available without clearing saved learning or profile settings. YouTube covers and playback still require internet access.

The new **Cozy buddies** collection adds eleven supplied animals with distinct tasks, bringing the learning collection to 43 badges. **Your next little win** offers at most four suggested milestones/buddies; a badge's details can make it the active goal without a long deck list. See the [Cozy crew guide](docs/COZY_BADGES.md) for every name, task and profile-display instruction. The shared transparent artwork is 291,898 bytes and works offline after caching. Earned popups use readable themed text, compact artwork and large actions below the page header.

The existing daily class-credit wheel and reward calendar, current-credit leaderboard, friends, banner sharing, onboarding and teacher tools remain. No new database step or YouTube API key is needed for this update. Cached notes and catalogs work offline; YouTube playback and publisher pages need internet. See PLAN.md for release checks and the [quick start](docs/QUICK_START.md) for student instructions. Reload once after publication and keep browser site data.

Published source **5be5567acf086caba3c5a23919309fe0d6e72523** passed [run 45217669863](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/runs/45217669863): 130 unit/property checks, 217 unique browser scenarios, six additional early video/focus checks and the existing science/database/offline gates. The original 23 supplied video links, actual 7/4/7/3/2 category totals, five-category caption and source notes are restored. All 74 checked public code/style/offline assets match the immutable build (entry index-CUb7CveU.js), and all 31 bundled public pictures match valid source files. Public phone/desktop checks pass visible icons, 21 real guest answers, saved badges and picture/script recovery through a real reload during simulated HTTP failures, with zero unexpected UI errors or failed site assets. External video/thumbnail behavior uses explicit fixtures; live YouTube responses remain unverified here. No real email, personal password, production wallet or migration was changed. This update needs no SQL or YouTube API key. See PLAN.md for verification and [the quick start](docs/QUICK_START.md) for final student instructions.

**My growth** is your interactive learning garden, focused on titles, badges and your next goal. The full learning calendar is removed from this page; dated history stays behind the calendar icon in My lab. Existing practice XP grows through Curious Seedling (Level 1), Lab Assistant (5), Junior Scientist (10) and Professor (20), with levels continuing afterward. Eleven Cozy buddies, five milestone badges and 27 topic badges use the supplied animal artwork in themed frames. Tap for criteria/progress and study actions, choose a focused goal, filter collections or give Tabby a high five. Real answers earn progress; clicks on decorations do not. The dashboard, profile, quests and quiz results connect to the garden. Historical progress/badges are retained. Learning XP/badges remain account-scoped on this device, separate from trusted class credits.

Dark mode now also themes source-controlled science drawing canvases, shapes and labels, illustration frames, difficulty selection, progress tracks and secondary modal buttons. The selected Meadow/Aurora/Sunset story stays coordinated across student and teacher screens. Phone deck choices stack with larger readable labels. These changes need no new database step.

For phones and unreliable connections, the shared transparent badge sheet is compressed to 254,488 bytes (80% smaller), and is cached with questions/code/fonts for offline use after installation. Sound is optional and shares the existing activity preference; Profile → Appearance and the quiz mute button control soft synthesized tones without audio downloads. Animation style offers Follow my device or Keep it calm; OS reduced-motion settings always apply. Actual level-ups receive brief decorative confetti when motion is enabled. Android emulation with a slow connection, touch controls and a 4× CPU slowdown is covered by the browser checks; a physical budget Android handset is unavailable in this workspace.

One-time repository setup (already enabled for this repository):

1. Open [Settings → Pages](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/settings/pages).
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open [Deploy The Cozy Science Lab](https://github.com/julomjohnlouise19-cloud/SHEN-LOVE-EMU-HOUJO/actions/workflows/pages.yml). If an earlier run failed before Pages was enabled, choose **Run workflow** on `main`.
4. Wait for both the build and publish jobs to finish successfully, then open the website address above. Future pushes to `main` automatically test and publish updates.

Open the HTTPS website to play. Double-clicking a downloaded `index.html` uses `file://`, where the app's module, styles and question banks cannot load as a complete Vite application. The HTML includes a styled startup panel with a direct online-lab link, so missing scripts or disabled JavaScript do not leave an empty page. To run on your computer, download or clone the whole project and follow **Start** below.

Creating the Pages site is an account-owner setup step. The connected integration can push code but returned **403 “Resource not accessible by integration”** when asked to create the Pages site. In that case, use the settings link above; publishing the cloud development environment alone does not enable website hosting.

The workflow tests both the normal URL and the repository path before publishing. `VITE_BASE_PATH=/SHEN-LOVE-EMU-HOUJO/ npm run build` builds the Pages version, including matching offline cache paths. A different repository name needs its corresponding path. GitHub hosting alone does not synchronize accounts or progress. Optional Supabase cloud mode is described below.

The mobile menu, readable account forms, compact dialogs, guide, science references, prominent returns, teacher shop controls and private suggestion inbox remain available. The current classroom has schema 1, platform 3, community 2, enhanced teacher profile details and the suggestion inbox installed. Daily spin, quizzes, profiles, photos, notebooks, wallets, stock and teacher tools remain; the shooting arcade stays retired. Reload the website on your phone, or use **Ctrl+Shift+R** on a computer, then sign in normally. Email sender configuration and quotas remain owner settings; real email delivery and personal credentials were not used in automated checks.

## Discovery Activities and daily rewards

Open **Science Island → Discovery Activities** for **Match Lab**, **Word Hunt**, **Flashcards**, **Planet Explorer** and the **Discovery passport**. All five science branches have matching, word and card practice. Matching supports dragging, tapping or keyboard buttons; Word Hunt supports pointer paths, two-endpoint taps and arrow keys. Hints explain terms, flashcards return unfinished ideas to the stack, and planet stamps require correct knowledge checks. Seven badges reflect completed activities. Optional synthesized sounds start off, and reduced motion is respected. Vocabulary links to the existing deck sources; planet facts use NASA references.

Discovery progress, badges and sound preferences are account-scoped **on this device**, available offline after their first visit. They do not award shared class credits or alter classroom rankings. Existing quiz records and IDs are preserved. Medium/hard quiz sessions prioritize available contextual formats, and Cells adds optional, explicitly unscored diagram/data reasoning checks. Incorrect organelle choices explain the selected structure's role. Supporting text has higher contrast/larger sizing, and guest Records includes **Sign in to save progress**.

The notification bell shows a daily-wheel reminder until that account has spun for its classroom day. The **Daily rewards** gift button beside notifications opens the **49-day / seven-week class-credit calendar** without leaving the current page. It is visible on phones, shows a ready marker for an eligible account and a check after claiming, and returns focus when closed. It replaces the sidebar entry; older calendar bookmarks still work. Inside the popup, seven week buttons show claim counts, keep browsing compact and let you return straight to today. The current classroom calendar is activated; [one-time activation](docs/DAILY_REWARDS_SETUP.md) is needed when configuring another classroom; the complete [daily-rewards-upgrade.sql](supabase/daily-rewards-upgrade.sql) also safely re-applies the installed credit-ranking/banner-sharing bridge. Before activation, the website displays a preview and creates no local substitute credits. Defaults are 5 ordinary-day credits and 10 on every seventh day. Server dates, account ownership and durable claim IDs protect claims against retries and concurrent tabs. Teachers can pause claims and edit reward defaults for new calendars in **Teacher Studio → Lab settings**; existing calendars keep their original amounts/timezone. Missed dates cannot be backfilled and pausing does not extend dates. See the setup guide for all 49-day rules.

## Optional Dark mode

Open **Profile → Appearance → Dark mode**. The switch changes the whole website: navigation, lessons, shop, activities, profile, rewards, welcome and sign-in screens. Photos, banners and scientific illustrations keep their original colours. The setting applies immediately, is saved for this account on this device, and updates other tabs. New accounts on the same device inherit its most recent display mode until they choose their own. Dark mode needs no database update.

Select **Meadow**, **Aurora** or **Sunset** in the same Appearance area. Colors apply immediately across the website and save automatically to the account, or to this device for guests. Each has its own coordinated light and dark palette. The active label and saving status show the result; a failed save restores the previous style and lets you retry. Matching tabs update together. Selecting colors preserves unfinished introduction text; press **Save my style** when that introduction is ready.

Teacher and student tables use readable Dark mode headers, captions and colored access/stock/reservation badges. Table actions have clear borders, keyboard focus, optional hover feedback and 44-pixel phone targets. These shared styles preserve mobile card layouts and existing account, stock, credit and moderation controls, without adding network requests or animation loops.

## Science league and Science friends

The online **Leaderboard** ranks **current server-owned class credits, highest first** after the [credit-ranking update](docs/CREDIT_RANKINGS_SETUP.md) is installed. Equal balances share a rank. Gold/lilac/blue leader cards, accessible ordered standings, your own position, accepted-friend comparisons and optional shared-grade filters remain. Earning credits, spending them on supplies, refunds and teacher adjustments can change position; balances do not reset on Monday. The page refreshes automatically while visible and online. Teachers, hidden, banned and blocked accounts are excluded according to the existing access rules. Quiz discovery points remain learning achievements and are not presented as credits. Before activation, the page shows an honest setup state and the student's own balance.

**Science friends** opens directly to classmate cards, with recent activity first and easy Add friend buttons. Students use their existing account name or sign-in details; **there is no extra username to create**. Existing names and learning achievements are listed automatically for untouched accounts, while deliberate opt-outs remain saved. Exact sign-in emails work for private lookup but never appear in cards or responses. Activity badges mean a visible signed-in session contacted the server within two minutes; the directory refreshes automatically. Invitations, acceptance/decline, sent-request cancellation, removal and blocking remain available. **Profile → Classroom sharing** controls listing and optional photo, introduction and grade sharing, which each start off. Listed names and current credit balances appear in rankings. Login email, section, notebook and account settings stay private. Peer photos use an account-scoped memory cache and short-lived signed URLs, with access only to the current deliberately shared photo. Existing private-photo and teacher access rules remain intact.

The live classroom already has **community version 2** installed. [The community setup guide](docs/COMMUNITY_SETUP.md) documents the [additive upgrade](supabase/community-upgrade.sql) and student instructions; the script preserves friendships, explicit opt-outs and other records. Deployment reports the actual installed version. Classrooms awaiting activation keep their existing features and receive a clear connection-setup message. No private key or new email setting is required. Local-demo ranking remains scoped to accounts on that browser; shared friends use the classroom service.

## Profile photos and banners

Open **Profile → Edit banner** to choose or drop an image, adjust its focus and use **Preview & finish** to check the complete profile in wide and phone views before **Apply my banner**. **Keep editing** preserves the draft. The border chooser is removed; existing saved decorations are retained, and reset/remove affects only the banner. Readable identity details stay separate from the cover, and an unavailable saved image can still be replaced or removed. Guest banners stay on the device; account banners use private storage.

Both photo and banner inputs recognize supported image contents even when a phone omits file labels, use a decoding fallback, accept inputs up to 20 MiB/64 megapixels and normalize them to WebP files no larger than 256 KiB. Unsupported HEIC files need export as JPG/PNG. Photos save automatically; banners save only after review. Invalid files, retry, cancelled previews and account switching preserve the saved profile. See [upload instructions and sharing privacy](docs/PROFILE_DESIGN_SETUP.md). The optional classmate/teacher sharing bridge is included in the [credit-ranking activation script](supabase/credit-rankings-upgrade.sql).

## About the researchers

A small **About us** button on the welcome screen, lab navigation and footer opens a branded panel on the current page. It keeps the current URL, account and learning state. The user's exact Grade 10-SSC introduction leads into seven researcher cards with original portraits, names, lightly edited bios and hobby tags from the supplied WEBSITE.pdf. **Get to know…** expands one bio; **Read all bios** opens them together. Blue, lilac and mint cards have original moon/stars/cloud/lotus portrait frames inspired by the supplied reference. Return controls stay visible, Escape closes the panel and keyboard focus returns to its button or the mobile menu.

The seven portraits were exported from the PDF as JPEGs at their original image dimensions, totaling about 531 KB. The website caches the portraits and frame with its existing offline shell. The complete source PDF and personal contact/birth-date fields are not published. The researcher panel needs no database setup.

## Friendly guide, reading sources and suggestions

New student guides begin with **Customize my profile**. Its cute coach has real photo/name, banner-editor and color/Dark mode shortcuts, with an optional Done action and no forced edits. **Don’t show again** remembers dismissal for the account and role on this device; completed guides stay hidden after navigation/reload. Previously completed guides are retained. Reopen the instructions from **? → Show me the step-by-step guide** whenever needed.

The **?** beside the title logo opens a cute introduction and six interactive tour stops: Explore, Play, Remember, Friends, Rewards and My profile. Tap a stop, use Previous/Next or navigate the tabs with arrow keys. It works for visitors, students and teachers in both display modes without changing the current page or science card.

Accounts also receive a skippable guide with student or teacher steps after login. It never blocks a deep-linked lesson and can be reopened from **How it works / Studio guide** or the overview's step-by-step button. The guide remembers its completion for that account, role and browser. Compact **X** controls close dialogs and return from pages; accessible labels and breadcrumbs name the destination. Teacher Save/error controls remain visible.

Every deck and answered card offers **Sources & further reading**. The **Study Room** keeps topic search, branch filters, citations and the existing short topic notes, and provides five shelves:

- **Study notes & sources:** 27 original Grade 7–10 guides with explanations, key terms, worked examples, misconception reminders and self-check answers. Each guide keeps its supporting sources and offers printing or its branch handbook.
- **Science videos:** the original 23 supplied YouTube links across five categories, local keyword/category search, original creator links, related notes and supporting publications. Only a selected video loads a privacy-enhanced player, with a direct YouTube fallback. No API key is needed. Video playback needs internet; third-party video content is not downloaded or precached.
- **Periodic table:** all 118 named elements, searchable by name, symbol or atomic number, with family filters, phone cards and a conventional table layout. Select an element for its protons, neutral electrons, period, group and explanatory notes. IUPAC provides the supporting reference. Separate f-block rows and classification conventions are explained; no atomic weights or unmeasured properties are invented.
- **Illustrations:** twelve original, labelled vector models covering cells, human anatomy, volcano structure, a carbon atom, water/rock cycles, food chains, waves, the Solar System, investigations and an interactive circuit. Select labels to read explanations; open or close the circuit switch. Every model explains its limits. On narrow screens, swipe the diagram sideways to keep labels readable.
- **PDF documents:** five self-hosted handbooks for Life Science, Chemistry, Physics, Earth & Space, and Science Skills. These are actual tagged PDFs with selectable text, illustrations, examples, self-check explanations and clickable references. Open its chapter reader alongside the floating timer, preview the PDF when supported, open it in a separate tab, or download it; the documents and reading tools remain available offline after the initial cache finishes, including PDF viewer byte-range requests.

**Anatomy & Body Systems** and **Volcanoes & Earthquakes** include complete notes, glossary terms, worked examples, self-checks, dedicated selectable organ/volcano models and the same playable deck flow as other topics.

**Little learning discoveries:** My lab offers daily vocabulary, supporting sources and a practice shortcut. Your little week on My lab and full history behind its calendar icon show real dated quiz-answer totals, correct answers and eight-answer goals, with week/month/day navigation. These account/device records remain separate from the shared reward-claim calendar. Newly committed achievements show a small character notification and remain in the bell's Achievements filter; only genuine earning triggers a celebration. Optional learning sounds share the existing saved mute setting, with volume and individual previews in Profile → Appearance. The wordmark and circular flask-C logo are small transparent WebP assets, readable in light/Dark mode and cached offline.

Supporting OpenStax, NASA, USGS, DOST–PAGASA, DOST–PHIVOLCS and BIPM publications remain separate from the lab's own notes. DepEd opens the direct **K to 12 Science Curriculum Guide PDF**. Publisher buttons show their title, agency and document type and open in the same tab; browser Back returns to the lab. **Copy citation** offers selectable text if clipboard permission is unavailable. Questions, study guides, handbooks and diagrams are original learning materials, not publisher quotations or official curriculum copies. Constructed data and teacher revisions stay identified. Local notes and downloadable handbooks support learning when an external publisher is unavailable.

`npm run sources:check` validates the 14 curated HTTPS destinations. The deployment also uses `--online` to check public HTTP responses and the curriculum PDF signature; missing pages or an invalid PDF fail the check, while upstream access restrictions/timeouts are reported separately. This workspace's network policy blocks direct DepEd checks, so a proxy denial is not treated as a publisher error.

Study content lives in `src/data/study-guides.ts`, `science-figures.ts` and `elements.ts`. After editing handbook content or supporting references, run **`npm run reading:build`** with Chromium installed (or set `CHROMIUM_PATH`), then **`npm run reading:check`** and commit the five PDFs, manifest and generated handbook edition together. The check verifies content coverage, all 118 element positions and document hashes. CI validates the committed handbooks without regenerating them; the content-derived edition also refreshes offline/HTTP caches when the books change. No SQL setup or additional API key is needed for this library.

**Suggestion box** lets a signed-in student send an idea, question or problem, optionally tied to a deck/card. Teachers use **Suggestion inbox** to review, change progress and reply privately. Authors can see their own history and replies; other students cannot. The inbox has a five-message daily limit, retry protection, paging and audited teacher replies. Drafts stay on the device and are never labelled delivered. The local demo inbox is shared only with its demo teacher on that browser.

**This project's inbox is already activated**, as verified by the deployment's live capability check. For other existing cloud projects: Supabase → SQL Editor → New snippet → paste the complete [suggestions-upgrade.sql](supabase/suggestions-upgrade.sql) → **Run** → refresh Suggestion box. The script adds its own tables/RPCs without resetting accounts, quizzes, wallets or stock. Until activated, the new UI preserves drafts and explains that classroom delivery is unavailable. New `setup.sql` includes the inbox. No secret key belongs in the website.

Teacher shop saves now include the category required by the database, so stock and visibility choices can actually apply. Changes require **Save changes**; checking a box alone is a pending choice. A saved server edit stays successful if refreshing secondary totals fails, and the interface explains when a refresh is needed. Existing reservations, roles, stock concurrency protections and the retained daily wheel remain intact.

## Sign-in, learning and the daily wheel

On phones, the header stays available while scrolling and the menu provides its own **Close menu**, **How it works / Studio guide** and **Notifications** controls. The drawer keeps background scrolling and keyboard focus contained; closing it returns to the menu button. Teacher and saved-record tables become labelled cards on narrow screens, retaining selection and edit/review actions. Forms use 16-pixel text and larger touch targets, account fields appear before the decorative welcome panel, and short landscape dialogs have compact return controls. Screen resizing keeps entered form values. Browser zoom remains enabled and spacing respects device safe areas. This frontend update does not require SQL or change saved records, balances, stock rules or the daily wheel.

The arcade/shooting game is retired from the website. The daily spinning wheel, local practice leaderboard, quizzes, profiles, notebook, rewards, shop and Teacher Studio remain. Old arcade links lead to science learning or class reports; historical database records and credit evidence are preserved. No SQL update is needed for this interface change.

Successful sign-in opens **My lab** for a student or the separate **Teacher studio** for a teacher, while keeping a requested learning destination. A recreated account that reuses an old cached email gets its own verified identity; previous private notes remain with the previous account. A continuing verified identity keeps its own notes and progress. The cache repairs itself without clearing site data.

My lab offers a compact personal welcome, a daily eight-answer goal, one fresh-topic or resume action, daily vocabulary and a small interactive week. These practice counters are scoped to the account on this device. The retained **Daily spin** has a gold/orange rim, white bulbs, six vivid science sectors, a central needle and pedestal. It explains availability and the next classroom calendar day, saves one reward, restores it after refresh and opens related science or the notebook. Signed-in classroom accounts use a server-awarded class-credit wheel after the [daily-wheel activation](docs/DAILY_WHEEL_SETUP.md). The server keeps one durable outcome per classroom day, and updates the shared wallet and ledger atomically. Old device practice rewards stay unchanged; local-demo mode retains its practice wheel.

The shared wheel shows one saved-result card with its science fact, next-spin date and onward actions. It updates automatically without a Refresh wheel button, duplicate completed control or floating wallet toast. A zero-credit spin clearly leaves the balance unchanged. Connection failures offer **Try again**, while server receipts and retry protection preserve the same daily award.

After publication, open the website, press **Ctrl+Shift+R** once, sign in with your **website password**, and choose a science topic or **Daily spin**. Keep notebook data: do not clear site storage to install this update. No Gmail, API-key or database setting needs to be changed for the post-login UI fix.

## Connect a Supabase backend

Follow [the complete Supabase setup guide](docs/SUPABASE_SETUP.md). Run the generated [setup.sql](supabase/setup.sql) in your project, configure Auth URLs, appoint the teacher with [bootstrap-teacher.sql](supabase/bootstrap-teacher.sql), then supply the public project URL and publishable key as GitHub repository variables. Local development uses the settings in [.env.example](.env.example). No private key is needed in the app.

For **Error sending confirmation email**, follow the [email delivery repair guide](docs/CLASSROOM_UPGRADE.md#a-small-class-gmail-setup). Gmail's SMTP Host is `smtp.gmail.com`, not the Google App passwords page URL; the App password belongs only in the private SMTP Password field. The website distinguishes rejected email requests from accepted ones, preserves non-password signup details within the open dialog, and shares a persistent request cooldown across tabs, signup, confirmation and password reset. A failed first signup may need to be created again after the sender is repaired; confirmation retries are available for existing accounts. Confirmed-account password login does not request an email, and guest practice remains an explicit choice.

New online accounts use a Gmail address and enter the complete eight-digit email code before entering the lab, with six-digit compatibility for older messages. The owner must apply the [email-code template and setup steps](docs/EMAIL_CODE_SETUP.md) in the account service after publishing this interface; website deployment cannot change private email settings. Format validation catches invalid addresses, while successful server verification proves inbox access. Existing email/password accounts and password-reset links keep working.

Cloud mode adds real email authentication, profiles/photos, quiz records, server grading, retryable uploads, class credits and transactional stock reservations. Teachers have a separate workspace for analytics, editable profiles/access/credits, supplies, verified claims/refunds, questions, learning/game settings and audited changes. Original quiz scores are preserved; teacher notes add feedback. It preserves local demo data. Notebook, XP, review/quest progress and unfinished practice remain on the device. Activated daily calendar and wheel receipts are shared with the account wallet. Local development defaults to the demo. The Pages workflow verifies version 1, platform 2 or newer and 972 questions. New record-care and teaching-role controls activate on platform 3; login and the refreshed design remain compatible with platform 2.

## Color, profiles and Teacher Studio

**Create account → Section** provides a native dropdown with the 20 unique school sections, including SSC, Dignos, Arcenal and Grejalde. Estiola appears once. A chosen section stays selected while reading the terms or returning to signup details and is saved with the account.

Password-reset links now open a verified new-password form after logout and remain usable after refreshing the same tab. Saving a password needs Auth only, so a classroom-data outage cannot block it. The form includes show/hide controls, password confirmation, a saved-success screen and a **Continue to the lab** action. Unverified/expired links offer a safe retry. See [the reset-link guide](docs/PASSWORD_RESET.md) for the exact email-template placeholder and redirect settings; no SQL upgrade is needed.

Signup now requires an explicit agreement to readable **Terms & Conditions and Privacy Notice**. Reading keeps the signup form intact and does not accept the agreement. New accounts submit the terms version and acceptance time; older accounts retain their existing status.

In **Teacher Studio → Scientists**, **View profile** shows photos and class details. Teachers can **Ban user** with confirmation and a reason, or **Restore access**, while preserving records, credits and reservations. The additive [account upgrade](docs/ACCOUNT_UPGRADE.md) enables teacher-only email, introduction, style, learning totals and submitted agreement details. Existing database installations keep working before that upgrade.

Supply reservations give clear pickup instructions for the **Grade 10 SSC classroom**, a claim code, and persistent **Notifications** reminders until collection/cancellation. Teachers can change the pickup location in **Lab settings → Supply collection**. The reminders are inside the website; they do not send email or browser push.

Choose Meadow, Aurora or Sunset in **Profile → Appearance**, write a short introduction and use **Save my style**. Color choices apply across the lab; platform-3 accounts synchronize them across devices. Platform-2 and local demo users save styles on the device. The former illustrated-avatar picker is now an earned-badge shelf: choose up to three buddies, use **Save my badges**, and see them on your profile. Pins and sound volume stay with this account on this device. Profile details, photo controls, learning progress, account actions and backup export have clear sections.

Pages have destination-labeled Back links and breadcrumbs. Dialogs offer **Close and return** plus a visible Close control. Learning answers stay saved when returning to a branch. Reduced motion and keyboard navigation remain supported.

Email password login avoids a redundant Auth lookup. Anonymous welcome/guest entry does not wait for a database preflight. Sign-in has a busy state, password visibility, Caps Lock feedback and a **Forgot your password?** flow with a persisted mail-request cooldown. Password reset requires the verified recovery session; a URL alone cannot change a password. Request and open the reset email on the same device. Password login itself does not send an email. Delivery quotas/CAPTCHA settings still belong to the project owner; see the setup guides.

The platform-3 [Studio upgrade guide](docs/STUDIO_UPGRADE.md) covers the short [studio-upgrade.sql](supabase/studio-upgrade.sql), class activity charts, filtered quiz history, archive/restore, evidence/ledger health and delegated teaching roles. Teachers may grant/revoke another active account's teaching access with an audited reason. Own-role changes and removal of the last active teacher are protected. Owner SQL remains the recovery path. Original answer evidence, scores, wallets and stock are preserved. Archived quiz evidence stays preserved and can be restored without changing credits.

Suggested future additions: teacher-assigned quizzes with due dates, weekly progress digests and moderated class announcements. These are recommendations, not enabled controls in this release.

## Start

Use the existing checkout at `/workspace/SHEN-LOVE-EMU-HOUJO`. Cloud tasks are already isolated; do not create a worktree unless explicitly requested.

Requires Node.js 22.12+ (tested on Node 24), npm, and a current browser with Web Crypto. Use localhost or HTTPS.

```sh
npm ci
npm run dev
```

Production: `npm run build`, then `npm run preview`. Vite prints the local port. The development server binds to all interfaces; it is not a production deployment.

## Learning tools

- **Ask JERRY** is available from the lower-left axolotl and in the notebook editor. It uses a local feature index, the current learner’s progress, study-guide retrieval and SI calculations. It can offer a study plan and open the relevant screen. When the browser has an on-device language model, JERRY can rephrase lesson material. A supported browser may offer an optional model download. Guide search works without it. The site sends no questions to an external AI service. Verify answers using the linked lessons.
- **My notebook** stores validated Quill documents, plain-text search copies and resized WebP pictures with the existing learner on the device. The editor loads on demand. Existing notes remain available in Science notes. The writer autosaves, checks revisions across tabs and offers draft recovery and export. Storage capacity varies by browser. There is no cloud notebook backup.
- **Search lessons and notes** matches lessons, question decks and the learner’s own notes. Use Ctrl K or ⌘ K to open it from another page. Dark mode and sound shortcuts share the existing profile preferences.
- **Chat & games** uses the current Supabase project’s Realtime Broadcast endpoint for signed-in partners. It requires public Broadcast channels to be enabled. The code is a random 128-bit key. Only a hash is used for the topic. AES-GCM encrypts each message and game event before it reaches the relay. The code is a bearer invitation. Anyone who has it can participate, and the app does not verify the partner’s identity. Share it directly with one trusted classmate. There is no chat archive. Guest practice uses BroadcastChannel in two local tabs. Definition duel and Science scramble use the same five seeded rounds for both partners and never change school rewards.
- The deployment checks public email settings and sends a random value to its own temporary Realtime channel. This checks relay availability without accessing any student accounts or rooms. Look for **Account readiness** and **Chat and games** in the workflow summary. Confirming receipt in a real Gmail inbox still requires an inbox owner. The **Live release verified** check compares the public homepage, offline worker, scripts, styles and fonts with the production files.

## Play

- The welcome page shows one illustration per quiz. The [picture credits](public/illustrations/credits.txt) list the sources and terms, including CC BY-NC-SA 4.0 for the four OpenStax subjects and their adaptations.
- **My lab** grows a flower for each of your first eight answers in the classroom day. This uses the same practice history as the calendar. In a branch, filter decks by **My grade** or **Unfinished**, then search within the results. **Keep it calm** and your device’s reduced motion setting both disable the branch transitions.
- **Try a quick quiz** on the welcome screen to sample three reviewed questions about cells, atoms, forces or the solar system. Each answer includes an explanation. You can retry just the missed questions. Previews stay in the dialog, start no session and award no merits. Once the offline cache is ready, the illustration and sample questions work offline.
- **Find a topic** in My lab offers the same deck search as Science Island. Choose a suggested topic or type, use the arrow keys to browse and press Enter to open an available deck. Escape clears a query before closing the picker. Learners can still resume an unfinished discovery directly from My lab.
- First visits and ended sessions open the separate welcome hub. Choose **Sign in**, **Create account** or **Explore as guest**; no guest account is signed in automatically. New profiles get 24 starter merits by default.
- **Log out** is visible in the lab header and registered-user profile. The confirmation offers **Keep exploring** or **Log out now**. Logout returns to the welcome hub and preserves saved profiles, notes and progress. Refresh and browser Back do not reopen an ended session; guest exploration must be chosen again.
- Existing valid sessions continue normally. Expired or revoked sessions return to the welcome hub and close private dialogs. Incoming deck/challenge links keep their destination through entry. Local demo sessions remain per tab; cloud logout ends the shared Supabase browser session across tabs.
- Find topics across all 27 decks using **Search all science decks** on Science Island. Search by subject, deck name or science idea; Skills Lab level requirements still apply. **Clear search** or Escape resets the results.
- **Continue learning** on the dashboard resumes your unfinished session with the same answers and rewards. An offline banner explains when you are using saved content; going offline does not erase an active topic search.
- The school seal appears on the left of welcome/application headers and dialog titles, including on phones. The favicon uses the same seal, and the image is included in the offline cache.
- Pick a Science Island branch, deck and difficulty. A session draws eight cards from a 12-card pool. Grades recommend, never lock. Skills Lab opens at Level 4.
- Use hints, learn from explanations, collect merits/XP, and grow mastery. Wrong answers enter a six-box spaced Review Box.
- Daily spin, two quests, a seeded Daily Challenge, facts, streaks, badges and a local XP leaderboard encourage steady learning.
- **Profile photo:** upload a supported image up to 20 MiB/64 megapixels (JPG, PNG, WebP, GIF, BMP or AVIF; HEIC requires browser support). The browser crops/normalizes it to a small WebP, removing metadata. Account photos use a private storage bucket with ownership/teacher access; Remove photo restores the illustration. Signed image URLs are never exported in backups.
- Keep notes or suggested misconception repairs, try the force-and-mass experiment, and share seeded Challenge Links.
- Signed-in students reserve supplies using class credits from the shared shelf. A teacher verifies the claim code before collection; cancellation refunds credits and stock once. Guest/local demo users keep the earlier merit shop.

**Local demo: no real order is sent, no physical stock is reserved, and no notification leaves this browser.** Real school rewards need school approval and verification.

## Local demo security and admin

Default local demo admin: **`admin` / `admin123`**. These credentials are disabled in cloud mode; cloud teachers use Supabase email accounts and owner-assigned roles. Open your profile to sign in; Mission Control appears for admins. The hint is dismissible. Change the default before sharing a demo, and never reuse a real password.

**Local demo mode uses client-side security.** Local passwords use PBKDF2-SHA-256, 150,000 iterations and random per-user salt. People who control browser storage can alter local roles, inventory and balances; do not use real student personal data or valuable rewards in the demo. Cloud accounts use Supabase Auth, database-enforced roles, server quiz grading, transactional wallets/stock, idempotent requests and teacher audit records. Existing local merits are never imported as trusted class credits. School staff still authorize rewards and verify physical collection.

Sessions last eight hours and are per tab. Five failed login attempts trigger a persisted 30-second cooldown. Routes and commands check roles. Admin tools cover balances/presence, section accuracy, misconceptions, stock/prices, claims, all economy rules, question overlays, JSON/CSV imports, notifications, audit and latest-change undo. Undo rejects changes after any newer transaction to protect newer work.

## Science and authoring

**972 static questions**: 27 decks × 3 levels × 12 cards, including 36 fixed hard calculations and 45 evidence tables. At least 15% carry Philippine-context flags. Supported answers: choice, text, order, matching, diagram, calculation and data/evidence. The seeded calculator library is separate from the static minimum.

Each deck sheet states its Philippine K–12 curriculum area. No official competency codes are invented. This is not an official DepEd publication. The supplied brief ends at §4.8; referenced §§5–16, Appendix A and design images were absent. `DECISIONS.md` documents adopted defaults.

Edit one deck in `scripts/content-*.ts`, skeptically review every variant and distractor, then run:

```sh
npm run gen:questions -- --deck=life.cells
npm run validate:questions
```

Authoring validates each deck before writing. `reviewed: true` records an author review, not a guarantee of teacher approval. Teachers should review suitability for their class. Admin edits are overlays over immutable static banks. JSON imports require full schema-v2 objects. CSV uses schema field names; structured cells (`options`, `answer`, `accept`, `data`) contain JSON.

Validation checks schema, topics, grades, review status, choice uniqueness, misconception tags, Jaccard duplicates, explanation/sentence length, approximate Flesch–Kincaid grade ≤9 excluding a science-term allowlist, banned phrases, answer-slot/length bias, coverage and Philippine context. Readability remains a heuristic.

## Economy

One editable rules object controls rewards. Defaults: 3/5/7 merits per correct easy/medium/hard answer, modest three-answer combos, **120 daily play/review merits total**, 12/3 XP per correct/attempt, 120 XP per level. Correct due reviews earn up to 2 under the same cap. Daily spin: 0–12 once; two quests: 8 each once; Daily Challenge: 10 once. Daily keys use **Asia/Manila** by default.

`npm run sim:economy` simulates seeded 30-day gentle, steady and repeated-play scenarios and fails on cap violations. Repeated play cannot bypass the play merit cap. This is a model, not proof of backend exploit resistance or real school costs.

## Storage, offline and recovery

- `store/` owns localStorage. One versioned state envelope gives atomic writes even on quota failure. Web Locks serialize tabs, with a settling lease fallback. BroadcastChannel/storage events synchronize them.
- Question banks load per branch and are never copied into localStorage. Local demo accounts stay on one browser/origin. Cloud quiz records, photos, class credits and reservations are shared across devices. Historical arcade evidence is preserved in the database after its interface is retired. Presence means active here within two minutes.
- **Production builds** precache the shell, local fonts, all static science banks, reading tools and five PDF handbooks in the background. Wait for the first load to finish before going offline; after that, even unvisited decks and library shelves work without a connection. External publisher pages still need internet access. Development deliberately does not register the worker.
- Export a private backup from your profile. Admin → Audit & backup validates restores before replacement, then signs everyone out. Exports omit sessions and undo payloads.
- Invalid JSON is quarantined at `csl:corrupt:<timestamp>`. Safe defaults load. Quota failures offer export and do not deduct balance or stock.
- `npm run seed` writes a validated fresh demo backup to `/tmp/cozy-science-seed.json`. It does not clear browser data; an admin may explicitly restore it to reset a demo.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run validate:questions
npm run sources:check
npm run reading:check
npm run sim:economy
npm run seed
npm run build
npm run e2e
npm run e2e:pages
npm run backend:sql -- --check
npm run backend:test
npm run e2e:cloud
```

Playwright uses `/usr/bin/chromium` here; set `CHROMIUM_PATH` elsewhere. The normal production browser suite uses port 4173; the Pages-path suite uses 4174; the cloud suite uses 4175 with mocked APIs. Both can coexist with development on 5173, but run these suites sequentially because each rebuilds `dist`. Browser checks cover learning/review, accessibility/mobile, accounts, rewards, supply redemption, admin collection and two-tab last-stock safety. Welcome/logout checks cover first entry, account creation, cancel/confirm, saved notes, Back/reload, deep links, expiry, cross-tab revocation and failed storage writes. A JavaScript-disabled check serves the exact source HTML without Vite transforms and verifies its styled online link; managed Chromium blocks direct `file://` navigation. The Pages check covers desktop/mobile layout, fonts, a loaded Cells session, offline access to an unvisited deck, and offline logout/reload under the repository path. Unit/property tests independently check every calculator over 200 seeds. `PLAN.md` records phase gates. Live processes must restart in a restored cloud task; retained files alone do not start the server. For a fresh-browser readiness check, verify the welcome heading first, choose Explore as guest, then verify the dashboard and a loaded Cells question.
