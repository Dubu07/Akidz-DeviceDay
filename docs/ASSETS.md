# Storybook artwork and credits

## Active Thankfulness assets — 2026-11-28

The active lesson uses three original SVG illustrations authored as native vector graphics. They need no image service or runtime dependency. Rebuild them with `node scripts/build-thankfulness-art.mjs`; the script is their editable source. Colours and recurring characters match the apricot, plum and gold theme. Text and controls remain HTML.

| Path | Role |
| --- | --- |
| `public/assets/gratitude-garden.svg` | Home, welcome, warm-ups, practice and completion; children tending a garden and sharing kindness |
| `public/assets/everyday-thanks.svg` | School lunch and overlooked-helper discussion; a shared school setting |
| `public/assets/one-returned.svg` | Luke 17 Bible story and detective; an interpretation of the thankful man returning to Jesus, with nine figures in the distance |

The Bible illustration is an artistic interpretation, not a historical reconstruction. The helper scene is reused for two episodes; the facilitator narrates their different circumstances. The following PNGs are retained as historical assets and are not used by the active lesson.

## Historical Be Loyal assets

Three illustrations were created with the built-in image-generation tool for this revamp. They are bundled locally, so running the app never calls an image service. They are artistic illustrations, not photographs or historically exact reconstructions.

| Final path | Role |
| --- | --- |
| `public/assets/friendship.png` | Home, welcoming scenes, practice and celebration |
| `public/assets/invitation.png` | Kai, Noah and the difficult invitation; recalled in the later pressure scene |
| `public/assets/jonathan.png` | David and Jonathan's promise, Bible discovery |

## Production prompt briefs

These are concise recreation briefs for the selected artwork, rather than a verbatim record of the earlier generation calls.

**Friendship — illustration-story.** Expressive children's storybook gouache illustration for a classroom app, warm cream paper, soft brush texture, coral/mustard/teal/olive palette. Kai in a mustard hoodie and Noah with glasses share a book with friends beneath a broad tree in a school setting. Welcoming friendship, natural gestures, thoughtful expressions, age-appropriate for children 7–12. Fully illustrated scene, no lettering, no UI, no watermark.

**The invitation — illustration-story.** Use the same expressive gouache style, palette and recurring character designs. In a school setting, Kai in the mustard hoodie is torn between staying beside Noah, who wears glasses and looks excluded, and a beckoning group of children. Make the emotional dilemma readable with posture and composition. Kind, nuanced expressions; no villains, lettering, UI, or watermark.

**Jonathan's promise — illustration-story.** A warm, expressive gouache Bible-story illustration of David and Jonathan in an olive-tree landscape, showing a faithful friendship and a serious promise. Earth-toned ancient clothing, calm natural light, cream paper texture and the same restrained storybook palette. An artistic interpretation appropriate for a children's lesson, not a historical diagram. No text, UI, or watermark.

The SVG wordmark, team symbols and favicon are native project graphics. Text and interactive elements remain real HTML rather than being embedded in illustrations.

## Bundled fonts and QR generator

- **Fredoka**, Latin 600, from `@fontsource/fredoka` 5.3.0. Used for headings and the wordmark.
- **Nunito Sans**, Latin 400/700/800, from `@fontsource/nunito-sans` 5.3.0. Used for body copy and controls.
- Font licenses are preserved in `public/assets/fonts/fontsource-fredoka-LICENSE.txt` and `fontsource-nunito-sans-LICENSE.txt` (SIL Open Font License).
- **qrcode-generator** 2.0.4 by Kazuhiko Arase, MIT licensed. Vendored as `public/vendor/qrcode.js`, with its original copyright header and `qrcode-LICENSE.txt`. QR images are generated locally and include a four-module quiet zone.

No remote font or QR service is contacted. Original illustrations total about 8.5 MB with fonts; they are delivered as static assets and reused across scenes. Additional image compression can be considered after visual review, with the original artwork kept as source.
