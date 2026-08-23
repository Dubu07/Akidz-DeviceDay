import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

test("serves the app and synchronizes a four-team room", async (context) => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "akidz-smoke-"));
  const port = 42873;
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ["server.mjs"], {
    cwd: path.resolve(import.meta.dirname, ".."),
    env: {
      ...process.env,
      PORT: String(port),
      AKIDZ_DATA_FILE: path.join(temporaryDirectory, "test-data.json")
    },
    stdio: "ignore"
  });

  context.after(() => {
    child.kill();
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  });

  await waitForServer(`${base}/api/bootstrap`);
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Akidz Device Day/);

  const created = await call(base, "/api/sessions", { method: "POST", body: {} });
  assert.match(created.roomCode, /^\d{6}$/);

  const joined = {};
  for (const teamId of ["yellow", "blue", "red", "green"]) {
    joined[teamId] = await call(base, `/api/sessions/${created.roomCode}/join`, {
      method: "POST",
      body: { teamId }
    });
  }

  await call(base, `/api/sessions/${created.roomCode}/host`, {
    method: "POST",
    headers: { "x-host-key": created.hostKey },
    body: { action: "start" }
  });

  for (const teamId of Object.keys(joined)) {
    await call(base, `/api/sessions/${created.roomCode}/submit`, {
      method: "POST",
      body: {
        teamId,
        teamToken: joined[teamId].teamToken,
        activityId: "react-1",
        answer: { choice: "Loyal" }
      }
    });
  }

  const hidden = await call(base, `/api/sessions/${created.roomCode}`);
  assert.equal(Object.keys(hidden.submissions).length, 0);
  assert.equal(Object.values(hidden.connectedTeams).filter(Boolean).length, 4);

  const revealed = await call(base, `/api/sessions/${created.roomCode}/host`, {
    method: "POST",
    headers: { "x-host-key": created.hostKey },
    body: { action: "reveal" }
  });
  assert.equal(Object.keys(revealed.submissions).length, 4);
  assert.deepEqual(revealed.scores, { yellow: 2, blue: 2, red: 2, green: 2 });
});

async function waitForServer(url) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error("Local server did not start in time.");
}

async function call(base, route, options = {}) {
  const response = await fetch(`${base}${route}`, {
    method: options.method || "GET",
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || `Request failed with ${response.status}`);
  return result;
}
