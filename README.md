# Akidz Device Day — Storybook Edition

A complete **Thankfulness** classroom session for four teams, built around everyday gratitude and Jesus healing ten men in Luke 17:11–19. The memory verse is 1 Thessalonians 5:18. Deployment stack: **Cloudflare Workers + Static Assets + D1 + Wrangler**. No frontend framework, external font service, paid API, or image-generation service is needed to run it.

The thankfulness update has been approved for pushing to GitHub. Production deployment remains pending a separate instruction. Its apricot, plum and gold palette includes three original vector illustrations. See `PROJECT_CONTEXT.md` for the current implementation and deployment handoff.

## See the redesign

Open **PREVIEW.html** to explore 53 sample screens, including the home page, teacher controllers, host desk, projector scenes, and completion. If using a ZIP, extract it first. The size selector includes 1280 × 720, 1920 × 1080, and phone widths. This preview uses the actual app views with sample responses; room controls are inactive. Keep it beside the `public` folder.

For the working application, install **Node.js 22.13 or later**, open this folder in a terminal, and run:

```sh
npm start
```

Open **http://localhost:4173**. No package installation is needed for this local Node server. Windows users can also double-click **START_AKIDZ.bat**. The terminal prints the laptop's network address for teacher phones on the same Wi-Fi. If phones cannot connect, check that the network permits device-to-device traffic and the computer firewall permits this local server.

Local sessions are stored in `data/akidz-data.json`. Back up that file before replacing an existing installation. Cloudflare uses D1 instead; these two stores are independent. Opening `public/index.html` as a file will not run the application.

## Run a session

1. Select **Let's begin**. Choose **Take a practice run** to rehearse. On Cloudflare, enter your facilitator code.
2. Open the projector from the host desk. It opens in a separate tab; move it to the extended projector display and select full screen.
3. Give one phone to each team teacher: Yellow (7), Blue (8–9), Red (10), Green (11–12). Join using the QR or six-digit code.
4. The host's primary button leads through the scenes: discussion → close answers → reveal → takeaway → next scene. Private teaching notes sit beside the scene. Score written answers from the host desk.
5. During a written reveal, select a team and response page. This keeps long contributions readable. **More** can reopen answers or move on with an explicit missing-answer/score confirmation.
6. Each team contributes a line to the Gratitude Code. Review all four, then award the shared 10 points and read the code together.
7. At the closing scene, finish the session. Real results enter **Our journey**; rehearsals never do. Download a text recap from the completion page.

The five chapters take about 48 minutes, leaving room for joining and transitions. The two warm-up votes are unscored. The Lunch, Behind the Scenes, Bible Detective, and Practise each offer **0, 5, or 10 points** per team; the shared code adds **10**, for a **50-point maximum**. Assess age-appropriate understanding and care, using each scene's scoring guidance. There is no speed bonus. Children can express disappointment while noticing good things; gratitude never requires pretending everything is fine.

Drafts stay in the teacher's browser. A received-answer confirmation means the server accepted the response. Reopening a scene changes its submission epoch, preventing an old form from submitting into a new discussion. If a controller is lost, release that team at the host desk; its answers remain and a replacement phone can join. The host key is kept in the browser that created the room: the room code alone cannot restore host access on another device. Keep that browser profile available.

## Deploy the update to the existing Cloudflare site

**Finish any Be Loyal sessions before deploying Thankfulness.** The included Wrangler configuration retains the original Worker name and D1 binding. Check that it targets your intended account/database before running remote commands. No new database migration is needed for the theme change. Existing loyalty room links return an explanation asking for a new Thankfulness room, and completed loyalty results remain under **Previous edition**. They are not relabelled as Thankfulness or combined with its totals.

Install dependencies and verify the package:

```sh
npm ci
npm test
npm run cf:check
```

Then sign into Cloudflare and back up the existing database:

```sh
npx wrangler login
npx wrangler d1 export akidz-device-day --remote --output=akidz-before-thankfulness.sql
```

For a first setup, set a private facilitator code, apply migrations, and deploy, in this order. An existing deployment with `HOST_CODE` configured can retain that secret:

```sh
npx wrangler secret put HOST_CODE
npm run cf:migrate
npm run cf:deploy
```

Enter the facilitator code only at Wrangler's prompt. Share it with facilitators who create rooms. It is separate from a room's six-digit join code. The deployed app refuses new room creation until `HOST_CODE` is configured. Do not place the real code in source files.

Migration `0002_storybook.sql` is additive: it retains the original `app_state`, imports its completed scores into a separate legacy history, and adds per-room storage for the new edition. **Old active room links do not resume in this edition.** New scoring differs, so legacy scores remain on the separate **Previous edition** tab rather than being added to the new leaderboard. If migration 0001 is already recorded, Wrangler only applies 0002. [Cloudflare migration documentation](https://developers.cloudflare.com/d1/reference/migrations/).

After deployment, reload open browsers and run one rehearsal using the projector and teacher phones. If rollback is needed, restore the previous Worker deployment/code; `app_state` remains available to it. Keep the new tables and the backup. New-edition rooms/results cannot be read by the old app. Do not reset D1 or delete its migration records as a rollback step.

Cloudflare secret setup is described in the [official Workers secret guide](https://developers.cloudflare.com/workers/configuration/secrets/).

## Test against the local Cloudflare runtime

For a disposable automated four-team run, with its own temporary local D1 database:

```sh
npm run test:cf
```

This starts and stops a local Worker, applies both migrations, exercises every scene, and verifies the final results. It uses a test-only facilitator code and ports 4186 / 9235. No production requests are made.

For a manual local D1 rehearsal:

```sh
npm run cf:migrate:local
```

Create `.dev.vars` beside `wrangler.jsonc`, containing a local-only value such as `HOST_CODE="local-rehearsal-code"`, then run:

```sh
npm run cf:dev
```

Use the URL printed by Wrangler. If your environment cannot enumerate network interfaces, specify addresses and ports explicitly:

```sh
npm run cf:dev -- --ip 127.0.0.1 --port 8787 --inspector-port 9230
```

Keep `.dev.vars` out of archives and source control. For the Node server, `HOST_CODE` is optional: set it as an environment variable to require a facilitator code locally too.

## Project map

| Path | Purpose |
| --- | --- |
| `content/thankfulness-session.mjs` | Thankfulness's ten scenes, age prompts, teaching notes, scoring guidance |
| `public/styles.css` | Storybook colours, typography, responsive layouts, reduced motion |
| `public/js/views.js` | Home, host, controller, projector, guide and results views |
| `public/js/ui.js` | Shared UI and rendering that preserves form focus |
| `public/app.js` | Polling, drafts, commands, QR, connection recovery and recap |
| `public/assets` | Three active thankfulness SVG illustrations, retained older artwork, and self-hosted fonts |
| `lib/session-engine.mjs` | Session rules, visibility, scores and idempotent commands |
| `lib/d1-store.mjs` | Per-room compare-and-swap persistence on D1 |
| `lib/json-store.mjs` | Serialized atomic local JSON persistence |
| `lib/api-handler.mjs` | Shared authenticated host/team API |
| `worker.mjs` / `server.mjs` | Cloudflare deployment / local Node server |
| `migrations` | Original schema and additive storybook migration |
| `test` | Behaviour, storage, HTTP and DOM regression tests |
| `docs/RELEASE_NOTES.md` | Changes and upgrade implications |
| `docs/TEST_REPORT.md` | Validation results and remaining classroom checks |
| `docs/ASSETS.md` | Artwork briefs, fonts and third-party credits |

After editing content, views or styles, rebuild the offline preview with `npm run preview:build`. Rebuild the vector artwork with `node scripts/build-thankfulness-art.mjs`. Content remains code-defined for this single active theme. A future session editor and theme picker remain outside this update.

## Operating notes

Room state and results remain in D1 until the operator removes them. This release has no automatic archival or expiry job. Avoid recording children's names or personal disclosures in projected answers. The six-digit room code grants read access to the shared room; host commands require the private host key, and team submission requires its controller token. Do not use this classroom app for confidential records.

Polling is sequential, approximately 1.2 seconds in an active session and 2.5 seconds in the lobby, with slower retries after network failure. There are no offline submissions: drafts persist locally until a teacher successfully sends them. Projector updates require a working connection. Room creation and team claims have D1-backed attempt limits. Test on the actual classroom Wi-Fi and check Cloudflare usage for your session volume.
