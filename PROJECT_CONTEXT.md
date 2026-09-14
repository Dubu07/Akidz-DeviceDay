# Akidz Device Day — current project context

Updated 2026-09-13, version 2.0.0.

The user approved implementation of the **Expressive Storybook** direction and gave full authority to revise activities while retaining the Cloudflare stack. Focus remains on **Be Loyal**, ages 7–12, four age-group teams, one host laptop/projector, and one teacher phone per team. Future session preparation is undecided and outside this release.

The current implementation is described in README.md and docs/RELEASE_NOTES.md. They supersede the original v1 product description. WORKSPACE_DEVELOPMENT_CONTEXT.md remains the user's historical Windows/Cloudflare baseline, not a claim that its dated tool versions were used for this revamp.

## Current architecture and toolchain

- Production: Cloudflare Worker, Static Assets binding ASSETS, D1 binding DB, Wrangler 4.125.0.
- Compatibility date: 2026-08-23, retained from the supplied project.
- UI: native ES modules, HTML and CSS. No application framework or runtime package installation.
- Test environment: Linux, Node 24.19.0. Package supports Node >=22.13; original Windows Node 22.18 satisfies that range.
- Tests: Node test runner, real SQLite via node:sqlite, jsdom 26.1.0. Prettier 3.8.1 formats source.
- Local Node server: JSON data file; Cloudflare deployment: independent room records in D1.
- New secret name: HOST_CODE, required for deployed room creation; no real value included.
- Session revision controls host ordering; storage version controls all concurrent room updates.
- 16 KB API request bound; 200 KB room snapshot bound; 320-character fields, 100-character shared-code lines; projector pages up to 210 characters.

## Product decisions

Ten scenes form a continuous 45–60 minute experience across React, Experience, Discover, Apply, Unite. Two unscored votes precede four manually scored activities and a shared code. Teams may earn 50 points each. Longer or faster answers are not privileged. Distinct team symbols supplement colours.

The server is authoritative for submissions, scores and phase. Public data excludes host credentials, controller tokens and private teaching notes. Teachers retain drafts locally. Rehearsals never enter standings. Completion is immutable.

Old app_state remains intact. Migration imports completed legacy results separately; old active rooms are not converted. Finish them before upgrade. No automatic deletion or archival is implemented.

See docs/TEST_REPORT.md for verified behaviours and explicit limits of testing. Deliverable is the updated ZIP, with an offline visual preview. Deployment is a separate operator action.
