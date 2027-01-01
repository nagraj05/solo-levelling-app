import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'solo-level.db';
const DATABASE_VERSION = 4;

export async function migrateDatabase(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) return;

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS challenges (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      start_date TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      target_type TEXT NOT NULL CHECK (target_type IN ('binary', 'numeric')),
      target_value REAL NOT NULL DEFAULT 1,
      target_unit TEXT NOT NULL DEFAULT '',
      reminder_time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_entries (
      id TEXT PRIMARY KEY NOT NULL,
      challenge_id TEXT NOT NULL,
      entry_date TEXT NOT NULL,
      value REAL NOT NULL,
      completed_at TEXT NOT NULL,
      note TEXT,
      mood INTEGER,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(challenge_id, entry_date),
      FOREIGN KEY(challenge_id) REFERENCES challenges(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS daily_entries_challenge_date
      ON daily_entries(challenge_id, entry_date);
  `);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS side_quests (
      id TEXT PRIMARY KEY NOT NULL,
      quest_date TEXT NOT NULL UNIQUE,
      quest_key TEXT NOT NULL,
      title TEXT NOT NULL,
      exp INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('offered', 'accepted', 'declined', 'completed')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS hunter (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      avatar TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS penalties (
      challenge_id TEXT NOT NULL,
      missed_date TEXT NOT NULL,
      title TEXT NOT NULL,
      streak INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('issued', 'seen', 'completed')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (challenge_id, missed_date),
      FOREIGN KEY(challenge_id) REFERENCES challenges(id) ON DELETE CASCADE
    );
  `);

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
