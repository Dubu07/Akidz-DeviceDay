import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { thankfulnessSession } from "../content/thankfulness-session.mjs";
import { answer } from "./helpers.mjs";
test("HTTP: facilitator access, four-team full lifecycle, published scores and immutable results", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "akidz-http-"));
  const port = 42873;
  const base = process.env.AKIDZ_TEST_BASE || `http://127.0.0.1:${port}`;
  if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname))
    throw new Error("Smoke tests must target a local disposable database.");
  const child = process.env.AKIDZ_TEST_BASE
    ? null
    : spawn(process.execPath, ["server.mjs"], {
        cwd: path.resolve(import.meta.dirname, ".."),
        env: {
          ...process.env,
          PORT: String(port),
          HOST_CODE: "test-facilitator",
          AKIDZ_DATA_FILE: path.join(dir, "data.json"),
        },
        stdio: "ignore",
      });
  t.after(() => {
    child?.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base + "/api/bootstrap")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 50));
  }
  assert.ok(ready);
  async function call(route, body, headers = {}, status = 200) {
    const r = await fetch(base + route, {
      method: body === undefined ? "GET" : "POST",
      headers: { "content-type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await r.json();
    assert.equal(r.status, status, JSON.stringify(data));
    return data;
  }
  assert.match(await (await fetch(base)).text(), /Thankfulness/);
  for (const asset of [
    "/app.js",
    "/styles.css",
    "/assets/gratitude-garden.svg",
    "/assets/everyday-thanks.svg",
    "/assets/one-returned.svg",
    "/assets/fonts/fredoka-latin-600-normal.woff2",
    "/vendor/qrcode.js",
  ])
    assert.equal((await fetch(base + asset)).status, 200, asset);
  assert.equal((await call("/api/bootstrap")).hostCodeRequired, true);
  await call("/api/sessions", { hostCode: "wrong" }, {}, 403);
  await call(
    "/api/sessions",
    { hostCode: "test-facilitator" },
    { origin: "https://wrong.test" },
    403,
  );
  const created = await call(
    "/api/sessions",
    { hostCode: "test-facilitator" },
    {},
    201,
  );
  const route = `/api/sessions/${created.roomCode}`;
  const host = { "x-host-key": created.hostKey };
  await call(route + "?audience=host", undefined, {}, 403);
  const teams = await Promise.all(
    ["yellow", "blue", "red", "green"].map((teamId) =>
      call(route + "/join", { teamId }),
    ),
  );
  await call(route + "/join", { teamId: "yellow" }, {}, 409);
  let session = await call(route + "?audience=host", undefined, host);
  async function cmd(action, payload = {}) {
    const body = {
      action,
      payload,
      commandId: crypto.randomUUID(),
      expectedRevision: session.revision,
    };
    session = await call(route + "/host", body, host);
    return body;
  }
  const start = await cmd("start");
  await call(route + "/host", start, host);
  assert.equal((await call(route)).currentIndex, 0);
  for (const a of thankfulnessSession.activities) {
    assert.equal(session.activity.id, a.id);
    if (a.type !== "info") {
      await Promise.all(
        teams.map((team) =>
          call(route + "/submit", {
            ...team,
            activityId: a.id,
            epoch: session.epoch,
            answer: answer(a),
          }),
        ),
      );
      const hidden = await call(route);
      assert.deepEqual(hidden.submissions, {});
      if (a.manualPoints)
        for (const team of teams)
          await cmd("award", { teamId: team.teamId, points: 10 });
      if (a.unityPoints) await cmd("awardUnity");
      else {
        await cmd("close");
        await cmd("reveal");
        assert.equal(Object.keys((await call(route)).submissions).length, 4);
        await cmd("takeaway");
      }
    }
    if (a !== thankfulnessSession.activities.at(-1)) await cmd("next");
  }
  await cmd("complete");
  assert.equal(session.scores.yellow, 50);
  const board = await call("/api/leaderboard");
  assert.equal(board.sessionsPlayed, 1);
  assert.equal(board.totals.green, 50);
  await call(
    route + "/host",
    {
      action: "previous",
      commandId: crypto.randomUUID(),
      expectedRevision: session.revision,
    },
    host,
    409,
  );
  const result = await call(route);
  assert.equal(result.status, "completed");
  assert.equal(Object.keys(result.codeLines).length, 4);
  assert.ok(!JSON.stringify(result).includes(created.hostKey));
});
