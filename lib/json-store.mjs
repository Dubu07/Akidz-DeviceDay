import fs from "node:fs";
import path from "node:path";
import { httpError, sessionResult } from "./session-engine.mjs";
import { thankfulnessSession } from "../content/thankfulness-session.mjs";
export class JsonStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.queue = Promise.resolve();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    this.data = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, "utf8"))
      : { sessions: {}, results: [] };
    this.data.sessions ||= {};
    this.data.results ||= [];
  }
  async getSession(code) {
    const s = this.data.sessions[code];
    if (!s) throw httpError(404, "Room not found. Check the six-digit code.");
    if (s.templateId !== thankfulnessSession.id)
      throw httpError(
        410,
        "This room belongs to a previous lesson. Create a new Thankfulness room.",
      );
    return structuredClone(s);
  }
  enqueue(fn) {
    const op = this.queue.then(fn);
    this.queue = op.catch(() => {});
    return op;
  }
  save(data) {
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, this.filePath);
    this.data = data;
  }
  async create(s) {
    return this.enqueue(() => {
      if (this.data.sessions[s.roomCode]) return false;
      const d = structuredClone(this.data);
      d.sessions[s.roomCode] = s;
      this.save(d);
      return true;
    });
  }
  async updateSession(code, mutator) {
    return this.enqueue(async () => {
      const s = await this.getSession(code);
      const result = await mutator(s);
      if (new TextEncoder().encode(JSON.stringify(s)).length > 200000)
        throw httpError(413, "Room storage limit reached.");
      const d = structuredClone(this.data);
      d.sessions[code] = s;
      this.save(d);
      return result;
    });
  }
  async results(legacy = false) {
    const completed = Object.values(this.data.sessions).filter(
      (s) => s.status === "completed" && !s.rehearsal && s.awards,
    );
    return legacy
      ? [
          ...this.data.results,
          ...completed
            .filter((s) => s.templateId !== thankfulnessSession.id)
            .map(sessionResult),
        ]
      : completed
          .filter((s) => s.templateId === thankfulnessSession.id)
          .map(sessionResult);
  }
  async allowAttempt(key, limit, windowSeconds) {
    // Local-only limit; the deployed Worker uses atomic D1 buckets.
    this.buckets ||= new Map();
    const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
    const item = this.buckets.get(key);
    const count = item?.bucket === bucket ? item.count + 1 : 1;
    this.buckets.set(key, { bucket, count });
    return count <= limit;
  }
}
