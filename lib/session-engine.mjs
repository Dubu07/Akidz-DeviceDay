import crypto from "node:crypto";
import { TEAMS, loyaltySession, getActivity } from "../content/loyalty-session.mjs";

const TEAM_IDS = Object.keys(TEAMS);

export function emptyData() {
  return { sessions: {}, results: [] };
}

export function createSession(data, now = new Date()) {
  let roomCode;
  do {
    roomCode = String(crypto.randomInt(100000, 999999));
  } while (data.sessions[roomCode]);

  const hostKey = crypto.randomBytes(18).toString("base64url");
  const session = {
    id: crypto.randomUUID(),
    roomCode,
    templateId: loyaltySession.id,
    status: "lobby",
    currentIndex: -1,
    submissionStatus: "closed",
    revealed: false,
    hostKey,
    teams: {},
    submissions: {},
    awards: {},
    unityAwarded: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: null
  };
  data.sessions[roomCode] = session;
  return session;
}

export function joinTeam(session, teamId, existingToken) {
  if (!TEAM_IDS.includes(teamId)) throw httpError(400, "Unknown team.");
  const claimed = session.teams[teamId];
  if (claimed && existingToken === claimed.token) return claimed;
  if (claimed) throw httpError(409, `${TEAMS[teamId].name} Team is already connected.`);

  const team = {
    teamId,
    token: crypto.randomBytes(16).toString("base64url"),
    joinedAt: new Date().toISOString()
  };
  session.teams[teamId] = team;
  touch(session);
  return team;
}

export function releaseTeam(session, teamId) {
  if (!TEAM_IDS.includes(teamId)) throw httpError(400, "Unknown team.");
  delete session.teams[teamId];
  touch(session);
}

export function verifyHost(session, hostKey) {
  if (!hostKey || hostKey !== session.hostKey) throw httpError(403, "Host access is required.");
}

export function verifyTeam(session, teamId, token) {
  if (!TEAM_IDS.includes(teamId) || !session.teams[teamId] || session.teams[teamId].token !== token) {
    throw httpError(403, "This team controller is no longer connected.");
  }
}

export function currentActivity(session) {
  if (session.currentIndex < 0) return null;
  return loyaltySession.activities[session.currentIndex] || null;
}

export function performHostAction(data, session, action, payload = {}) {
  switch (action) {
    case "start":
      if (session.status === "completed") throw httpError(409, "This session is already completed.");
      session.status = "active";
      session.currentIndex = Math.max(session.currentIndex, 0);
      prepareActivity(session);
      break;
    case "next":
      requireActive(session);
      if (session.currentIndex < loyaltySession.activities.length - 1) {
        session.currentIndex += 1;
        prepareActivity(session);
      }
      break;
    case "previous":
      requireActive(session);
      if (session.currentIndex > 0) {
        session.currentIndex -= 1;
        prepareActivity(session);
      }
      break;
    case "open":
      requireInteractive(session);
      session.submissionStatus = "open";
      session.revealed = false;
      break;
    case "close":
      requireInteractive(session);
      session.submissionStatus = "closed";
      break;
    case "reveal":
      requireInteractive(session);
      session.submissionStatus = "closed";
      session.revealed = true;
      break;
    case "hide":
      session.revealed = false;
      break;
    case "award":
      setAward(session, payload.activityId, payload.teamId, payload.points);
      break;
    case "awardUnity":
      awardUnity(session);
      break;
    case "releaseTeam":
      releaseTeam(session, payload.teamId);
      break;
    case "complete":
      completeSession(data, session);
      break;
    default:
      throw httpError(400, "Unknown host action.");
  }
  touch(session);
  return session;
}

function prepareActivity(session, resetReveal = true) {
  const activity = currentActivity(session);
  if (!activity) return;
  session.submissionStatus = activity.type === "info" ? "closed" : "open";
  if (resetReveal) session.revealed = false;
}

function requireActive(session) {
  if (session.status !== "active") throw httpError(409, "Start the session first.");
}

function requireInteractive(session) {
  requireActive(session);
  if (currentActivity(session)?.type === "info") throw httpError(409, "This screen does not collect submissions.");
}

export function submitAnswer(session, teamId, token, activityId, answer) {
  verifyTeam(session, teamId, token);
  const activity = currentActivity(session);
  if (!activity || activity.id !== activityId) throw httpError(409, "This activity is no longer active.");
  if (activity.type === "info") throw httpError(400, "This activity does not collect an answer.");
  if (session.submissionStatus !== "open") throw httpError(409, "Submissions are closed.");

  const normalized = normalizeAnswer(activity, answer);
  session.submissions[activityId] ||= {};
  session.submissions[activityId][teamId] = {
    teamId,
    answer: normalized,
    submittedAt: new Date().toISOString()
  };

  if (activity.autoPoints) {
    const points = normalized.choice === activity.correctChoice ? activity.autoPoints : 0;
    setAward(session, activityId, teamId, points, activity.autoPoints);
  }
  touch(session);
  return session.submissions[activityId][teamId];
}

function normalizeAnswer(activity, answer) {
  if (!answer || typeof answer !== "object") throw httpError(400, "An answer is required.");
  if (["vote", "vote-reason"].includes(activity.type)) {
    const choice = String(answer.choice || "").trim();
    if (!activity.choices.includes(choice)) throw httpError(400, "Select one of the available choices.");
    const normalized = { choice };
    if (activity.type === "vote-reason") {
      const reason = cleanText(answer.reason, 500);
      if (!reason) throw httpError(400, "Add your team’s reason.");
      normalized.reason = reason;
    }
    return normalized;
  }

  const values = {};
  for (const field of activity.fields || []) {
    const value = cleanText(answer[field.id], 700);
    if (!value) throw httpError(400, `Complete: ${field.label}`);
    values[field.id] = value;
  }
  return values;
}

function cleanText(value, maxLength) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function setAward(session, activityId, teamId, points, maximum) {
  const activity = getActivity(activityId);
  if (!activity) throw httpError(400, "Unknown activity.");
  if (!TEAM_IDS.includes(teamId)) throw httpError(400, "Unknown team.");
  const allowedMaximum = maximum ?? activity.manualPoints ?? activity.autoPoints ?? 0;
  const numericPoints = Number(points);
  if (!Number.isFinite(numericPoints) || numericPoints < 0 || numericPoints > allowedMaximum) {
    throw httpError(400, `Points must be between 0 and ${allowedMaximum}.`);
  }
  session.awards[activityId] ||= {};
  session.awards[activityId][teamId] = numericPoints;
}

function awardUnity(session) {
  const activity = getActivity("unite-code");
  const submissions = session.submissions[activity.id] || {};
  if (!TEAM_IDS.every((teamId) => submissions[teamId])) {
    throw httpError(409, "All four teams must contribute before completing the Unity Challenge.");
  }
  for (const teamId of TEAM_IDS) setAward(session, activity.id, teamId, activity.unityPoints, activity.unityPoints);
  session.unityAwarded = true;
  session.revealed = true;
  session.submissionStatus = "closed";
}

export function sessionScores(session) {
  const scores = Object.fromEntries(TEAM_IDS.map((teamId) => [teamId, 0]));
  for (const activityAwards of Object.values(session.awards)) {
    for (const [teamId, points] of Object.entries(activityAwards)) {
      if (teamId in scores) scores[teamId] += Number(points) || 0;
    }
  }
  return scores;
}

export function completeSession(data, session) {
  if (session.status === "completed") return;
  const scores = sessionScores(session);
  session.status = "completed";
  session.submissionStatus = "closed";
  session.revealed = true;
  session.completedAt = new Date().toISOString();
  data.results.push({
    sessionId: session.id,
    roomCode: session.roomCode,
    templateId: session.templateId,
    theme: loyaltySession.theme,
    scores,
    completedAt: session.completedAt
  });
}

export function leaderboard(data) {
  const totals = Object.fromEntries(TEAM_IDS.map((teamId) => [teamId, 0]));
  for (const result of data.results) {
    for (const teamId of TEAM_IDS) totals[teamId] += Number(result.scores?.[teamId]) || 0;
  }
  return {
    totals,
    sessionsPlayed: data.results.length,
    recentResults: [...data.results].reverse().slice(0, 10)
  };
}

export function publicSession(session, audience = "public", audienceTeamId = null) {
  const activity = currentActivity(session);
  const submissions = activity ? session.submissions[activity.id] || {} : {};
  let visibleSubmissions = {};
  if (session.revealed || audience === "host") visibleSubmissions = submissions;
  else if (audience === "team" && audienceTeamId && submissions[audienceTeamId]) {
    visibleSubmissions = { [audienceTeamId]: submissions[audienceTeamId] };
  }
  const connectedTeams = Object.fromEntries(
    TEAM_IDS.map((teamId) => [teamId, Boolean(session.teams[teamId])])
  );

  return {
    id: session.id,
    roomCode: session.roomCode,
    status: session.status,
    currentIndex: session.currentIndex,
    totalActivities: loyaltySession.activities.length,
    submissionStatus: session.submissionStatus,
    revealed: session.revealed,
    connectedTeams,
    submittedTeams: Object.fromEntries(TEAM_IDS.map((teamId) => [teamId, Boolean(submissions[teamId])])),
    submissions: visibleSubmissions,
    awards: audience === "host" ? session.awards : undefined,
    scores: sessionScores(session),
    unityAwarded: session.unityAwarded,
    activity,
    content: {
      theme: loyaltySession.theme,
      subtitle: loyaltySession.subtitle,
      duration: loyaltySession.duration,
      mainVerse: loyaltySession.mainVerse,
      bigIdea: loyaltySession.bigIdea
    },
    updatedAt: session.updatedAt,
    completedAt: session.completedAt
  };
}

function touch(session) {
  session.updatedAt = new Date().toISOString();
}

export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
