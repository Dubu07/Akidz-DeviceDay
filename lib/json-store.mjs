import fs from "node:fs";
import path from "node:path";
import { emptyData } from "./session-engine.mjs";

export class JsonStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = this.load();
  }

  load() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!fs.existsSync(this.filePath)) return emptyData();
    try {
      const parsed = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
      return {
        sessions: parsed.sessions || {},
        results: Array.isArray(parsed.results) ? parsed.results : []
      };
    } catch (error) {
      throw new Error(`Could not read local data at ${this.filePath}: ${error.message}`);
    }
  }

  save() {
    const temporaryPath = `${this.filePath}.${process.pid}.tmp`;
    fs.writeFileSync(temporaryPath, JSON.stringify(this.data, null, 2), "utf8");
    fs.renameSync(temporaryPath, this.filePath);
  }
}
