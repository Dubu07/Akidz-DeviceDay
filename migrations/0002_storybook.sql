-- Additive migration: keep the original app_state table intact for rollback.
CREATE TABLE IF NOT EXISTS akidz_sessions (
  room_code TEXT PRIMARY KEY,
  version INTEGER NOT NULL DEFAULT 0,
  data TEXT NOT NULL CHECK (length(data) <= 200000),
  completed_at TEXT,
  rehearsal INTEGER NOT NULL DEFAULT 0,
  result TEXT
);
CREATE INDEX IF NOT EXISTS akidz_completed ON akidz_sessions(completed_at, rehearsal);
CREATE TABLE IF NOT EXISTS akidz_legacy_results (session_id TEXT PRIMARY KEY, result TEXT NOT NULL);
INSERT OR IGNORE INTO akidz_legacy_results(session_id, result)
SELECT json_extract(value, '$.sessionId'), value
FROM app_state, json_each(app_state.data, '$.results')
WHERE json_extract(value, '$.sessionId') IS NOT NULL;
CREATE TABLE IF NOT EXISTS akidz_rate_limits (key TEXT PRIMARY KEY, bucket INTEGER NOT NULL, count INTEGER NOT NULL);
