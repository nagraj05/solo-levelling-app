import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { addDays, toDateKey } from '@/lib/date';
import type { Challenge, CreateChallengeInput, DailyEntry } from '@/types/challenge';

type ChallengeRow = {
  id: string;
  user_id: string | null;
  name: string;
  description: string;
  icon: string;
  color: string;
  start_date: string;
  reason: string;
  target_type: 'binary' | 'numeric';
  target_value: number;
  target_unit: string;
  reminder_time: string;
  status: 'active' | 'completed' | 'restarted';
  created_at: string;
  updated_at: string;
  completed_days: number;
  today_completed: number;
};

function mapChallenge(row: ChallengeRow): Challenge {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description,
    icon: row.icon,
    color: row.color,
    startDate: row.start_date,
    reason: row.reason,
    targetType: row.target_type,
    targetValue: row.target_value,
    targetUnit: row.target_unit,
    reminderTime: row.reminder_time,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedDays: row.completed_days,
    todayCompleted: Boolean(row.today_completed),
  };
}

const summarySelect = `
  SELECT c.*,
    (SELECT COUNT(*) FROM daily_entries e WHERE e.challenge_id = c.id) AS completed_days,
    EXISTS(
      SELECT 1 FROM daily_entries e
      WHERE e.challenge_id = c.id AND e.entry_date = ?
    ) AS today_completed
  FROM challenges c
`;

export async function listChallenges(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<ChallengeRow>(
    `${summarySelect} WHERE c.status = 'active' ORDER BY c.created_at DESC`,
    toDateKey(),
  );
  return rows.map(mapChallenge);
}

export async function getChallenge(db: SQLiteDatabase, id: string) {
  const row = await db.getFirstAsync<ChallengeRow>(
    `${summarySelect} WHERE c.id = ?`,
    toDateKey(),
    id,
  );
  return row ? mapChallenge(row) : null;
}

export async function createChallenge(db: SQLiteDatabase, input: CreateChallengeInput) {
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO challenges (
      id, user_id, name, description, icon, color, start_date, reason,
      target_type, target_value, target_unit, reminder_time, status, created_at, updated_at
    ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
    id,
    input.name,
    input.description,
    input.icon,
    input.color,
    input.startDate,
    input.reason,
    input.targetType,
    input.targetValue,
    input.targetUnit,
    input.reminderTime,
    now,
    now,
  );

  return id;
}

export async function listEntries(db: SQLiteDatabase, challengeId: string) {
  return db.getAllAsync<DailyEntry>(
    `SELECT id, challenge_id AS challengeId, entry_date AS entryDate,
      value, completed_at AS completedAt
     FROM daily_entries WHERE challenge_id = ? ORDER BY entry_date`,
    challengeId,
  );
}

/** One date per completed quest, across every challenge. */
export async function listCompletedDates(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<{ entry_date: string }>(
    'SELECT entry_date FROM daily_entries ORDER BY entry_date',
  );
  return rows.map((row) => row.entry_date);
}

export async function toggleToday(db: SQLiteDatabase, challenge: Challenge) {
  const today = toDateKey();
  const endDate = addDays(challenge.startDate, 20);

  if (today < challenge.startDate || today > endDate) {
    throw new Error('This challenge is not active today.');
  }

  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM daily_entries WHERE challenge_id = ? AND entry_date = ?',
    challenge.id,
    today,
  );

  if (existing) {
    await db.runAsync('DELETE FROM daily_entries WHERE id = ?', existing.id);
    return false;
  }

  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO daily_entries (
      id, challenge_id, entry_date, value, completed_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    Crypto.randomUUID(),
    challenge.id,
    today,
    challenge.targetValue,
    now,
    now,
    now,
  );
  return true;
}
