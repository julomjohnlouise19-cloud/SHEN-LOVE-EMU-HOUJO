# The Cozy Science Lab · Release handoff

The general website and optional Messages pilot have separate readiness decisions. The general release keeps student messaging paused. Use the [direct owner migration and recovery guide](MESSAGES.md). The prior route checklist is archived in [the 53c6fb2 review](RELEASE-REVIEW.md).

## What was verified

The public school status reported platform 3, community 2, 972 questions and classroom Messages v1 with no message tools version. Public Auth settings reported signup and email confirmation enabled. The private dashboard, mail delivery, hosted scheduler and the hosted migration have not been verified. The owner will verify delivery. Do not collect addresses, passwords, tokens or email links in release notes.

Local rehearsal used fictional students on PostgreSQL 17 with pg_cron. The previous schema was upgraded directly, the same migration reran and existing messages, reported evidence and the hourly cleanup job survived. The browser regression covers a rejected prerequisite, paused API, isolated private nickname and theme, lost connectivity, valid retry, removal of access, quotes and four reactions. The compatibility suite exercises older attachment behavior only on a fictional isolated endpoint. The school candidate has no upload or text composer.

The official [DepEd curriculum PDF](https://www.deped.gov.ph/wp-content/uploads/2019/01/Science-CG_with-tagged-sci-equipment_revised.pdf) and the Department's curriculum landing page returned HTTP 403 with maintenance HTML. The separate [DepEd Learning Resources portal](https://lrmds.deped.gov.ph/) was unavailable from the review network. No replacement PDF was independently verified. The original URL and PDF signature check remain. This is an unresolved upstream reference. In-app guides and offline handbooks are local resources.

## Release boundaries

For the general site, verify the direct v3 guard and paused delivery, confirm real registration and recovery on the official URL, and run the branch checks. The owner should confirm the approved scope before a main update. Only the Pages run for the exact published SHA can verify the deployment. In the browser check the three-question guest path, reload a saved Cells round, log out, use Back and confirm Together shows paused sharing.

For the optional pilot, use only an approved isolated project and fictional identities. The production roster must stay empty. No public chat, room codes, chat photos, background uploads or unscreened text are included. An image format check does not establish moderation. Retain the safety controls even if the static site must be reverted. Never clear browser storage or reset the database as a release fix.
