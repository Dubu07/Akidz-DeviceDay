# Akidz Device Day — current project context

Updated 2026-11-28. The user has authorized committing and pushing the Thankfulness update to GitHub. Production deployment remains pending a separate instruction.

The active lesson is **Thankfulness**, ages 7–12, four age-group teams, one host laptop/projector, and one teacher phone per team. It replaces Be Loyal as the sole active lesson while retaining the Expressive Storybook layout and Cloudflare stack. Future session editing and a theme picker remain outside this update.

The current implementation is described in README.md and docs/RELEASE_NOTES.md. They supersede the original v1 product description. WORKSPACE_DEVELOPMENT_CONTEXT.md remains the user's historical Windows/Cloudflare baseline, not a claim that its dated tool versions were used for this revamp.

## Current architecture and toolchain

- Production: Cloudflare Worker, Static Assets binding ASSETS, D1 binding DB, Wrangler 4.125.0.
- Compatibility date: 2026-08-23, retained from the supplied project.
- UI: native ES modules, HTML and CSS. No application framework or runtime package installation.
- Runtime requirement: Node >=22.13. This Windows workstation defaults to Node 20.19.4; current checks use temporary Node 22.23.5 via `npx --yes --package=node@22` without changing system Node.
- Tests: Node test runner, real SQLite via node:sqlite, jsdom 26.1.0. Prettier 3.8.1 formats source.
- Local Node server: JSON data file; Cloudflare deployment: independent room records in D1.
- Secret name: HOST_CODE, required for deployed room creation; preserve the existing value. No real value is included in source.
- Session revision controls host ordering; storage version controls all concurrent room updates.
- 16 KB API request bound; 200 KB room snapshot bound; 320-character fields, 100-character shared-code lines; projector pages up to 210 characters.

## Product decisions

Ten scenes form a continuous 45–60 minute experience across React, Experience, Discover, Apply, Unite. The main idea is to notice God’s gifts, appreciate others and turn gratitude into action. The Bible story is Luke 17:11–19; the memory verse is 1 Thessalonians 5:18. Everyday scenarios cover a handmade card, a rainy day, a packed lunch and an overlooked helper. Age-specific practice leads to the shared Gratitude Code. Two unscored votes precede four manually scored activities and the shared code. Teams may earn 50 points each. Longer or faster answers are not privileged. Distinct team symbols supplement colours.

The palette is apricot, plum and gold. Three original SVG illustrations are reproducible using `node scripts/build-thankfulness-art.mjs`; older PNGs remain as historical assets and are not used by active screens. The content module is `content/thankfulness-session.mjs`, template ID `thankfulness-storybook-v1`.

The server is authoritative for submissions, scores and phase. Public data excludes host credentials, controller tokens and private teaching notes. Teachers retain drafts locally. Rehearsals never enter standings. Completion is immutable.

Old app_state remains intact. Finish Be Loyal sessions before upgrading. Both JSON and D1 reject reads and mutations of previous-lesson rooms with HTTP 410, protecting them from being interpreted using new questions. Completed loyalty scores remain under Previous edition; Thankfulness totals contain only the new template. No new migration or deletion is needed for this update. Existing migrations 0001/0002 remain unchanged. No automatic deletion or archival is implemented.

See docs/TEST_REPORT.md for verified behaviours and explicit limits. Review `PREVIEW.html` beside `public`, or run `npm start` with Node >=22.13 and rehearse at http://localhost:4173. Deployment is deferred until separately authorized by the user.

## Later push and deployment handoff

Origin is `https://github.com/Dubu07/Akidz-DeviceDay.git`. No tracked CI workflow is present; do not assume whether an external GitHub integration deploys on push. After user approval, review the branch and diff, commit and push, confirm the Cloudflare account and target, and back up D1. Retain `HOST_CODE`, apply outstanding existing migrations with `npm run cf:migrate` if needed, and deploy with `npm run cf:deploy`. Reload clients and rehearse using the projector and teacher phones. Roll back by restoring the prior Worker code; preserve D1 and migration records. Older code cannot interpret Thankfulness rooms. No production configuration, secret or remote database has been changed during local preparation.
