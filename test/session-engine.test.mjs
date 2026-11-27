import test from "node:test";
import assert from "node:assert/strict";
import {
  createSession,
  joinTeam,
  submitAnswer,
  publicSession,
  sessionScores,
  answerPages,
  performHostAction,
  TEAM_IDS,
} from "../lib/session-engine.mjs";
import {
  thankfulnessSession,
  publicContent,
} from "../content/thankfulness-session.mjs";
import { act, answer, go } from "./helpers.mjs";
function setup() {
  const s = createSession();
  const teams = Object.fromEntries(TEAM_IDS.map((id) => [id, joinTeam(s, id)]));
  act(s, "start");
  return { s, teams };
}
function submitAll(s, teams) {
  const a = thankfulnessSession.activities[s.currentIndex];
  for (const id of TEAM_IDS)
    submitAnswer(s, id, teams[id].teamToken, a.id, s.epoch, answer(a));
}
test("host commands are idempotent and reject a stale host revision", () => {
  const s = createSession();
  const cmd = {
    action: "start",
    commandId: crypto.randomUUID(),
    expectedRevision: 0,
  };
  performHostAction(s, cmd);
  performHostAction(s, cmd);
  assert.equal(s.revision, 1);
  assert.equal(s.currentIndex, 0);
  assert.throws(
    () => performHostAction(s, { ...cmd, commandId: crypto.randomUUID() }),
    { status: 409 },
  );
});
test("answer and host keys never leak before reveal; teams see only their own answer", () => {
  const { s, teams } = setup();
  go(s, "lunch");
  submitAll(s, teams);
  act(s, "award", { teamId: "yellow", points: 10 });
  const pub = publicSession(s);
  assert.deepEqual(pub.submissions, {});
  assert.equal(pub.scores.yellow, 0);
  assert.equal(publicSession(s, "host").scores.yellow, 10);
  assert.equal(
    Object.keys(publicSession(s, "team", "yellow").submissions).length,
    1,
  );
  assert.equal(pub.activity.revealText, undefined);
  const serialized = JSON.stringify([pub, publicContent()]);
  for (const secret of [
    s.hostKey,
    teams.yellow.teamToken,
    "correctChoice",
    "hostNotes",
    "teamPrompts",
  ])
    assert.ok(!serialized.includes(secret));
  act(s, "reveal");
  assert.equal(publicSession(s).scores.yellow, 10);
  assert.equal(Object.keys(publicSession(s).submissions).length, 4);
});
test("stale activity, reopened epoch, closed answers, invalid token and oversize text are rejected", () => {
  const { s, teams } = setup();
  go(s, "overlooked");
  const a = thankfulnessSession.activities[s.currentIndex],
    epoch = s.epoch;
  const send = (
    id = "overlooked",
    ep = s.epoch,
    body = answer(a),
    token = teams.yellow.teamToken,
  ) => submitAnswer(s, "yellow", token, id, ep, body);
  assert.throws(() => send("lunch"), { status: 409 });
  assert.throws(() => send("overlooked", epoch, answer(a), "wrong"), {
    status: 403,
  });
  assert.throws(
    () =>
      send("overlooked", epoch, { action: "x".repeat(321), words: "hello" }),
    { status: 400 },
  );
  act(s, "close");
  assert.throws(() => send(), { status: 409 });
  act(s, "open");
  assert.throws(() => send("overlooked", epoch), { status: 409 });
  send();
  assert.ok(s.submissions.overlooked.yellow);
});
test("revising an answer clears its award and a released controller cannot submit", () => {
  const { s, teams } = setup();
  go(s, "overlooked");
  submitAll(s, teams);
  act(s, "award", { teamId: "yellow", points: 10 });
  submitAll(s, teams);
  assert.equal(sessionScores(s).yellow, 0);
  act(s, "releaseTeam", { teamId: "yellow" });
  assert.throws(
    () =>
      submitAnswer(
        s,
        "yellow",
        teams.yellow.teamToken,
        "overlooked",
        s.epoch,
        answer(thankfulnessSession.activities[s.currentIndex]),
      ),
    { status: 403 },
  );
  assert.ok(s.submissions.overlooked.yellow);
  const replacement = joinTeam(s, "yellow");
  assert.notEqual(replacement.teamToken, teams.yellow.teamToken);
});
test("full live session reaches 50 per team, requires all four unity contributions, and locks completion", () => {
  const { s, teams } = setup();
  for (const a of thankfulnessSession.activities) {
    go(s, a.id);
    if (a.type === "info") continue;
    if (a.unityPoints)
      assert.throws(() => act(s, "awardUnity"), { status: 409 });
    submitAll(s, teams);
    if (a.manualPoints)
      for (const id of TEAM_IDS) act(s, "award", { teamId: id, points: 10 });
    if (a.unityPoints) act(s, "awardUnity");
    else {
      act(s, "close");
      act(s, "reveal");
      act(s, "takeaway");
    }
  }
  act(s, "complete");
  assert.deepEqual(sessionScores(s), {
    yellow: 50,
    blue: 50,
    red: 50,
    green: 50,
  });
  assert.equal(s.status, "completed");
  assert.throws(() => act(s, "previous"), { status: 409 });
  assert.throws(() => joinTeam(s, "yellow"), { status: 409 });
});
test("demo answers are rehearsal-only, unity revisions invalidate the shared award", () => {
  const { s } = setup();
  go(s, "code");
  assert.throws(() => act(s, "demo"), { status: 403 });
  s.rehearsal = true;
  act(s, "demo");
  act(s, "awardUnity");
  assert.equal(s.unityAwarded, true);
  act(s, "open");
  submitAnswer(s, "yellow", s.teams.yellow.token, "code", s.epoch, {
    answer: "We notice God’s gifts.",
  });
  assert.equal(s.unityAwarded, false);
  assert.equal(sessionScores(s).green, 0);
});
test("missing scores require explicit skip; long response pages remain bounded", () => {
  const { s, teams } = setup();
  go(s, "lunch");
  submitAll(s, teams);
  assert.throws(() => act(s, "next"), { status: 409 });
  go(s, "closing");
  assert.throws(() => act(s, "complete"), { status: 409 });
  act(s, "complete", { force: true });
  for (const p of answerPages({
    action: "a".repeat(320),
    words: "a short phrase ".repeat(22),
  }))
    assert.ok(p.text.length > 0 && p.text.length <= 210);
});
