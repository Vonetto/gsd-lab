import fs from "fs";
import path from "path";
import type Database from "better-sqlite3";

const MIGRATIONS = [
  { id: "001_init", file: "001_init.sql" },
];

export function runMigrations(db: Database.Database): void {
  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
  const rows = db.prepare("SELECT id FROM schema_migrations").all() as Array<{ id: string }>;
  const applied = new Set(rows.map((r) => r.id));

  for (const m of MIGRATIONS) {
    if (applied.has(m.id)) continue;
    const sqlPath = path.join(__dirname, "migrations", m.file);
    const sql = fs.readFileSync(sqlPath, "utf8");
    db.exec(sql);
    db.prepare("INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)").run(
      m.id,
      new Date().toISOString()
    );
  }
}
