import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { JsonStore } from "../lib/json-store.mjs";
import { D1Store } from "../lib/d1-store.mjs";
import {
  createSession,
  joinTeam,
  submitAnswer,
  TEAM_IDS,
} from "../lib/session-engine.mjs";
import { loyaltySession } from "../content/loyalty-session.mjs";
import { act, answer, go, sqliteD1 } from "./helpers.mjs";
for (const kind of ["JSON", "D1"])
  test(`${kind}: simultaneous teams, atomic host commands, rollback, completed results and rehearsal isolation`, async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "akidz-store-"));
    const d1 = kind === "D1" ? sqliteD1() : null;
    const store = d1
      ? new D1Store(d1)
      : new JsonStore(path.join(dir, "data.json"));
    t.after(() => {
      d1?.db.close();
      fs.rmSync(dir, { recursive: true, force: true });
    });
    const s = createSession();
    assert.equal(await store.create(s), true);
    assert.equal(await store.create(s), false);
    const teams = await Promise.all(
      TEAM_IDS.map((id) =>
        store.updateSession(s.roomCode, (s) => joinTeam(s, id)),
      ),
    );
    await store.updateSession(s.roomCode, (s) => {
      act(s, "start");
      go(s, "pressure");
    });
    const before = await store.getSession(s.roomCode);
    await Promise.all(
      teams.map((team) =>
        store.updateSession(s.roomCode, (s) =>
          submitAnswer(
            s,
            team.teamId,
            team.teamToken,
            "pressure",
            before.epoch,
            answer(loyaltySession.activities[s.currentIndex]),
          ),
        ),
      ),
    );
    assert.equal(
      Object.keys((await store.getSession(s.roomCode)).submissions.pressure)
        .length,
      4,
    );
    await assert.rejects(
      store.updateSession(s.roomCode, (s) => {
        s.phase = "broken";
        throw new Error("abort");
      }),
    );
    assert.equal((await store.getSession(s.roomCode)).phase, "discuss");
    const settled = await Promise.allSettled(
      [1, 2].map(() =>
        store.updateSession(s.roomCode, (s) => {
          if (s.revision !== before.revision)
            throw Object.assign(new Error("stale"), { status: 409 });
          act(s, "close");
        }),
      ),
    );
    assert.equal(settled.filter((x) => x.status === "fulfilled").length, 1);
    await store.updateSession(s.roomCode, (s) => {
      go(s, "closing");
      act(s, "complete", { force: true });
    });
    assert.equal((await store.results()).length, 1);
    assert.ok((await store.results())[0].completedAt);
    const rehearsal = createSession({ rehearsal: true });
    await store.create(rehearsal);
    await store.updateSession(rehearsal.roomCode, (s) => {
      act(s, "start");
      go(s, "closing");
      act(s, "complete");
    });
    assert.equal((await store.results()).length, 1);
    assert.deepEqual(
      await Promise.all([1, 2, 3].map(() => store.allowAttempt("one", 2, 60))),
      [true, true, false],
    );
  });
test("additive migration preserves original data and imports legacy scores separately", async () => {
  const legacy = {
    sessionId: "old-1",
    completedAt: "2026-08-01T00:00:00.000Z",
    scores: { yellow: 99 },
  };
  const d1 = sqliteD1(legacy),
    store = new D1Store(d1);
  assert.deepEqual(await store.results(true), [legacy]);
  assert.deepEqual(await store.results(), []);
  assert.equal(
    JSON.parse(d1.db.prepare("SELECT data FROM app_state").get().data)
      .results[0].sessionId,
    "old-1",
  );
  d1.db.close();
});
test("JSON failed disk save does not publish uncommitted changes", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "akidz-disk-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const store = new JsonStore(path.join(dir, "data.json"));
  const s = createSession();
  await store.create(s);
  const save = store.save;
  store.save = () => {
    throw new Error("disk failure");
  };
  await assert.rejects(store.updateSession(s.roomCode, (s) => act(s, "start")));
  assert.equal((await store.getSession(s.roomCode)).status, "lobby");
  store.save = save;
  await store.updateSession(s.roomCode, (s) => act(s, "start"));
  assert.equal((await store.getSession(s.roomCode)).status, "active");
});
