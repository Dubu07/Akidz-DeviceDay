import {
  TEAMS,
  thankfulnessSession,
  getActivity,
  publicContent,
} from "../content/thankfulness-session.mjs";
export const TEAM_IDS = Object.keys(TEAMS);
export function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}
export function randomToken() {
  return (
    crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().slice(0, 8)
  );
}
export function createSession({ rehearsal = false } = {}) {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return {
    id: crypto.randomUUID(),
    roomCode: String(100000 + (n[0] % 900000)),
    hostKey: randomToken(),
    templateId: thankfulnessSession.id,
    rehearsal,
    status: "lobby",
    currentIndex: -1,
    phase: "story",
    revision: 0,
    epoch: 0,
    commandIds: [],
    teams: {},
    submissions: {},
    awards: {},
    published: [],
    focusTeam: "yellow",
    responsePage: 0,
    unityAwarded: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null,
  };
}
export function verifyHost(s, key) {
  if (!key || key !== s.hostKey)
    throw httpError(
      403,
      "This browser does not have host access. Open your saved host link in the original browser.",
    );
}
export function verifyTeam(s, teamId, token) {
  if (!TEAM_IDS.includes(teamId) || !token || s.teams[teamId]?.token !== token)
    throw httpError(
      403,
      "This team connection has been released. Please join again.",
    );
}
export function joinTeam(s, id, token) {
  if (s.status === "completed")
    throw httpError(409, "This session has finished.");
  if (!TEAM_IDS.includes(id)) throw httpError(400, "Choose a valid team.");
  if (s.teams[id] && s.teams[id].token !== token)
    throw httpError(
      409,
      "That team already has a controller. Ask the host to release it if needed.",
    );
  s.teams[id] ||= { token: randomToken(), joinedAt: new Date().toISOString() };
  s.teams[id].lastSeenAt = new Date().toISOString();
  touch(s);
  return { teamId: id, teamToken: s.teams[id].token };
}
export function currentActivity(s) {
  return thankfulnessSession.activities[s.currentIndex] || null;
}
function touch(s) {
  s.updatedAt = new Date().toISOString();
}
function requireActive(s) {
  if (s.status !== "active") throw httpError(409, "Start the session first.");
}
function requireInteractive(s) {
  requireActive(s);
  if (currentActivity(s)?.type === "info")
    throw httpError(409, "This scene has no answer form.");
}
function prepare(s) {
  s.phase = currentActivity(s)?.type === "info" ? "story" : "discuss";
  s.epoch += 1;
  s.responsePage = 0;
  s.focusTeam = "yellow";
}
export function sessionScores(s, publicOnly = false) {
  const scores = Object.fromEntries(TEAM_IDS.map((id) => [id, 0]));
  for (const [activityId, values] of Object.entries(s.awards)) {
    if (publicOnly && !s.published.includes(activityId)) continue;
    for (const id of TEAM_IDS) scores[id] += values[id] || 0;
  }
  return scores;
}
export function answerPages(answer = {}) {
  const chunks = [];
  for (const [key, raw] of Object.entries(answer)) {
    const words = String(raw).split(/\s+/);
    let text = "";
    for (const word of words) {
      // Split oversized tokens too; each page is bounded for a projector.
      for (let i = 0; i < word.length; i += 120) {
        const part = word.slice(i, i + 120);
        if (text.length + part.length + 1 > 210) {
          chunks.push({ key, text });
          text = "";
        }
        text += (text ? " " : "") + part;
      }
    }
    if (text) chunks.push({ key, text });
  }
  return chunks;
}
export function submitAnswer(s, teamId, token, activityId, epoch, answer) {
  verifyTeam(s, teamId, token);
  requireInteractive(s);
  const a = currentActivity(s);
  if (a.id !== activityId || s.epoch !== epoch)
    throw httpError(
      409,
      "The activity changed. Your draft is kept; review the current question before sending.",
    );
  if (s.phase !== "discuss")
    throw httpError(409, "Answers are closed. Your draft is kept.");
  if (!answer || typeof answer !== "object" || Array.isArray(answer))
    throw httpError(400, "An answer is required.");
  const clean = (v, max) => {
    if (typeof v !== "string")
      throw httpError(400, "Please complete every answer field.");
    const t = v.replace(/\s+/g, " ").trim();
    if (!t || t.length > max)
      throw httpError(400, `Use between 1 and ${max} characters per answer.`);
    return t;
  };
  const normalized = {};
  if (a.choices) {
    if (!a.choices.includes(answer.choice))
      throw httpError(400, "Choose one of the available answers.");
    normalized.choice = answer.choice;
  }
  if (a.type === "vote-reason") normalized.reason = clean(answer.reason, 320);
  for (const field of a.fields || [])
    normalized[field.id] = clean(answer[field.id], field.maxLength || 320);
  s.submissions[a.id] ||= {};
  s.submissions[a.id][teamId] = {
    answer: normalized,
    submittedAt: new Date().toISOString(),
  };
  // Revised answers require fresh human assessment, never retain stale points.
  if (s.awards[a.id]) delete s.awards[a.id][teamId];
  if (a.unityPoints && s.unityAwarded) {
    s.unityAwarded = false;
    delete s.awards[a.id];
  }
  s.teams[teamId].lastSeenAt = new Date().toISOString();
  touch(s);
  return s.submissions[a.id][teamId];
}
export function outstanding(s) {
  const a = currentActivity(s);
  if (!a || a.type === "info") return [];
  const subs = s.submissions[a.id] || {};
  const result = [];
  if (TEAM_IDS.some((id) => !subs[id]))
    result.push("Some teams have not answered.");
  if (
    a.manualPoints &&
    TEAM_IDS.some((id) => subs[id] && s.awards[a.id]?.[id] === undefined)
  )
    result.push("Some answers have not been scored.");
  if (a.unityPoints && !s.unityAwarded)
    result.push("The shared Gratitude Code award is not complete.");
  return result;
}
export function performHostAction(
  s,
  { action, payload = {}, commandId, expectedRevision },
) {
  if (
    typeof commandId !== "string" ||
    commandId.length < 8 ||
    commandId.length > 80
  )
    throw httpError(400, "A command ID is required.");
  if (s.commandIds.includes(commandId)) return s;
  if (expectedRevision !== s.revision)
    throw httpError(
      409,
      "The host view changed. Review the latest state and try again.",
    );
  if (s.status === "completed")
    throw httpError(409, "Completed sessions cannot be changed.");
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    throw httpError(400, "A command payload must be an object.");
  const a = currentActivity(s);
  switch (action) {
    case "start":
      if (s.status !== "lobby")
        throw httpError(409, "This room has already started.");
      s.status = "active";
      s.currentIndex = 0;
      prepare(s);
      break;
    case "next":
    case "previous":
    case "goto": {
      requireActive(s);
      if (action !== "previous" && outstanding(s).length && !payload.force)
        throw httpError(409, `${outstanding(s).join(" ")} Confirm to move on.`);
      const index =
        action === "next"
          ? s.currentIndex + 1
          : action === "previous"
            ? s.currentIndex - 1
            : payload.index;
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= thankfulnessSession.activities.length
      )
        throw httpError(400, "That scene is not available.");
      s.currentIndex = index;
      prepare(s);
      break;
    }
    case "open":
      requireInteractive(s);
      s.phase = "discuss";
      s.epoch += 1;
      break;
    case "close":
      requireInteractive(s);
      if (s.phase !== "discuss")
        throw httpError(409, "Answers are already closed.");
      s.phase = "closed";
      break;
    case "reveal":
      requireInteractive(s);
      s.phase = "reveal";
      s.responsePage = 0;
      s.published = [...new Set([...s.published, a.id])];
      break;
    case "takeaway":
      requireInteractive(s);
      s.phase = "takeaway";
      s.published = [...new Set([...s.published, a.id])];
      break;
    case "focus": {
      requireInteractive(s);
      if (s.phase !== "reveal")
        throw httpError(409, "Reveal the answers first.");
      if (!TEAM_IDS.includes(payload.teamId))
        throw httpError(400, "Unknown team.");
      const pages = answerPages(s.submissions[a.id]?.[payload.teamId]?.answer);
      const page = payload.page ?? 0;
      if (
        !Number.isInteger(page) ||
        page < 0 ||
        page >= Math.max(1, pages.length)
      )
        throw httpError(400, "Unknown response page.");
      s.focusTeam = payload.teamId;
      s.responsePage = page;
      break;
    }
    case "award": {
      requireInteractive(s);
      if (
        !a.manualPoints ||
        !s.submissions[a.id]?.[payload.teamId] ||
        !TEAM_IDS.includes(payload.teamId)
      )
        throw httpError(
          400,
          "A submitted response is required for this award.",
        );
      if (![0, 5, 10].includes(payload.points))
        throw httpError(400, "Choose 0, 5, or 10 points.");
      s.awards[a.id] ||= {};
      s.awards[a.id][payload.teamId] = payload.points;
      break;
    }
    case "awardUnity": {
      requireInteractive(s);
      if (!a.unityPoints || TEAM_IDS.some((id) => !s.submissions[a.id]?.[id]))
        throw httpError(409, "All four teams must contribute a line first.");
      s.awards[a.id] = Object.fromEntries(
        TEAM_IDS.map((id) => [id, a.unityPoints]),
      );
      s.unityAwarded = true;
      s.published = [...new Set([...s.published, a.id])];
      s.phase = "reveal";
      break;
    }
    case "releaseTeam":
      if (!TEAM_IDS.includes(payload.teamId))
        throw httpError(400, "Unknown team.");
      delete s.teams[payload.teamId];
      break;
    case "demo": {
      requireInteractive(s);
      if (!s.rehearsal)
        throw httpError(403, "Sample answers are available only in rehearsal.");
      for (const id of TEAM_IDS) {
        const joined = joinTeam(s, id, s.teams[id]?.token);
        if (s.phase !== "discuss") {
          s.phase = "discuss";
          s.epoch += 1;
        }
        const answer = {};
        if (a.choices)
          answer.choice = a.choices[id === "red" ? a.choices.length - 1 : 0];
        if (a.type === "vote-reason")
          answer.reason =
            "Someone took time to prepare the food. We can thank them and help wash up.";
        for (const f of a.fields || [])
          answer[f.id] =
            a.id === "code"
              ? {
                  yellow:
                    "We notice God’s gifts when we pause and look around.",
                  blue: "We say a specific thank you by naming someone’s kindness.",
                  red: "We turn thanks into action by helping without being asked.",
                  green:
                    "Even on difficult days, we can bring God our honest feelings and thanks.",
                }[id]
              : f.id === "words"
                ? "Thank you for helping us. May we help tidy the tables?"
                : "Notice the effort, say a specific thank you, and offer to help.";
        submitAnswer(s, id, joined.teamToken, a.id, s.epoch, answer);
      }
      break;
    }
    case "complete":
      requireActive(s);
      if (s.currentIndex !== thankfulnessSession.activities.length - 1)
        throw httpError(409, "Reach the closing scene before finishing.");
      if (
        !payload.force &&
        thankfulnessSession.activities.some(
          (x) =>
            x.manualPoints &&
            Object.keys(s.submissions[x.id] || {}).some(
              (id) => s.awards[x.id]?.[id] === undefined,
            ),
        )
      )
        throw httpError(
          409,
          "Some submitted answers are not scored. Confirm to finish anyway.",
        );
      s.status = "completed";
      s.phase = "complete";
      s.completedAt = new Date().toISOString();
      s.published = thankfulnessSession.activities.map((x) => x.id);
      break;
    default:
      throw httpError(400, "Unknown host action.");
  }
  s.commandIds.push(commandId);
  s.commandIds = s.commandIds.slice(-100);
  s.revision += 1;
  touch(s);
  return s;
}
export function publicSession(s, audience = "public", teamId = null) {
  const a = currentActivity(s);
  const show = ["reveal", "takeaway", "complete"].includes(s.phase);
  let activity = null;
  if (a) {
    // Allowlist visible fields. Answer keys never leave the server.
    const {
      id,
      chapter,
      type,
      title,
      body,
      question,
      image,
      choices,
      fields,
      reasonPrompt,
      cue,
      minutes,
      reference,
      manualPoints,
      unityPoints,
    } = a;
    activity = {
      id,
      chapter,
      type,
      title,
      body,
      question,
      image,
      choices,
      fields,
      reasonPrompt,
      cue,
      minutes,
      reference,
      manualPoints,
      unityPoints,
    };
    if (audience === "host")
      Object.assign(activity, {
        hostNotes: a.hostNotes,
        revealText: a.revealText,
        teamPrompts: a.teamPrompts,
      });
    else {
      if (show) activity.revealText = a.revealText;
      if (audience === "team") activity.teamPrompt = a.teamPrompts?.[teamId];
    }
  }
  const subs = s.submissions[a?.id] || {};
  const visible =
    audience === "host" || show
      ? subs
      : audience === "team" && subs[teamId]
        ? { [teamId]: subs[teamId] }
        : {};
  return {
    id: s.id,
    roomCode: s.roomCode,
    status: s.status,
    rehearsal: s.rehearsal,
    currentIndex: s.currentIndex,
    phase: s.phase,
    revision: s.revision,
    epoch: s.epoch,
    activity,
    content: publicContent(),
    teams: Object.fromEntries(
      TEAM_IDS.map((id) => [
        id,
        {
          claimed: !!s.teams[id],
          online:
            !!s.teams[id] &&
            Date.now() - Date.parse(s.teams[id].lastSeenAt) < 45000,
        },
      ]),
    ),
    submittedTeams: Object.fromEntries(TEAM_IDS.map((id) => [id, !!subs[id]])),
    submissions: visible,
    awards: audience === "host" ? s.awards : undefined,
    scores: sessionScores(s, audience !== "host"),
    focusTeam: s.focusTeam,
    responsePage: s.responsePage,
    unityAwarded: s.unityAwarded,
    codeLines:
      s.unityAwarded || (audience === "host" && s.status === "completed")
        ? s.submissions.code || {}
        : {},
    outstanding: audience === "host" ? outstanding(s) : undefined,
    completedAt: s.completedAt,
  };
}
export function sessionResult(s) {
  return {
    sessionId: s.id,
    roomCode: s.roomCode,
    templateId: s.templateId,
    theme:
      s.templateId === thankfulnessSession.id
        ? thankfulnessSession.theme
        : "Be Loyal",
    scores: sessionScores(s),
    completedAt: s.completedAt,
  };
}
export function leaderboard(results) {
  const totals = Object.fromEntries(TEAM_IDS.map((id) => [id, 0]));
  for (const r of results)
    for (const id of TEAM_IDS) totals[id] += Number(r.scores?.[id]) || 0;
  return {
    totals,
    sessionsPlayed: results.length,
    recentResults: [...results]
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
      .slice(0, 20),
  };
}
