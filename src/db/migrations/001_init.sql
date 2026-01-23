CREATE TABLE IF NOT EXISTS schema_migrations (
  id TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ideas (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  tags_json TEXT NOT NULL DEFAULT '[]',
  reach INTEGER NOT NULL,
  impact INTEGER NOT NULL,
  confidence INTEGER NOT NULL,
  effort INTEGER NOT NULL,
  score REAL NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ideas_score ON ideas(score);
CREATE INDEX IF NOT EXISTS idx_ideas_updated_at ON ideas(updated_at);
