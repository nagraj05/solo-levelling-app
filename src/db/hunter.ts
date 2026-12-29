import type { SQLiteDatabase } from 'expo-sqlite';

import type { HunterProfile } from '@/types/hunter';

export function getHunterProfile(db: SQLiteDatabase) {
  return db.getFirstAsync<HunterProfile>('SELECT name, avatar FROM hunter WHERE id = 1');
}

export async function saveHunterProfile(db: SQLiteDatabase, profile: HunterProfile) {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO hunter (id, name, avatar, created_at, updated_at) VALUES (1, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatar = excluded.avatar, updated_at = excluded.updated_at`,
    profile.name,
    profile.avatar,
    now,
    now,
  );
}
