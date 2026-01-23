import fs from "fs";
import os from "os";
import path from "path";

const DEFAULT_DB_DIR = path.join(os.homedir(), ".idea-forge");
const DEFAULT_DB_PATH = path.join(DEFAULT_DB_DIR, "ideas.db");

export function getDbPath(): string {
  return process.env.IDEA_FORGE_DB || DEFAULT_DB_PATH;
}

export function ensureDbDir(): void {
  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
