import {
  e,
  icon,
  brand,
  header,
  teamMark,
  button,
  progress,
  stateLabel,
  answerHtml,
  responseParts,
  dateLabel,
} from "./ui.js";
const link = (label, href, cls = "", attrs = "") =>
  `<a class="button ${cls}" href="${href}" ${attrs}>${label}</a>`;
const phaseCopy = {
  story: "Read the scene together",
  discuss: "A little time to think together",
  closed: "Pens down. Let’s listen.",
  reveal: "Every team brings a new perspective",
  takeaway: "A little truth to take with us",
};
export function home(st) {
  const b = st.bootstrap;
  return `${header(`${link("Teacher guide", "/?view=guide", "text-button")}${link("Our journey", "/?view=leaderboard", "text-button")}`)}
 <main class="home-main"><section class="home-hero"><div class="hero-copy"><span class="eyebrow coral">A LITTLE THANKS GOES A LONG WAY</span><h1>Notice the good.<br>Let <em>thanks grow.</em></h1><p class="hero-lead">Discover thankfulness through everyday gifts,<br class="desktop-only"> honest conversations, and little acts of kindness.</p><div class="hero-meta"><span>${icon("book")} Thankfulness</span><span>45–60 minutes</span><span>4 teams</span></div><div class="hero-actions">${button("Let’s begin", "show-create", "primary")}${link("Join your team", "/?view=join", "outline")}</div><p class="soft-note">One shared story. A place for every voice.</p></div><div class="hero-art"><img src="/assets/gratitude-garden.svg" alt="Children tending a garden and noticing everyday gifts" fetchpriority="high"><span class="art-caption">Notice. Give thanks. Pass it on.<small>1 THESSALONIANS 5:18</small></span></div></section>
 <section class="home-bottom" id="journey"><div><span class="eyebrow">FIVE CHAPTERS. ONE BIG IDEA.</span><h2>Small gifts.<br>Grateful hearts.</h2></div><div class="home-journey">${b.content.chapters.map((c) => `<div><span class="chapter-mini">0${c.id}</span><h3>${e(c.label)}</h3><p>${e(c.title)}</p></div>`).join("")}</div></section>
 ${st.recent?.length ? `<section class="recent-section"><span class="eyebrow">PICK UP WHERE YOU LEFT OFF</span><div class="recent-rooms">${st.recent.map((r) => `<a href="/?view=host&room=${r.roomCode}">${icon("book")}<span>${r.rehearsal ? "Rehearsal" : "Thankfulness"}<small>Room ${r.roomCode}</small></span><span>↗</span></a>`).join("")}</div></section>` : ""}
 <footer class="site-footer"><span>Made for grateful hearts and kindness that grows.</span><span>AKIDZ · STORYBOOK EDITION</span></footer></main>
 ${st.createOpen ? `<div class="modal-shade"><section class="create-dialog" role="dialog" aria-modal="true" aria-labelledby="create-title"><button class="icon-button modal-close" data-action="close-create" aria-label="Close">×</button><span class="eyebrow">LET’S GATHER OUR TEAMS</span><h2 id="create-title">Open a new story.</h2><p>Lead the room from your laptop. Teachers join on their phones.</p><form id="create-form">${b.hostCodeRequired ? `<label class="field">Facilitator code<input name="hostCode" type="password" required autocomplete="off" placeholder="Your facilitator code"></label>` : ""}<div class="mode-options"><label><input type="radio" name="mode" value="live" checked><span><strong>Live session</strong><small>Save the teams’ results when you finish.</small></span></label><label><input type="radio" name="mode" value="rehearsal"><span><strong>Take a practice run</strong><small>Try sample answers. No leaderboard changes.</small></span></label></div><button class="button primary wide" ${st.busy ? "disabled" : ""}>${st.busy ? "Opening your story…" : "Create room"}</button></form></section></div>` : ""}`;
}
export function join(st) {
  const code = st.roomCode;
  return `${header(link("Back to the story", "/", "text-button"))}<main class="join-main"><div class="join-illustration"><img src="/assets/gratitude-garden.svg" alt="Children caring for a growing garden"></div><section><span class="eyebrow coral">EVERY VOICE BELONGS</span><h1>Find your<br>place in the story.</h1><p>Team teachers, enter the room code<br>on your host’s screen.</p><form id="join-form"><label class="field">Six-digit room code<input type="text" name="room" value="${e(code)}" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" placeholder="••••••" class="code-input" required></label><button class="button primary wide">Meet your team</button></form><p class="soft-note">One teacher phone per team. No child accounts.</p></section></main>`;
}
export function chooseTeam(st) {
  return `${header(`<span class="room-tag">ROOM ${st.roomCode}</span>`)}<main class="team-picker"><span class="eyebrow coral">A PLACE FOR EVERY VOICE</span><h1>Which team is yours?</h1><p>Choose the colour assigned to your age group.</p><div class="pick-grid">${Object.values(
    st.bootstrap.teams,
  )
    .map(
      (t) =>
        `<button class="pick-team" data-action="join-team" data-team="${t.id}" style="--team:${t.color}" ${st.busy || st.session?.teams[t.id]?.claimed ? "disabled" : ""}>${teamMark(t)}<h2>${t.name}</h2><span>${t.age}</span><small>${st.session?.teams[t.id]?.claimed ? "Already has a controller" : "This is my team"}</small></button>`,
    )
    .join(
      "",
    )}</div><p class="soft-note">Team already taken? Ask the host to release its controller.</p></main>`;
}
export function syncChip(st) {
  return `<span class="sync-chip ${st.online ? "" : "offline"}" role="status"><i></i>${st.online ? "Connected" : "Reconnecting…"}</span>`;
}
function scores(st, cls = "") {
  return `<div class="scores ${cls}">${Object.values(st.bootstrap.teams)
    .map(
      (t) =>
        `<div style="--team:${t.color}">${teamMark(t)}<span>${t.name}</span><strong>${st.session.scores[t.id]}</strong></div>`,
    )
    .join("")}</div>`;
}
function readiness(st, projector = false) {
  const s = st.session;
  return `<div class="readiness ${projector ? "stage-readiness" : ""}">${Object.values(
    st.bootstrap.teams,
  )
    .map(
      (t) =>
        `<span style="--team:${t.color}" class="${s.submittedTeams[t.id] ? "received" : ""}">${teamMark(t)}<b>${t.name}</b><small>${s.status === "lobby" ? (s.teams[t.id].online ? "Ready" : s.teams[t.id].claimed ? "Away" : "Not joined") : s.submittedTeams[t.id] ? "✓ Ready" : "Thinking"}</small></span>`,
    )
    .join("")}</div>`;
}
function hostButton(label, action, cls = "", extra = "") {
  return `<button class="button ${cls}" data-action="host-command" data-command="${action}" ${extra}>${label}</button>`;
}
export function primaryCommand(s) {
  if (s.status === "lobby") return ["Begin our story", "start"];
  if (s.currentIndex === s.content.activities.length - 1)
    return ["Finish & save results", "complete"];
  if (s.activity?.type === "info" || s.phase === "takeaway")
    return ["Next scene", "next"];
  return (
    {
      discuss: ["Close team answers", "close"],
      closed: ["Reveal our ideas ✦", "reveal"],
      reveal: ["Our takeaway", "takeaway"],
    }[s.phase] || ["Next scene", "next"]
  );
}
export function host(st) {
  const s = st.session,
    a = s.activity,
    teams = st.bootstrap.teams;
  if (s.status === "completed") return results(st, false);
  const [primary, command] = primaryCommand(s);
  return `<div class="host-shell">${header(`<span class="edition-label">${s.rehearsal ? "REHEARSAL" : "HOST DESK"}</span><span class="room-tag">ROOM ${s.roomCode}</span>${syncChip(st)}${link("Open projector", `/?view=projector&room=${s.roomCode}`, "outline small", 'target="_blank" rel="noopener"')}`)}
 <div class="host-workspace"><aside class="host-sidebar"><div class="sidebar-title">${icon("book")}<div><strong>Thankfulness</strong><small>Our story today</small></div></div><nav class="scene-nav">${s.content.chapters
   .map(
     (c) =>
       `<div class="nav-chapter"><span>0${c.id} · ${e(c.label)}</span>${s.content.activities
         .filter((x) => x.chapter === c.id)
         .map((x) => {
           const i = s.content.activities.indexOf(x);
           return `<button data-action="goto" data-index="${i}" class="${s.currentIndex === i ? "selected" : ""}" ${s.status === "lobby" ? "disabled" : ""}><i>${i < s.currentIndex ? "✓" : "·"}</i>${e(x.title)}</button>`;
         })
         .join("")}</div>`,
   )
   .join(
     "",
   )}</nav><a href="/?view=guide" target="_blank" class="sidebar-guide">Facilitator guide</a></aside>
 <main class="host-main"><div class="host-heading"><div><span class="eyebrow">${s.status === "lobby" ? "BEFORE WE BEGIN" : `CHAPTER ${a.chapter} · ${e(s.content.chapters[a.chapter - 1].label)}`}</span><h1>${s.status === "lobby" ? "Gather your little storytellers." : e(a.title)}</h1></div><span class="phase-badge">${stateLabel(s)}</span></div>
 ${
   s.status === "lobby"
     ? `<div class="lobby-layout"><section class="host-lobby-art"><img src="/assets/gratitude-garden.svg" alt="Our friends tending their gratitude garden"><div><h2>A place for every voice.</h2><p>Four teams, one shared story.<br>Let’s make sure everyone is ready.</p></div></section><section class="join-instructions"><span class="eyebrow">TEACHERS JOIN HERE</span><strong class="big-code">${s.roomCode}</strong><div id="room-qr" data-key="qr-${s.roomCode}" class="qr-wrap" data-preserve="true"></div><p>Scan to join, or enter this room code.</p>${button("Copy team invitation", "copy-join", "outline small")}<p class="soft-note">${s.rehearsal ? "Practice freely. This room will not change the leaderboard." : "Keep this host browser open. Your access is saved here."}</p></section></div><div class="host-teams">${Object.values(
         teams,
       )
         .map((t) => teamConnection(s, t))
         .join("")}</div>`
     : `<div class="host-content-grid"><section class="scene-preview"><img src="${a.image}" alt="Story scene"><div><span class="eyebrow">ON THE BIG SCREEN</span><p>${e(a.body)}</p><strong>${e(a.question)}</strong></div></section><section class="teaching-notes"><span class="eyebrow">JUST FOR YOU</span><h2>A little guidance.</h2><p>${e(a.hostNotes)}</p><div class="teaching-cue">${icon("star")}<p>${e(a.cue)}</p></div>${a.revealText ? `<details><summary>Teaching takeaway</summary><p>${e(a.revealText)}</p></details>` : ""}${a.reference ? `<p class="reference">${e(a.reference)}</p>` : ""}</section></div>
 <section class="responses-section"><div class="section-heading"><div><span class="eyebrow">EVERY TEAM HAS A VOICE</span><h2>${a.type === "info" ? "A moment to listen." : `${Object.values(s.submittedTeams).filter(Boolean).length} of 4 teams ready`}</h2></div>${a.unityPoints ? button(s.unityAwarded ? "✓ Shared award complete" : "Complete our code · +10 each", "unity", "primary small", st.busy || s.unityAwarded || Object.values(s.submittedTeams).some((v) => !v) ? "disabled" : "") : ""}${s.rehearsal && a.type !== "info" ? hostButton("Add practice answers", "demo", "outline small") : ""}</div>${
   a.type === "info"
     ? `<p class="quiet-panel">No phone answer is needed. Invite children to look up and join the conversation.</p>`
     : `<div class="response-grid">${Object.values(teams)
         .map((t) => hostResponse(st, t))
         .join("")}</div>`
 }</section>
 <details class="connection-details"><summary>Team connections & recovery</summary><div class="host-teams">${Object.values(
   teams,
 )
   .map((t) => teamConnection(s, t))
   .join(
     "",
   )}</div><p>Release a controller to let another teacher join. Existing answers remain.</p></details>`
 }</main>
 </div><footer class="host-controls" data-key="host-controls"><div class="control-meta">${s.status === "lobby" ? "<span>Ready when you are.</span>" : scores(st, "compact-scores")}</div><div class="control-actions">${s.status === "active" ? hostButton("←", "previous", "outline icon-button", `aria-label="Previous scene" ${s.currentIndex === 0 ? "disabled" : ""}`) : ""}${s.status === "active" && a.type !== "info" ? `<details class="more-actions"><summary>More</summary><div>${s.phase !== "discuss" ? hostButton("Reopen answers", "open", "text-button") : ""}${s.phase === "discuss" ? hostButton("Reveal now", "reveal", "text-button") : ""}${hostButton("Skip this scene", "next", "text-button", 'data-force="true"')}</div></details>` : ""}<span class="command-pending" role="status">${st.busy ? "Saving…" : ""}</span>${hostButton(primary, command, "primary", st.busy ? "disabled" : "")}</div></footer></div>`;
}
function teamConnection(s, t) {
  return `<article class="team-connection" style="--team:${t.color}">${teamMark(t)}<div><strong>${t.name}</strong><small>${t.age} · ${s.teams[t.id].online ? "Online" : s.teams[t.id].claimed ? "Away" : "Not joined"}</small></div>${s.teams[t.id].claimed ? `<button class="text-button" data-action="release" data-team="${t.id}">Release</button>` : '<span class="connection-dash">—</span>'}</article>`;
}
function hostResponse(st, t) {
  const s = st.session,
    a = s.activity,
    sub = s.submissions[t.id],
    award = s.awards?.[a.id]?.[t.id],
    parts = responseParts(sub?.answer);
  return `<article class="host-response" data-key="response-${t.id}" style="--team:${t.color}"><div class="response-heading">${teamMark(t)}<strong>${t.name}</strong><span>${sub ? "Received" : "Thinking…"}</span></div>${a.teamPrompts?.[t.id] ? `<p class="team-prompt">${e(a.teamPrompts[t.id])}</p>` : ""}${sub ? answerHtml(sub.answer) : '<p class="empty-response">Their story is still taking shape.</p>'}${sub && a.manualPoints ? `<div class="award-row"><span>Award points</span>${[0, 5, 10].map((n) => `<button data-action="award" data-team="${t.id}" data-points="${n}" class="${award === n ? "selected" : ""}" aria-pressed="${award === n}">${n}</button>`).join("")}</div>` : ""}${sub && s.phase === "reveal" && a.id !== "code" ? `<div class="focus-controls"><button class="button outline small" data-action="focus" data-team="${t.id}" data-page="0">Show on projector</button>${s.focusTeam === t.id && parts.length > 1 ? `<div>${parts.map((p, i) => `<button class="page-dot ${s.responsePage === i ? "selected" : ""}" data-action="focus" data-team="${t.id}" data-page="${i}" aria-label="Response page ${i + 1}">${i + 1}</button>`).join("")}</div>` : ""}</div>` : ""}${a.unityPoints && sub ? '<small class="soft-note">A shared award when all four lines are ready.</small>' : ""}</article>`;
}
export function projector(st) {
  const s = st.session,
    a = s.activity;
  if (s.status === "completed") return results(st, true);
  let stage;
  if (s.status === "lobby")
    stage = `<div class="projector-lobby"><div><span class="eyebrow coral">OUR NEXT CHAPTER STARTS TOGETHER</span><h1>Notice the good.<br>Let <em>thanks grow.</em></h1><p>Thankfulness · ${e(s.content.subtitle)}</p><div class="projector-room"><span>JOIN OUR STORY</span><strong>${s.roomCode}</strong></div></div><img src="/assets/gratitude-garden.svg" alt="Children noticing the good in a garden"></div>`;
  else if (s.phase === "reveal") stage = projectorReveal(st);
  else if (s.phase === "takeaway")
    stage = `<div class="takeaway-stage"><div class="takeaway-art"><img src="${a.image}" alt="Our thankfulness story"></div><section><span class="eyebrow coral">A LITTLE TRUTH TO TAKE WITH US</span><span class="takeaway-star">✦</span><h1>${e(a.revealText)}</h1><p>Notice the good. Give thanks. Pass kindness on.</p></section></div>`;
  else
    stage = `<div class="story-stage"><section class="story-copy"><span class="eyebrow coral">${e(s.content.chapters[a.chapter - 1].word)} · CHAPTER ${a.chapter}</span><h1>${e(a.title)}</h1><p class="story-body">${e(a.body)}</p><h2>${e(a.question)}</h2>${a.choices ? `<div class="stage-choices">${a.choices.map((c, i) => `<div><b>${String.fromCharCode(65 + i)}</b><span>${e(c)}</span></div>`).join("")}</div>` : ""}${a.reference ? `<p class="verse">${e(a.reference)}</p>` : ""}${a.id === "code" ? '<div class="code-symbols">✦ <span>●</span> ♥ <span>❧</span></div>' : ""}</section><div class="story-image"><img src="${a.image}" alt="${e(a.id === "thankful-man" || a.id === "detective" ? "An illustrated Bible scene of a healed man returning to thank Jesus" : "Kai and Noah discovering everyday reasons for thanks")}"><div class="image-note">${e(a.cue)}</div></div></div>`;
  return `<div class="projector-shell">${header(`<span class="projector-theme">THANKFULNESS ${s.rehearsal ? "<b>· REHEARSAL</b>" : ""}</span>${syncChip(st)}${button("⛶", "fullscreen", "icon-button", 'aria-label="Full screen"')}`)}${s.status === "active" ? progress(s.content, a.chapter, true) : ""}<main class="projector-stage" data-key="stage-${s.currentIndex}-${s.phase}">${stage}</main><footer class="projector-footer"><div class="stage-cue"><span>✦</span><strong>${s.status === "lobby" ? "A PLACE FOR EVERY VOICE" : s.phase === "discuss" ? "DISCUSS WITH YOUR TEAM" : s.phase === "closed" ? "LET’S LISTEN TOGETHER" : s.phase === "story" ? "LOOK UP. LEAN IN." : s.phase === "reveal" ? "OUR IDEAS, TOGETHER" : "LET’S TAKE THIS WITH US"}</strong></div>${readiness(st, true)}</footer></div>`;
}
function projectorReveal(st) {
  const s = st.session,
    a = s.activity,
    teams = st.bootstrap.teams;
  if (a.id === "code")
    return `<section class="unity-stage"><span class="eyebrow coral">OUR WORDS. GRATEFUL HEARTS.</span><h1>The Akidz Gratitude Code</h1><div class="code-lines">${Object.values(
      teams,
    )
      .map(
        (t) =>
          `<div style="--team:${t.color}">${teamMark(t)}<p>${e(s.submissions[t.id]?.answer.answer || "Our line is still waiting to be written.")}</p></div>`,
      )
      .join(
        "",
      )}</div><p class="unity-caption">${s.unityAwarded ? "✦ Together, we made something beautiful. +10 for every team." : "Four voices. One shared commitment."}</p></section>`;
  if (a.type === "vote")
    return `<section class="vote-reveal"><span class="eyebrow coral">LET’S HEAR EVERY VOICE</span><h1>${e(a.question)}</h1><div class="vote-results">${Object.values(
      teams,
    )
      .map(
        (t) =>
          `<article style="--team:${t.color}">${teamMark(t)}<h2>${t.name}</h2><p>${e(s.submissions[t.id]?.answer.choice || "No answer this time")}</p></article>`,
      )
      .join(
        "",
      )}</div><p class="stage-note">What do we notice? What could we learn from each other?</p></section>`;
  const t = teams[s.focusTeam],
    parts = responseParts(s.submissions[t.id]?.answer),
    part = parts[s.responsePage] || parts[0];
  return `<section class="response-stage" style="--team:${t.color}"><div class="response-stage-side">${teamMark(t)}<h2>${t.name}<br>Team</h2><span>${parts.length ? `${s.responsePage + 1} / ${parts.length}` : "Waiting for an idea"}</span></div><div><span class="eyebrow">${e(a.title)}</span><h1>${e({ choice: "Our choice", reason: "Our thinking", words: "What we would say", action: "What we would do", answer: "Our discovery" }[part?.key] || "A little time to think.")}</h1><blockquote>${e(part?.text || "This team has not sent an answer yet. Let’s invite them to share aloud.")}</blockquote></div></section>`;
}
export function team(st) {
  const s = st.session,
    a = s.activity,
    t = st.bootstrap.teams[st.team.teamId];
  if (s.status === "completed") return results(st, false);
  const sub = s.submissions[t.id],
    draft = st.draft || {},
    isOpen = s.phase === "discuss";
  return `<div class="controller-shell" style="--team:${t.color}">${header(`<span class="controller-team">${teamMark(t)}<b>${t.name}</b></span>${syncChip(st)}`)}<main class="controller-main">
 ${
   s.status === "lobby"
     ? `<section class="controller-wait"><img src="/assets/gratitude-garden.svg" alt="Children gathering in a gratitude garden"><span class="eyebrow">YOU’RE PART OF THE STORY</span><h1>Hello, ${t.name} Team.</h1><p>Gather close. Give every child a voice.<br>Your host will begin shortly.</p><div class="waiting-pill"><i></i> A little story is about to begin.</div></section>`
     : `<div class="controller-chapter"><span>0${a.chapter} · ${e(s.content.chapters[a.chapter - 1].label)}</span><small>${s.currentIndex + 1} / ${s.content.activities.length}</small></div><h1>${e(a.title)}</h1><div class="teacher-cue"><span>✦</span><p>${e(a.cue)}</p></div>
 <section class="controller-task"><span class="eyebrow">${a.teamPrompt ? `${t.name.toUpperCase()} TEAM’S CHALLENGE` : "OUR SCENE"}</span><p>${e(a.teamPrompt || a.body)}</p>${!a.teamPrompt ? `<h2>${e(a.question)}</h2>` : ""}</section>
 ${
   a.type === "info"
     ? `<div class="look-up"><span>${icon("book")}</span><h2>Look up. Join the story.</h2><p>No phone answer is needed for this scene.</p>${a.reference ? `<small>${e(a.reference)}</small>` : ""}</div>`
     : isOpen
       ? `<form id="answer-form" data-key="form-${a.id}-${s.epoch}" data-activity="${a.id}" data-epoch="${s.epoch}">${a.choices ? `<fieldset class="answer-choices"><legend class="sr-only">Your team’s choice</legend>${a.choices.map((c, i) => `<label class="answer-choice"><input type="radio" name="choice" value="${e(c)}" ${draft.choice === c ? "checked" : ""} required><span class="choice-letter">${String.fromCharCode(65 + i)}</span><span>${e(c)}</span></label>`).join("")}</fieldset>` : ""}${a.type === "vote-reason" ? textField("reason", a.reasonPrompt, draft.reason, 320) : ""}${(a.fields || []).map((f) => textField(f.id, f.label, draft[f.id], f.maxLength || 320)).join("")}<div class="submit-dock"><span id="draft-status" role="status">${sub ? "✓ Answer received · You can still edit" : "Draft stays on this device"}</span><button class="button primary wide" ${st.busy ? "disabled" : ""}>${st.busy ? "Sending your idea…" : sub ? "Update our answer" : "Send our answer"}</button></div></form>`
       : `<section class="answer-state"><span class="big-spark">✦</span><h2>${s.phase === "closed" ? "A moment to listen." : "Let’s look up together."}</h2><p>${s.phase === "closed" ? "Your host has closed answers. Your draft is kept on this device." : "Watch the projector and discover what the other teams think."}</p>${sub ? `<details><summary>Our submitted idea</summary>${answerHtml(sub.answer)}</details>` : ""}${a.revealText ? `<div class="controller-takeaway">${e(a.revealText)}</div>` : ""}</section>`
 }`
 }
 </main><footer class="controller-footer">${t.name} Team · Room ${s.roomCode}${s.rehearsal ? " · Rehearsal" : ""}</footer></div>`;
}
function textField(id, label, value, max) {
  return `<label class="field answer-text-field">${e(label)}<textarea name="${id}" maxlength="${max}" required placeholder="A few thoughtful words…" rows="3">${e(value || "")}</textarea><small>Up to ${max} characters. Short, clear ideas are welcome.</small></label>`;
}
export function leaderboardView(st) {
  const board = st.board,
    teams = st.bootstrap.teams;
  let prev = null,
    rank = 0;
  return `${header(link("Back to the story", "/", "text-button"))}<main class="results-main"><span class="eyebrow coral">SMALL CHOICES ADD UP</span><h1>Our journey together.</h1><p>Every point began with a thoughtful conversation.</p><div class="edition-tabs"><a class="${!st.legacy ? "active" : ""}" href="/?view=leaderboard">Thankfulness</a><a class="${st.legacy ? "active" : ""}" href="/?view=leaderboard&edition=legacy">Previous edition</a></div>${
    board.sessionsPlayed
      ? `<p class="soft-note">${board.sessionsPlayed} completed session${board.sessionsPlayed === 1 ? "" : "s"}</p><div class="leaderboard">${Object.entries(
          board.totals,
        )
          .sort((a, b) => b[1] - a[1])
          .map(([id, n], i) => {
            if (n !== prev) rank = i + 1;
            prev = n;
            return `<div style="--team:${teams[id].color}"><span class="rank">${rank}</span>${teamMark(teams[id])}<h2>${teams[id].name}<small>TEAM</small></h2><strong>${n}<small>POINTS</small></strong></div>`;
          })
          .join(
            "",
          )}</div><section class="history"><h2>Chapters we’ve shared.</h2>${board.recentResults.map((r) => `<article><span>${icon("book")}</span><div><strong>${e(r.theme || "Previous edition")}</strong><small>${dateLabel(r.completedAt)}</small></div><span>${Object.values(r.scores).reduce((a, b) => a + b, 0)} team points</span></article>`).join("")}</section>`
      : `<section class="empty-history"><img src="/assets/gratitude-garden.svg" alt="Children ready to grow in thankfulness"><h2>Our story is just beginning.</h2><p>No completed sessions yet.<br>There’s a place for every team on this journey.</p>${link("Begin a story", "/", "primary")}</section>`
  }<p class="soft-note">Rehearsals are excluded. Earlier editions are kept separately because scoring rules may differ.</p></main>`;
}
export function results(st, projectorMode) {
  const s = st.session,
    teams = st.bootstrap.teams;
  return `<div class="${projectorMode ? "projector-shell completed-projector" : "results-shell"}">${header(`${s.rehearsal ? '<span class="edition-label">REHEARSAL COMPLETE</span>' : ""}${projectorMode ? button("⛶", "fullscreen", "icon-button", 'aria-label="Full screen"') : link("Home", "/", "text-button")}`)}<main class="celebration"><div class="celebration-copy"><span class="eyebrow coral">OUR STORY DOESN’T END HERE</span><h1>Little choices.<br><em>Thankful hearts.</em></h1><p>${e(s.content.bigIdea)}</p><div class="completion-stamp">${icon("heart")}<span>${s.rehearsal ? "A beautiful practice run." : "Our Thankfulness story is complete."}<small>${s.rehearsal ? "No leaderboard changes." : "Results saved. Let your thanks become action this week."}</small></span></div>${scores(st, "final-scores")}${!projectorMode ? `<div class="hero-actions">${link("Our journey", "/?view=leaderboard", "primary")}${button("Save session recap", "download-recap", "outline")}</div>` : ""}</div><div class="celebration-art"><img src="/assets/gratitude-garden.svg" alt="Children sharing kindness in a garden">${
    s.unityAwarded
      ? `<div class="celebration-code"><span class="eyebrow">OUR GRATITUDE CODE</span>${Object.values(
          teams,
        )
          .map(
            (t) =>
              `<p style="--team:${t.color}">${teamMark(t)}${e(s.codeLines[t.id]?.answer.answer || "")}</p>`,
          )
          .join("")}</div>`
      : ""
  }</div></main></div>`;
}
export function guide(st) {
  return `${header(link("Back to the story", "/", "text-button"))}<main class="guide-main"><span class="eyebrow coral">A LITTLE HELP FOR THE GROWN-UPS</span><h1>Make room for<br>every voice.</h1><p class="guide-intro">One host. Four team teachers. A shared story about noticing God’s gifts, thanking others, and passing kindness on.</p><div class="guide-grid"><section><h2>Before children arrive</h2><ol><li>Create a rehearsal and try the host controls.</li><li>Open the projector in a separate window. Extend the laptop display and use full screen.</li><li>Give each teacher one team: Yellow (7), Blue (8–9), Red (10), Green (11–12).</li><li>Share the QR or room code. Begin when the teams are ready.</li></ol><h2>Lead the conversation</h2><p>The main button guides you through closing answers, revealing ideas, showing the takeaway and moving on. During long responses, choose the team and response page from the host desk. “More” lets you reopen or skip a scene.</p><p>On teacher phones, drafts stay on the device. Only a confirmed “Answer received” means the response reached the host. If a teacher needs a replacement phone, release that team from the host desk first.</p></section><section><h2>Points with a purpose</h2><p>The two warm-up dilemmas are unscored. The Lunch, Behind the Scenes, Bible Detective and Practise each offer 0, 5 or 10 points. Use the guidance beside each scene: reward age-appropriate understanding, care and a practical next step.</p><p>All four Gratitude Code contributions unlock 10 points per team. Maximum: 50 points. Reading speed and answer length never earn points.</p><h2>Care comes first</h2><p>Encourage fictional or general examples. If a child shares something personal or unsafe, listen privately and involve the appropriate trusted adult. Do not type personal disclosures into projected responses.</p><h2>Keep the story moving</h2><p>Aim for ${st.bootstrap.content.chapters.map((c) => `${c.label} ${c.minutes} min`).join(" · ")}, with a few minutes for joining and transitions. Short roleplays are welcome.</p></section></div><div class="guide-verse">“Notice. Give thanks. Pass it on.”<span>1 THESSALONIANS 5:18 · PARAPHRASE</span></div></main>`;
}
export function fatal(message) {
  return `${header()}<main class="error-main"><span class="eyebrow coral">LET’S FIND OUR WAY BACK</span><h1>A little pause<br>in the story.</h1><p>${e(message)}</p>${link("Return home", "/", "primary")}${button("Try again", "reload", "outline")}</main>`;
}
