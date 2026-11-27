import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import { thankfulnessSession } from "../content/thankfulness-session.mjs";
import { performHostAction } from "../lib/session-engine.mjs";
export function act(s, action, payload = {}) {
  return performHostAction(s, {
    action,
    payload,
    commandId: crypto.randomUUID(),
    expectedRevision: s.revision,
  });
}
export function answer(a) {
  const result = {};
  if (a.choices) result.choice = a.choices[0];
  if (a.type === "vote-reason")
    result.reason = "Stay beside Noah and kindly include him.";
  for (const f of a.fields || [])
    result[f.id] = "Notice kindness, say thank you, and help someone.";
  return result;
}
export function go(s, id) {
  act(s, "goto", {
    index: thankfulnessSession.activities.findIndex((a) => a.id === id),
    force: true,
  });
}
// D1-compatible async statement wrapper backed by real SQLite. Promise turns
// deliberately interleave reads to exercise compare-and-swap retries.
export function sqliteD1(legacy = null) {
  const db = new DatabaseSync(":memory:");
  db.exec(
    fs.readFileSync(
      new URL("../migrations/0001_initial.sql", import.meta.url),
      "utf8",
    ),
  );
  if (legacy)
    db.prepare("UPDATE app_state SET data = ?").run(
      JSON.stringify({ sessions: {}, results: [legacy] }),
    );
  db.exec(
    fs.readFileSync(
      new URL("../migrations/0002_storybook.sql", import.meta.url),
      "utf8",
    ),
  );
  return {
    db,
    prepare(sql) {
      const stmt = db.prepare(sql);
      let args = [];
      return {
        bind(...values) {
          args = values;
          return this;
        },
        async first() {
          return stmt.get(...args) || null;
        },
        async all() {
          return { results: stmt.all(...args) };
        },
        async run() {
          return { meta: { changes: Number(stmt.run(...args).changes) } };
        },
      };
    },
  };
}
