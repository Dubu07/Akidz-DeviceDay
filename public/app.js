const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const params = new URLSearchParams(location.search);
const view = params.get("view") || "home";
const roomCode = (params.get("room") || "").replace(/\D/g, "").slice(0, 6);

let bootstrap;
let lastFingerprint = "";
let pollTimer;

init().catch(showFatal);

async function init() {
  bootstrap = await api("/api/bootstrap");
  document.addEventListener("click", handleClick);
  document.addEventListener("submit", handleSubmit);

  if (view === "host") await initHost();
  else if (view === "projector") await initProjector();
  else if (view === "team") await initTeam();
  else if (view === "leaderboard") await renderLeaderboard();
  else renderHome();
}

function topbar(extra = "") {
  return `<header class="topbar">
    <a class="brand" href="/"><span class="brand-mark">A</span><span>AKIDZ DEVICE DAY</span></a>
    <div class="topbar-actions">${extra}</div>
  </header>`;
}

function renderHome() {
  app.innerHTML = `<div class="app-shell">
    ${topbar(`<a class="button ghost small" href="/?view=leaderboard">Leaderboard</a>`)}
    <main class="container">
      <section class="hero">
        <p class="eyebrow">First interactive session</p>
        <h1>Be Loyal</h1>
        <p class="lead">Stay faithful. Speak truth with love. Help others do what is right.</p>
      </section>
      <section class="grid two">
        <article class="card accent action-card">
          <div class="icon">🎛️</div><h2>Host a session</h2>
          <p class="muted">Create a new room and lead all five rounds.</p>
          <button class="button" data-action="create-session">Create Loyalty Room</button>
        </article>
        <article class="card action-card">
          <div class="icon">📱</div><h2>Join a room</h2>
          <p class="muted">For team teachers and the projector display.</p>
          <form id="room-form" class="stack" style="width:100%; margin-top:auto">
            <input class="input room-input" name="roomCode" inputmode="numeric" maxlength="6" placeholder="ROOM CODE" aria-label="Room code" required />
            <div class="grid two">
              <button class="button" name="destination" value="team">Join as Team</button>
              <button class="button secondary" name="destination" value="projector">Open Projector</button>
            </div>
          </form>
        </article>
      </section>
      <div class="spacer"></div>
      <section class="card flat center">
        <strong>React → Experience → Discover → Apply → Unite</strong>
        <p class="muted" style="margin:.5rem 0 0">One laptop, one projector and four teacher-controlled phones.</p>
      </section>
    </main>
  </div>`;
}

async function initHost() {
  if (!roomCode) return renderRoomError("A room code is required.");
  app.innerHTML = `<div class="loading">Opening host dashboard…</div>`;
  await pollHost();
  pollTimer = setInterval(() => pollHost(true), 1200);
}

async function pollHost(silent = false) {
  const key = localStorage.getItem(`akidz-host-${roomCode}`);
  if (!key) return renderRoomError("This browser does not have the host key for this room.");
  try {
    const session = await api(`/api/sessions/${roomCode}?audience=host`, { headers: { "x-host-key": key } });
    renderHost(session);
  } catch (error) {
    if (!silent) renderRoomError(error.message);
  }
}

function renderHost(session) {
  const activity = session.activity;
  const teams = bootstrap.teams;
  app.innerHTML = `<div class="app-shell">
    ${topbar(`<span class="status-pill">Room <span class="room-code">${session.roomCode}</span></span>
      <a class="button ghost small" target="_blank" href="/?view=projector&room=${session.roomCode}">Open Projector</a>`)}
    <main class="container">
      <div class="row between">
        <div><p class="eyebrow">Host dashboard</p><h2>${escapeHtml(session.content.theme)}</h2></div>
        <span class="status-pill ${session.submissionStatus}">${escapeHtml(session.status)} · ${escapeHtml(session.submissionStatus)}</span>
      </div>
      ${scoreboard(session.scores)}
      <div class="spacer"></div>
      ${session.status === "lobby" ? hostLobby(session, teams) : ""}
      ${session.status === "active" && activity ? hostActivity(session, activity, teams) : ""}
      ${session.status === "completed" ? completedPanel(session) : ""}
    </main>
  </div>`;
}

function hostLobby(session, teams) {
  return `<section class="card">
    <div class="row between"><div><p class="eyebrow">Waiting room</p><h2>Connect the four teams</h2></div>
      <button class="button success" data-host-action="start">Start Session</button></div>
    <p class="muted">Teachers open this website, choose “Join as Team,” and enter <strong>${session.roomCode}</strong>.</p>
    <div class="grid four">${Object.values(teams).map((team) => teamStatusCard(team, session.connectedTeams[team.id], true)).join("")}</div>
  </section>`;
}

function hostActivity(session, activity, teams) {
  const index = session.currentIndex + 1;
  const submissions = session.submissions || {};
  const manualMaximum = activity.manualPoints;
  return `<div class="grid two" style="align-items:start">
    <section class="card">
      <div class="round-strip"><span class="round-number">Round ${activity.round} · ${escapeHtml(activity.framework)}</span><span>${index}/${session.totalActivities}</span></div>
      ${activityContent(activity, "host")}
      ${session.revealed && activity.revealText ? `<div class="reveal-box"><strong>Teaching point</strong><p style="margin:.35rem 0 0">${escapeHtml(activity.revealText)}</p></div>` : ""}
    </section>
    <section class="stack">
      <div class="card">
        <div class="row between"><div><p class="eyebrow">Team responses</p><h3>${countTruthy(session.submittedTeams)}/4 submitted</h3></div>
          ${activity.type !== "info" ? `<span class="status-pill ${session.submissionStatus}">${session.submissionStatus}</span>` : ""}
        </div>
        ${activity.type === "info" ? `<p class="muted">This is a presentation screen. No team answer is required.</p>` :
          `<div class="submission-grid">${Object.values(teams).map((team) => hostSubmission(team, submissions[team.id], session, activity, manualMaximum)).join("")}</div>`}
      </div>
      <div class="card">
        <div class="row">
          <button class="button secondary" data-host-action="previous" ${session.currentIndex === 0 ? "disabled" : ""}>← Previous</button>
          ${activity.type !== "info" ? `<button class="button" data-host-action="${session.submissionStatus === "open" ? "close" : "open"}">${session.submissionStatus === "open" ? "Close Answers" : "Open Answers"}</button>
          <button class="button secondary" data-host-action="${session.revealed ? "hide" : "reveal"}">${session.revealed ? "Hide Answers" : "Reveal Answers"}</button>` : ""}
          ${activity.id === "unite-code" && !session.unityAwarded ? `<button class="button success" data-host-action="awardUnity">Complete Unity +10</button>` : ""}
          <button class="button" data-host-action="next" ${session.currentIndex >= session.totalActivities - 1 ? "disabled" : ""}>Next →</button>
        </div>
        ${session.currentIndex >= session.totalActivities - 1 ? `<div class="spacer"></div><button class="button danger wide" data-host-action="complete">Finish and Save Results</button>` : ""}
      </div>
    </section>
  </div>`;
}

function hostSubmission(team, submission, session, activity, manualMaximum) {
  const award = session.awards?.[activity.id]?.[team.id];
  return `<article class="submission ${submission ? "" : "pending"}" style="--team-color:${team.color}">
    <strong><span class="team-dot" style="--team-color:${team.color}"></span>${team.name}</strong>
    ${submission ? answerHtml(submission.answer) : `<p class="muted tiny" style="margin:.45rem 0 0">Waiting for answer…</p>`}
    ${manualMaximum && submission ? `<div class="score-buttons" aria-label="Award points">
      ${[0, 5, 10].filter((points) => points <= manualMaximum).map((points) => `<button class="score-button ${award === points ? "selected" : ""}" data-award-team="${team.id}" data-award-activity="${activity.id}" data-points="${points}">${points}</button>`).join("")}
    </div>` : award !== undefined ? `<p class="tiny muted" style="margin:.5rem 0 0">Awarded: ${award}</p>` : ""}
  </article>`;
}

async function initProjector() {
  if (!roomCode) return renderRoomError("A room code is required.");
  app.innerHTML = `<div class="loading">Connecting projector…</div>`;
  await pollProjector();
  pollTimer = setInterval(() => pollProjector(true), 1000);
}

async function pollProjector(silent = false) {
  try {
    const session = await api(`/api/sessions/${roomCode}`);
    const fingerprint = JSON.stringify(session);
    if (fingerprint !== lastFingerprint) {
      lastFingerprint = fingerprint;
      renderProjector(session);
    }
  } catch (error) {
    if (!silent) renderRoomError(error.message);
  }
}

function renderProjector(session) {
  const activity = session.activity;
  app.innerHTML = `<div class="projector">
    ${topbar(`<span class="room-code">ROOM ${session.roomCode}</span><button class="button ghost small" data-action="fullscreen">Full Screen</button>`)}
    <main class="projector-main">
      ${session.status === "lobby" ? projectorLobby(session) : ""}
      ${session.status === "active" && activity ? projectorActivity(session, activity) : ""}
      ${session.status === "completed" ? projectorCompleted(session) : ""}
    </main>
  </div>`;
}

function projectorLobby(session) {
  return `<section class="hero">
    <p class="eyebrow" style="color:var(--yellow)">Akidz Device Day</p>
    <h1>${escapeHtml(session.content.theme)}</h1>
    <p class="lead" style="color:#d7d3ee">${escapeHtml(session.content.subtitle)}</p>
  </section>
  <section class="activity-stage">
    <div class="center"><p class="eyebrow">Join with room code</p><div class="room-code" style="font-size:clamp(3rem,10vw,7rem)">${session.roomCode}</div></div>
    <div class="spacer"></div>
    <div class="grid four">${Object.values(bootstrap.teams).map((team) => teamStatusCard(team, session.connectedTeams[team.id])).join("")}</div>
  </section>`;
}

function projectorActivity(session, activity) {
  const showScores = activity.type === "info" || session.revealed;
  return `${showScores ? scoreboard(session.scores) : ""}
    <div class="round-strip"><span class="round-number">Round ${activity.round} · ${escapeHtml(activity.framework)}</span><span>${escapeHtml(activity.roundTitle)}</span></div>
    <section class="activity-stage">
      ${activityContent(activity, "projector")}
      ${activity.type !== "info" ? submissionProgress(session) : ""}
      ${session.revealed ? projectorResponses(session, activity) : ""}
      ${session.revealed && activity.revealText ? `<div class="reveal-box"><strong>What we discovered</strong><p style="margin:.35rem 0 0">${escapeHtml(activity.revealText)}</p></div>` : ""}
    </section>`;
}

function submissionProgress(session) {
  return `<div class="progress-dots">${Object.values(bootstrap.teams).map((team) => `<span class="progress-dot ${session.submittedTeams[team.id] ? "done" : ""}" style="--team-color:${team.color}" title="${team.name}"></span>`).join("")}</div>
    <p class="center muted" style="margin:0">${countTruthy(session.submittedTeams)}/4 teams ready</p>`;
}

function projectorResponses(session, activity) {
  if (activity.type === "info") return "";
  return `<div class="submission-grid" style="margin-top:1rem">${Object.values(bootstrap.teams).map((team) => {
    const submission = session.submissions?.[team.id];
    return `<article class="submission ${submission ? "" : "pending"}" style="--team-color:${team.color}">
      <strong><span class="team-dot" style="--team-color:${team.color}"></span>${team.name}</strong>
      ${submission ? answerHtml(submission.answer) : `<p class="muted">No answer submitted</p>`}
    </article>`;
  }).join("")}</div>`;
}

async function initTeam() {
  if (!roomCode) return renderRoomError("A room code is required.");
  const saved = findSavedTeam(roomCode);
  if (!saved) return renderTeamJoin();
  app.innerHTML = `<div class="loading">Connecting ${escapeHtml(bootstrap.teams[saved.teamId]?.name || "team")}…</div>`;
  await pollTeam(saved);
  pollTimer = setInterval(() => pollTeam(saved, true), 1200);
}

function renderTeamJoin() {
  app.innerHTML = `<div class="app-shell">
    ${topbar(`<span class="status-pill">Room <span class="room-code">${roomCode}</span></span>`)}
    <main class="container narrow">
      <section class="hero"><p class="eyebrow">Teacher controller</p><h1>Choose your team</h1><p class="lead">Only choose the colour assigned to your age group.</p></section>
      <form id="team-join-form" class="grid two">
        ${Object.values(bootstrap.teams).map((team) => `<button class="card team-card" style="--team-color:${team.color}; text-align:left" name="teamId" value="${team.id}">
          <h2><span class="team-dot" style="--team-color:${team.color}"></span>${team.name}</h2><p class="muted" style="margin:0">${team.age}</p>
        </button>`).join("")}
      </form>
    </main>
  </div>`;
}

async function pollTeam(saved, silent = false) {
  try {
    const session = await api(`/api/sessions/${roomCode}?audience=team&teamId=${saved.teamId}`, {
      headers: { "x-team-token": saved.teamToken }
    });
    const ownSubmission = session.activity ? session.submissions?.[saved.teamId] : null;
    const fingerprint = JSON.stringify({
      status: session.status,
      currentIndex: session.currentIndex,
      submissionStatus: session.submissionStatus,
      revealed: session.revealed,
      ownSubmittedAt: ownSubmission?.submittedAt,
      ownAward: session.scores?.[saved.teamId]
    });
    if (fingerprint !== lastFingerprint) {
      lastFingerprint = fingerprint;
      renderTeam(session, saved, ownSubmission);
    }
  } catch (error) {
    if (error.status === 403) {
      localStorage.removeItem(`akidz-team-${roomCode}`);
      clearInterval(pollTimer);
      renderTeamJoin();
    } else if (!silent) renderRoomError(error.message);
  }
}

function renderTeam(session, saved, ownSubmission) {
  const team = bootstrap.teams[saved.teamId];
  const activity = session.activity;
  app.innerHTML = `<div class="app-shell" style="--team-color:${team.color}">
    ${topbar(`<span class="status-pill"><span class="team-dot" style="--team-color:${team.color}"></span>${team.name} · ${team.age}</span>`)}
    <main class="container narrow">
      ${session.status === "lobby" ? `<section class="hero"><p class="eyebrow">You’re connected</p><h1>${team.name} Team</h1><p class="lead">Discuss every question with the children. Submit one answer for the whole team.</p></section><div class="card center"><h2>Waiting for the host…</h2><p class="muted">Keep this page open.</p></div>` : ""}
      ${session.status === "active" && activity ? teamActivity(session, activity, team, ownSubmission) : ""}
      ${session.status === "completed" ? `<section class="hero"><p class="eyebrow">Session complete</p><h1>${session.scores[team.id]} points</h1><p class="lead">Thank you for guiding the ${team.name} Team.</p><a class="button" href="/?view=leaderboard">View Leaderboard</a></section>` : ""}
    </main>
  </div>`;
}

function teamActivity(session, activity, team, ownSubmission) {
  const teamPrompt = activity.teamPrompts?.[team.id];
  const canSubmit = activity.type !== "info" && session.submissionStatus === "open";
  return `<section class="hero" style="padding-bottom:1rem"><p class="eyebrow">Round ${activity.round} · ${escapeHtml(activity.framework)}</p><h1 style="font-size:clamp(2rem,10vw,4rem)">${escapeHtml(activity.title)}</h1></section>
    <section class="card team-card" style="--team-color:${team.color}">
      ${teamPrompt ? `<div class="card flat" style="background:#f7f5fc"><p class="eyebrow">${team.name} Team question</p><div class="activity-question">${escapeHtml(teamPrompt)}</div></div>` : `<p class="activity-body">${escapeHtml(activity.body)}</p><div class="activity-question">${escapeHtml(activity.question || "Follow the projector and discuss together.")}</div>`}
      ${activity.type === "info" ? `<p class="muted">No submission is needed on this screen.</p>` :
        session.revealed ? `<div class="reveal-box"><strong>Answers revealed</strong><p style="margin:.35rem 0 0">Look at the projector and discuss what your team discovered.</p></div>` :
        teamForm(activity, ownSubmission?.answer, canSubmit)}
      ${ownSubmission && !session.revealed ? `<p class="center" style="margin:1rem 0 0"><span class="status-pill open">✓ Answer received${canSubmit ? " · You can still change it" : ""}</span></p>` : ""}
      ${!canSubmit && activity.type !== "info" && !session.revealed ? `<p class="center muted" style="margin:1rem 0 0">Submissions are currently closed.</p>` : ""}
    </section>`;
}

function teamForm(activity, existing = {}, enabled = true) {
  if (!enabled) return existing && Object.keys(existing).length ? answerHtml(existing) : "";
  if (["vote", "vote-reason"].includes(activity.type)) {
    return `<form id="answer-form">
      <div class="choice-list">${activity.choices.map((choice) => `<label class="choice"><input type="radio" name="choice" value="${escapeAttribute(choice)}" ${existing.choice === choice ? "checked" : ""} required><span>${escapeHtml(choice)}</span></label>`).join("")}</div>
      ${activity.type === "vote-reason" ? `<div class="field"><label for="reason">${escapeHtml(activity.reasonPrompt)}</label><textarea id="reason" name="reason" maxlength="500" required>${escapeHtml(existing.reason || "")}</textarea></div>` : ""}
      <button class="button wide" type="submit">${Object.keys(existing).length ? "Update Team Answer" : "Submit Team Answer"}</button>
    </form>`;
  }
  return `<form id="answer-form">${(activity.fields || []).map((field) => `<div class="field"><label for="${field.id}">${escapeHtml(field.label)}</label><textarea id="${field.id}" name="${field.id}" maxlength="700" required>${escapeHtml(existing[field.id] || "")}</textarea></div>`).join("")}<button class="button wide" type="submit">${Object.keys(existing).length ? "Update Team Answer" : "Submit Team Answer"}</button></form>`;
}

async function renderLeaderboard() {
  const board = await api("/api/leaderboard");
  const ranked = Object.entries(board.totals).sort((a, b) => b[1] - a[1]);
  app.innerHTML = `<div class="app-shell">
    ${topbar(`<a class="button ghost small" href="/">Home</a>`)}
    <main class="container narrow">
      <section class="hero"><p class="eyebrow">Saved results</p><h1>Akidz Leaderboard</h1><p class="lead">${board.sessionsPlayed} completed session${board.sessionsPlayed === 1 ? "" : "s"}</p></section>
      <section class="card" style="padding:0; overflow:hidden">
        ${ranked.map(([teamId, points], index) => {
          const team = bootstrap.teams[teamId];
          return `<div class="leaderboard-row"><span class="place">${index + 1}</span><strong><span class="team-dot" style="--team-color:${team.color}"></span>${team.name} Team</strong><span class="points">${points} pts</span></div>`;
        }).join("")}
      </section>
      ${board.recentResults.length ? `<div class="spacer"></div><section class="card"><h2>Recent sessions</h2>${board.recentResults.map((result) => `<div class="row between" style="padding:.65rem 0; border-bottom:1px solid var(--border)"><span><strong>${escapeHtml(result.theme)}</strong><br><span class="muted tiny">${new Date(result.completedAt).toLocaleString()}</span></span><span class="muted">Room ${result.roomCode}</span></div>`).join("")}</section>` : ""}
    </main>
  </div>`;
}

function projectorCompleted(session) {
  const ranked = Object.entries(session.scores).sort((a, b) => b[1] - a[1]);
  return `<section class="hero"><p class="eyebrow" style="color:var(--yellow)">Session complete</p><h1>Be Loyal</h1><p class="lead" style="color:#d7d3ee">A loyal friend stays, tells the truth with love, and helps you do what is right.</p></section>
    <section class="activity-stage"><p class="eyebrow center">Today’s results</p>${ranked.map(([teamId, points], index) => {
      const team = bootstrap.teams[teamId];
      return `<div class="leaderboard-row"><span class="place">${index + 1}</span><strong><span class="team-dot" style="--team-color:${team.color}"></span>${team.name} Team</strong><span class="points">${points} pts</span></div>`;
    }).join("")}</section>`;
}

function completedPanel(session) {
  return `<section class="card center"><p class="eyebrow">Results saved</p><h1 style="font-size:clamp(2rem,6vw,4rem)">Session Complete</h1>${scoreboard(session.scores)}<div class="spacer"></div><a class="button" href="/?view=leaderboard">Open Cumulative Leaderboard</a></section>`;
}

function activityContent(activity, audience) {
  return `<p class="eyebrow">${escapeHtml(activity.roundTitle)}</p><h2>${escapeHtml(activity.title)}</h2>
    <p class="activity-body">${escapeHtml(activity.body)}</p>
    ${activity.question ? `<div class="activity-question">${escapeHtml(activity.question)}</div>` : ""}
    ${activity.choices ? `<div class="choice-list">${activity.choices.map((choice) => `<div class="choice">${escapeHtml(choice)}</div>`).join("")}</div>` : ""}
    ${activity.bullets ? `<ul class="activity-body">${activity.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>` : ""}
    ${activity.reference ? `<p class="muted"><strong>${escapeHtml(activity.reference)}</strong></p>` : ""}
    ${activity.teamPrompts && audience === "host" ? `<div class="stack">${Object.entries(activity.teamPrompts).map(([teamId, prompt]) => {
      const team = bootstrap.teams[teamId];
      return `<div class="choice" style="border-color:${team.color}"><strong>${team.name}:</strong> ${escapeHtml(prompt)}</div>`;
    }).join("")}</div>` : ""}`;
}

function answerHtml(answer) {
  if (!answer) return "";
  if (answer.choice) return `<p class="answer-text"><strong>${escapeHtml(answer.choice)}</strong>${answer.reason ? `<br><span class="muted">${escapeHtml(answer.reason)}</span>` : ""}</p>`;
  return `<div>${Object.entries(answer).map(([, value]) => `<p class="answer-text">${escapeHtml(value)}</p>`).join("")}</div>`;
}

function scoreboard(scores) {
  return `<div class="scoreboard">${Object.values(bootstrap.teams).map((team) => `<div class="score" style="--team-color:${team.color}"><span>${team.name}</span><strong>${scores[team.id] || 0}</strong></div>`).join("")}</div>`;
}

function teamStatusCard(team, connected, hostControls = false) {
  return `<article class="card flat team-card ${connected ? "connected" : "disconnected"}" style="--team-color:${team.color}"><h3><span class="team-dot" style="--team-color:${team.color}"></span>${team.name}</h3><p class="muted" style="margin:0">${team.age}</p>${connected && hostControls ? `<button class="button secondary small" style="margin-top:.7rem" data-release-team="${team.id}">Release</button>` : ""}</article>`;
}

async function handleClick(event) {
  const create = event.target.closest("[data-action='create-session']");
  if (create) {
    create.disabled = true;
    try {
      const created = await api("/api/sessions", { method: "POST", body: {} });
      localStorage.setItem(`akidz-host-${created.roomCode}`, created.hostKey);
      location.href = `/?view=host&room=${created.roomCode}`;
    } catch (error) {
      create.disabled = false;
      notify(error.message, true);
    }
    return;
  }

  if (event.target.closest("[data-action='fullscreen']")) {
    document.documentElement.requestFullscreen?.();
    return;
  }

  const hostButton = event.target.closest("[data-host-action]");
  if (hostButton) {
    const action = hostButton.dataset.hostAction;
    if (action === "complete" && !confirm("Finish this session and save the results?")) return;
    await hostAction(action);
    return;
  }

  const award = event.target.closest("[data-award-team]");
  if (award) {
    await hostAction("award", {
      activityId: award.dataset.awardActivity,
      teamId: award.dataset.awardTeam,
      points: Number(award.dataset.points)
    });
    return;
  }

  const release = event.target.closest("[data-release-team]");
  if (release && confirm(`Release the ${release.dataset.releaseTeam} team controller?`)) {
    await hostAction("releaseTeam", { teamId: release.dataset.releaseTeam });
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const submitter = event.submitter;

  if (form.id === "room-form") {
    const data = new FormData(form);
    const code = String(data.get("roomCode") || "").replace(/\D/g, "").slice(0, 6);
    if (code.length !== 6) return notify("Enter the six-digit room code.", true);
    const destination = submitter?.value || "team";
    location.href = `/?view=${destination}&room=${code}`;
    return;
  }

  if (form.id === "team-join-form") {
    const teamId = submitter?.value;
    try {
      const joined = await api(`/api/sessions/${roomCode}/join`, { method: "POST", body: { teamId } });
      const saved = { teamId: joined.teamId, teamToken: joined.teamToken };
      localStorage.setItem(`akidz-team-${roomCode}`, JSON.stringify(saved));
      lastFingerprint = "";
      await pollTeam(saved);
      pollTimer = setInterval(() => pollTeam(saved, true), 1200);
    } catch (error) {
      notify(error.message, true);
    }
    return;
  }

  if (form.id === "answer-form") {
    const saved = findSavedTeam(roomCode);
    const session = await api(`/api/sessions/${roomCode}?audience=team&teamId=${saved.teamId}`, { headers: { "x-team-token": saved.teamToken } });
    const activity = session.activity;
    const formData = new FormData(form);
    const answer = {};
    if (["vote", "vote-reason"].includes(activity.type)) {
      answer.choice = formData.get("choice");
      if (activity.type === "vote-reason") answer.reason = formData.get("reason");
    } else {
      for (const field of activity.fields || []) answer[field.id] = formData.get(field.id);
    }
    try {
      await api(`/api/sessions/${roomCode}/submit`, {
        method: "POST",
        body: { teamId: saved.teamId, teamToken: saved.teamToken, activityId: activity.id, answer }
      });
      lastFingerprint = "";
      notify("Team answer received.");
      await pollTeam(saved);
    } catch (error) {
      notify(error.message, true);
    }
  }
}

async function hostAction(action, payload = {}) {
  const key = localStorage.getItem(`akidz-host-${roomCode}`);
  try {
    await api(`/api/sessions/${roomCode}/host`, {
      method: "POST",
      headers: { "x-host-key": key },
      body: { action, payload }
    });
    await pollHost();
  } catch (error) {
    notify(error.message, true);
  }
}

function findSavedTeam(code) {
  try { return JSON.parse(localStorage.getItem(`akidz-team-${code}`)); }
  catch { return null; }
}

async function api(url, options = {}) {
  const request = { method: options.method || "GET", headers: { ...(options.headers || {}) } };
  if (options.body !== undefined) {
    request.headers["content-type"] = "application/json";
    request.body = JSON.stringify(options.body);
  }
  const response = await fetch(url, request);
  let result;
  try { result = await response.json(); }
  catch { result = {}; }
  if (!response.ok) {
    const error = new Error(result.error || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return result;
}

function renderRoomError(message) {
  clearInterval(pollTimer);
  app.innerHTML = `<div class="app-shell">${topbar()}<main class="container narrow"><section class="hero"><p class="eyebrow">Unable to connect</p><h1>Room unavailable</h1><p class="lead">${escapeHtml(message)}</p><div class="spacer"></div><a class="button" href="/">Return Home</a></section></main></div>`;
}

function showFatal(error) {
  console.error(error);
  app.innerHTML = `<div class="loading">The application could not start: ${escapeHtml(error.message)}</div>`;
}

function notify(message, isError = false) {
  toast.textContent = message;
  toast.className = `toast show${isError ? " error" : ""}`;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => { toast.className = "toast"; }, 2600);
}

function countTruthy(record) { return Object.values(record || {}).filter(Boolean).length; }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]); }
function escapeAttribute(value) { return escapeHtml(value); }
