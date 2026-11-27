# Thankfulness update — 2026-11-28

The user has approved pushing this update to GitHub after local review. Production deployment has not been performed.

The single active lesson is now Thankfulness: everyday gifts, specific appreciation and gratitude expressed through action. Luke 17:11–19 replaces Jonathan’s story, with 1 Thessalonians 5:18 as the memory verse. All ten scenes, age prompts, private teaching notes, rehearsal responses, guide, projector screens, completion and downloadable recap use the new content. The shared activity is now the Gratitude Code. Four teams, five chapters and the 50-point maximum remain.

Apricot, plum and gold replace the old palette. Three original, reproducible SVG illustrations replace the active loyalty images. Fonts and the existing storybook layouts remain. The offline preview includes all 53 updated sample screens.

The lesson has a new template ID. Both storage implementations protect old rooms from reopening with new questions and retain completed loyalty scores under Previous edition, separate from Thankfulness totals. The schema, migrations, Worker identity, D1 binding and facilitator secret name remain unchanged. Finish loyalty sessions before upgrading; no new migration is needed for this theme update.

Validation: 19 automated tests pass; the local Cloudflare/D1 full-session check and Worker packaging dry run pass. Browser layout inspection could not run because the browser access host was unavailable. See TEST_REPORT.md for limits and review steps.

The notes below describe the historical 2.0.0 loyalty release.

# Version 2.0.0 — Expressive Storybook (historical)

## What changed

The approved expressive storybook direction now runs through the entire product: warm paper surfaces, coral and teal accents, Fredoka headings, Nunito Sans body text, an expressive AKiDZ wordmark, three original gouache illustrations, and distinct team symbols alongside the existing colours.

The home page introduces a shared story. The host gets a scene navigator, private teaching guidance, response review and persistent controls. Teacher phones show one focused discussion task. The projector uses dedicated landscape scenes, four-team warm-up reveals, and paginated written responses. Completion celebrates the shared Loyalty Code alongside team points.

Be Loyal is a ten-scene narrative across React, Experience, Discover, Apply, and Unite. Kai and Noah's friendship connects choices about promises, inclusion, and truth to Jonathan's example and age-specific practice. Two warm-ups are unscored; discussion and application use a common 0/5/10 rubric, followed by a cooperative code award. The maximum is 50 per team, without a speed bonus.

## Reliability changes

- Host actions carry a unique command ID and expected revision. Retries do not double-advance or duplicate awards.
- Team submissions are bound to a scene and opening epoch; stale forms cannot answer the wrong discussion.
- Browser drafts, focused fields and cursor positions survive polling updates.
- Host keys and controller tokens are excluded from public snapshots. Host notes are private and takeaways remain hidden until reveal.
- Written answers escape HTML and have explicit length limits. Projected contributions are split into short pages.
- Releasing a controller retains the team's previous work. Revised responses invalidate their previous award.
- D1 uses independent room records with optimistic concurrency retries. The completed snapshot and result projection are committed in one conditional update.
- Local JSON writes are serialized and atomically replaced. A failed save is not exposed as committed state.
- Rehearsal rooms support sample responses and are excluded from persistent standings.

## Upgrade implications

Apply the additive migration before deploying code. Configure the new `HOST_CODE` Worker secret to enable room creation. Finish old rooms before upgrading: old active sessions cannot resume in the storybook edition. Previous completed scores are imported into a separate history because the scoring system changed.

Existing Cloudflare Worker, asset and D1 bindings remain. No new Cloudflare service or external runtime dependency is introduced. Wrangler is pinned to the resolved 4.125.0 version; jsdom and Prettier are development tools only. The local Node server requires no installed packages to run.

No deployment was performed. No session builder, additional theme, child account system, or automatic data-retention policy is included.
