# Validation report — Storybook 2.0.0

Verified 2026-09-13 in Linux with Node 24.19.0 and the pinned Wrangler 4.125.0.

## Results

| Check | Result |
| --- | --- |
| `npm test` | **17 passed, 0 failed** |
| `npm run test:cf` | **Passed**: a real local Worker / D1 four-team session |
| `npm run cf:migrate:local` | Both migrations applied successfully to local D1 |
| `npm run cf:check` | Worker deployment dry run succeeded; DB and ASSETS bindings resolved |
| `npm run preview:build` | 53 offline preview screens generated from actual views |
| Host, projector and controller rendering | 93 scene / phase / role combinations checked in jsdom |
| Production deployment | Not performed |

## Behaviours covered

The tests complete all ten scenes with four concurrent team controllers, score every activity, form the shared code, and verify 50 points per team and one saved result. The same HTTP lifecycle is exercised against the Node server and a temporary D1 database through Cloudflare's local runtime.

They also check private/public data separation; invalid facilitator access; cross-origin POST rejection; controller claims and release; stale scene, epoch and host revision rejection; host command idempotency; closed submissions; long-answer bounds; HTML escaping; delayed score visibility; award invalidation when answers are revised; rehearsal isolation; explicit skipping of unscored answers; immutable completion; and local asset delivery.

Storage tests interleave four teams against actual SQLite using a D1-compatible async statement adapter. They verify optimistic concurrency and independent room results, preserve the original schema while importing legacy scores, and simulate an unsuccessful local disk save to ensure uncommitted state is not published.

DOM tests verify that repeated rendering preserves textarea identity, focus and caret, while a new discussion epoch replaces its form. The client is also executed in jsdom with a simulated initial connection failure: it recovers, preserves a typed draft through polling, and submits that draft successfully. The QR container survives render updates and the projector link opens separately.

## Limits and classroom handover

The available preview browser rejected localhost with `ERR_BLOCKED_BY_CLIENT`. **No real-browser pixel inspection or mobile-browser interaction test was completed.** jsdom does not validate CSS layout, font rendering, visual overflow, camera QR scanning, browser full screen, clipboard permissions or actual Wi-Fi behaviour. The offline preview is provided for visual inspection at phone and projector sizes; it is not a screenshot-based validation claim.

Before the first live class, open PREVIEW.html or a running rehearsal at 1280 × 720 and 1920 × 1080, inspect the longest takeaway and four-line code, and run one rehearsal with the actual teacher phones and projector. Confirm readable text from the back of the room, scan the QR, reconnect a teacher phone, and confirm its draft and received answer. Review the Bible retelling and age-specific prompts as part of facilitator preparation.

Cloudflare dry run packages the Worker without publishing. Local runtime checks do not verify the production account, live secret, remote database migration, production quotas, or classroom load. Windows launcher files were updated but not executed on Windows. No additional themes or authoring workflow were tested or promised.

## Environment note

Wrangler initially could not enumerate network interfaces in this environment. Explicit local and inspector ports allowed the runtime check to proceed. The automated `test:cf` runner uses explicit ports, an isolated temporary database, and no remote requests. Test data and local runtime state are excluded from the deliverable ZIP.
