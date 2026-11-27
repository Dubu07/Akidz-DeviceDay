import { httpError, sessionResult } from "./session-engine.mjs";
import { thankfulnessSession } from "../content/thankfulness-session.mjs";

function readCurrentSession(data) {
  const session = JSON.parse(data);
  if (session.templateId !== thankfulnessSession.id)
    throw httpError(
      410,
      "This room belongs to a previous lesson. Create a new Thankfulness room.",
    );
  return session;
}

export class D1Store {
  constructor(database) {
    this.database = database;
  }
  async getSession(code) {
    const row = await this.database
      .prepare("SELECT data FROM akidz_sessions WHERE room_code = ?")
      .bind(code)
      .first();
    if (!row)
      throw httpError(
        404,
        "Room not found. Check the code, or create a new room for this edition.",
      );
    return readCurrentSession(row.data);
  }
  async create(s) {
    const result = await this.database
      .prepare(
        "INSERT OR IGNORE INTO akidz_sessions (room_code, version, data, completed_at, rehearsal, result) VALUES (?, 0, ?, NULL, ?, NULL)",
      )
      .bind(s.roomCode, JSON.stringify(s), s.rehearsal ? 1 : 0)
      .run();
    return Number(result.meta.changes) === 1;
  }
  async updateSession(code, mutator) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const row = await this.database
        .prepare("SELECT version, data FROM akidz_sessions WHERE room_code = ?")
        .bind(code)
        .first();
      if (!row) throw httpError(404, "Room not found.");
      const s = readCurrentSession(row.data);
      const result = await mutator(s);
      const data = JSON.stringify(s);
      if (new TextEncoder().encode(data).length > 200000)
        throw httpError(413, "Room storage limit reached.");
      // One compare-and-swap atomically writes the final snapshot AND result projection.
      const saved = await this.database
        .prepare(
          "UPDATE akidz_sessions SET version = version + 1, data = ?, completed_at = ?, result = ? WHERE room_code = ? AND version = ?",
        )
        .bind(
          data,
          s.completedAt,
          s.status === "completed" ? JSON.stringify(sessionResult(s)) : null,
          code,
          row.version,
        )
        .run();
      if (Number(saved.meta.changes) === 1) return result;
    }
    throw httpError(
      503,
      "Several changes arrived together. Please try again; your draft is kept.",
    );
  }
  async results(legacy = false) {
    const { results } = await this.database
      .prepare(
        legacy
          ? "SELECT result FROM akidz_legacy_results"
          : "SELECT result FROM akidz_sessions WHERE completed_at IS NOT NULL AND rehearsal = 0",
      )
      .all();
    const saved = results.map((r) => JSON.parse(r.result));
    if (!legacy)
      return saved.filter((r) => r.templateId === thankfulnessSession.id);
    const previous = await this.database
      .prepare(
        "SELECT result FROM akidz_sessions WHERE completed_at IS NOT NULL AND rehearsal = 0",
      )
      .all();
    return [
      ...saved,
      ...previous.results
        .map((r) => JSON.parse(r.result))
        .filter((r) => r.templateId !== thankfulnessSession.id),
    ];
  }
  async allowAttempt(key, limit, windowSeconds) {
    const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
    const row = await this.database
      .prepare(
        "INSERT INTO akidz_rate_limits (key, bucket, count) VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET count = CASE WHEN bucket = excluded.bucket THEN count + 1 ELSE 1 END, bucket = excluded.bucket RETURNING count",
      )
      .bind(key, bucket)
      .first();
    return Number(row.count) <= limit;
  }
}
