import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS drafts (
    id TEXT PRIMARY KEY,
    template_id TEXT NOT NULL,
    template_version TEXT NOT NULL,
    answers TEXT NOT NULL,
    conversation TEXT NOT NULL,
    revision INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS draft_revisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    draft_id TEXT NOT NULL,
    revision INTEGER NOT NULL,
    answers TEXT NOT NULL,
    conversation TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (draft_id) REFERENCES drafts(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_draft_revisions_draft
    ON draft_revisions(draft_id, revision);
`;

export function openDatabase(filename: string): DatabaseSync {
  if (filename !== ':memory:') {
    mkdirSync(dirname(resolve(filename)), { recursive: true });
  }

  const database = new DatabaseSync(filename);
  database.exec('PRAGMA journal_mode = WAL;');
  database.exec('PRAGMA foreign_keys = ON;');
  database.exec(SCHEMA);
  return database;
}

const globalForDatabase = globalThis as unknown as { prelegalDatabase?: DatabaseSync };

export function getDatabase(): DatabaseSync {
  if (!globalForDatabase.prelegalDatabase) {
    const dataDir = process.env.DATA_DIR ?? '.data';
    globalForDatabase.prelegalDatabase = openDatabase(resolve(dataDir, 'prelegal.sqlite'));
  }
  return globalForDatabase.prelegalDatabase;
}
