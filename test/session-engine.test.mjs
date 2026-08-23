import test from "node:test";
import assert from "node:assert/strict";
import {
  completeSession,
  createSession,
  emptyData,
  joinTeam,
  leaderboard,
  performHostAction,
  publicSession,
  sessionScores,
  submitAnswer
} from "../lib/session-engine.mjs";

test("creates a six-digit room and protects duplicate team claims", () => {
  const data = emptyData();
  const session = createSession(data);
  assert.match(session.roomCode, /^\d{6}$/);
  const joined = joinTeam(session, "yellow");
  assert.equal(joined.teamId, "yellow");
  assert.throws(() => joinTeam(session, "yellow"), /already connected/);
  assert.equal(joinTeam(session, "yellow", joined.token).token, joined.token);
});

test("runs an objective vote and hides answers until reveal", () => {
  const data = emptyData();
  const session = createSession(data);
  const yellow = joinTeam(session, "yellow");
  performHostAction(data, session, "start");

  submitAnswer(session, "yellow", yellow.token, "react-1", { choice: "Loyal" });
  assert.equal(sessionScores(session).yellow, 2);
  assert.deepEqual(publicSession(session).submissions, {});

  performHostAction(data, session, "reveal");
  assert.equal(publicSession(session).submissions.yellow.answer.choice, "Loyal");
});

test("supports manual awards and saves one leaderboard result", () => {
  const data = emptyData();
  const session = createSession(data);
  performHostAction(data, session, "start");
  performHostAction(data, session, "award", { activityId: "experience-3", teamId: "red", points: 10 });
  assert.equal(sessionScores(session).red, 10);

  completeSession(data, session);
  completeSession(data, session);
  assert.equal(data.results.length, 1);
  assert.equal(leaderboard(data).totals.red, 10);
});

test("requires every team contribution before awarding unity points", () => {
  const data = emptyData();
  const session = createSession(data);
  const joined = {};
  for (const teamId of ["yellow", "blue", "red", "green"]) joined[teamId] = joinTeam(session, teamId);
  performHostAction(data, session, "start");

  while (session.currentIndex < 12) performHostAction(data, session, "next");
  assert.equal(session.currentIndex, 12);
  assert.equal(session.submissionStatus, "open");
  assert.throws(() => performHostAction(data, session, "awardUnity"), /All four teams/);

  for (const teamId of Object.keys(joined)) {
    submitAnswer(session, teamId, joined[teamId].token, "unite-code", { answer: `${teamId} contribution` });
  }
  performHostAction(data, session, "awardUnity");
  assert.deepEqual(sessionScores(session), { yellow: 10, blue: 10, red: 10, green: 10 });
});
