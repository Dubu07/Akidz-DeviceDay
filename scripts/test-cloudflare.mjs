import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
const root = path.resolve(import.meta.dirname, "..");
const cli = path.join(root, "node_modules/wrangler/wrangler-dist/cli.js");
fs.mkdirSync(path.join(root, ".wrangler"), { recursive: true });
const state = fs.mkdtempSync(path.join(root, ".wrangler/smoke-"));
const base = "http://127.0.0.1:4186";
let child,
  exitCode = 1;
try {
  const migration = spawnSync(
    process.execPath,
    [
      cli,
      "d1",
      "migrations",
      "apply",
      "akidz-device-day",
      "--local",
      "--persist-to",
      state,
    ],
    { cwd: root, stdio: "inherit" },
  );
  if (migration.status !== 0) throw new Error("Local D1 migration failed.");
  child = spawn(
    process.execPath,
    [
      cli,
      "dev",
      "--local",
      "--ip",
      "127.0.0.1",
      "--port",
      "4186",
      "--inspector-port",
      "9235",
      "--persist-to",
      state,
      "--var",
      "HOST_CODE:test-facilitator",
    ],
    { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
  );
  let logs = "";
  child.stdout.on("data", (d) => (logs += d));
  child.stderr.on("data", (d) => (logs += d));
  let ready = false;
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch(base + "/api/bootstrap")).ok) {
        ready = true;
        break;
      }
    } catch {}
    if (child.exitCode !== null) break;
    await delay(100);
  }
  if (!ready) throw new Error("Local Worker did not start.\n" + logs);
  const result = spawnSync(
    process.execPath,
    ["--test", "test/http-smoke.test.mjs"],
    {
      cwd: root,
      stdio: "inherit",
      env: { ...process.env, AKIDZ_TEST_BASE: base },
    },
  );
  exitCode = result.status ?? 1;
} catch (error) {
  console.error(error.message);
} finally {
  if (child && child.exitCode === null) {
    child.kill();
    await Promise.race([
      new Promise((r) => child.once("exit", r)),
      delay(2000),
    ]);
  }
  fs.rmSync(state, { recursive: true, force: true });
}
process.exit(exitCode);
