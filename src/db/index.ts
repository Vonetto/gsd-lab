import { randomUUID } from "crypto";
import Database from "better-sqlite3";
import { ensureDbDir, getDbPath } from "../utils/paths";
import { Idea, IdeaInput, normalizeTags, tagsFromStorage, tagsToStorage, validateIdeaInput } from "../core/idea";
import { runMigrations } from "./migrate";

let db: Database.Database | null = null;

function calculateScoreLocal(input: IdeaInput): number {
  return Number(((input.reach * input.impact * input.confidence) / input.effort).toFixed(2));
}

export function initDb(): Database.Database {
  if (db) return db;
  ensureDbDir();
  db = new Database(getDbPath());
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  runMigrations(db);
  return db;
}

function rowToIdea(row: any): Idea {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? null,
    tags: tagsFromStorage(row.tags_json),
    reach: row.reach,
    impact: row.impact,
    confidence: row.confidence,
    effort: row.effort,
    score: row.score,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createIdea(input: IdeaInput): Idea {
  validateIdeaInput(input);
  const dbConn = initDb();
  const now = new Date().toISOString();
  const tags = normalizeTags(input.tags);
  const score = calculateScoreLocal({ ...input, tags });
  const id = randomUUID();

  dbConn
    .prepare(
      "INSERT INTO ideas (id, title, description, tags_json, reach, impact, confidence, effort, score, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      id,
      input.title.trim(),
      input.description ?? null,
      tagsToStorage(tags),
      input.reach,
      input.impact,
      input.confidence,
      input.effort,
      score,
      now,
      now
    );

  const row = dbConn.prepare("SELECT * FROM ideas WHERE id = ?").get(id);
  return rowToIdea(row);
}

export function listIdeas(): Idea[] {
  const dbConn = initDb();
  const rows = dbConn.prepare("SELECT * FROM ideas ORDER BY score DESC, updated_at DESC").all();
  return rows.map(rowToIdea);
}

export function getIdeaById(id: string): Idea | null {
  const dbConn = initDb();
  const row = dbConn.prepare("SELECT * FROM ideas WHERE id = ?").get(id);
  return row ? rowToIdea(row) : null;
}

export function updateIdea(id: string, patch: Partial<IdeaInput>): Idea | null {
  const existing = getIdeaById(id);
  if (!existing) return null;

  const updated: IdeaInput = {
    title: patch.title ?? existing.title,
    description: patch.description ?? existing.description ?? null,
    tags: patch.tags ?? existing.tags,
    reach: patch.reach ?? existing.reach,
    impact: patch.impact ?? existing.impact,
    confidence: patch.confidence ?? existing.confidence,
    effort: patch.effort ?? existing.effort,
  };

  validateIdeaInput(updated);
  const tags = normalizeTags(updated.tags);
  const score = calculateScoreLocal({ ...updated, tags });
  const now = new Date().toISOString();

  const dbConn = initDb();
  dbConn
    .prepare(
      "UPDATE ideas SET title = ?, description = ?, tags_json = ?, reach = ?, impact = ?, confidence = ?, effort = ?, score = ?, updated_at = ? WHERE id = ?"
    )
    .run(
      updated.title.trim(),
      updated.description ?? null,
      tagsToStorage(tags),
      updated.reach,
      updated.impact,
      updated.confidence,
      updated.effort,
      score,
      now,
      id
    );

  return getIdeaById(id);
}

export function deleteIdea(id: string): boolean {
  const dbConn = initDb();
  const result = dbConn.prepare("DELETE FROM ideas WHERE id = ?").run(id);
  return result.changes > 0;
}
