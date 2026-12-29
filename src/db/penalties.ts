import type { SQLiteDatabase } from 'expo-sqlite';

import { addDays, toDateKey } from '@/lib/date';
import { penaltyTaskFor, streakAtStake } from '@/lib/penalties';
import type { Penalty, SavedDay } from '@/types/penalty';

export function listSavedDays(db: SQLiteDatabase) {
  return db.getAllAsync<SavedDay>(
    `SELECT challenge_id AS challengeId, missed_date AS missedDate FROM penalties WHERE status = 'completed'`,
  );
}

/** Issues a penalty for each quest missed yesterday, then returns them. Safe to call again the same day. */
export async function loadPenalties(db: SQLiteDatabase): Promise<Penalty[]> {
  const missedDate = addDays(toDateKey(), -1);
  const [quests, entries, saved] = await Promise.all([
    db.getAllAsync<{ id: string; startDate: string }>(
      `SELECT id, start_date AS startDate FROM challenges WHERE status = 'active'`,
    ),
    db.getAllAsync<{ challengeId: string; entryDate: string }>(
      'SELECT challenge_id AS challengeId, entry_date AS entryDate FROM daily_entries',
    ),
    listSavedDays(db),
  ]);

  for (const quest of quests) {
    const dates = new Set(entries.filter((entry) => entry.challengeId === quest.id).map((entry) => entry.entryDate));
    const streak = streakAtStake(quest, dates, saved, missedDate);
    if (!streak) continue;
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT OR IGNORE INTO penalties (challenge_id, missed_date, title, streak, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'issued', ?, ?)`,
      quest.id,
      missedDate,
      penaltyTaskFor(missedDate),
      streak,
      now,
      now,
    );
  }

  return db.getAllAsync<Penalty>(
    `SELECT p.challenge_id AS challengeId, c.name AS challengeName, p.missed_date AS missedDate, p.title, p.streak, p.status
     FROM penalties p JOIN challenges c ON c.id = p.challenge_id
     WHERE p.missed_date = ? ORDER BY p.streak DESC, c.created_at DESC`,
    missedDate,
  );
}

export async function markPenaltySeen(db: SQLiteDatabase, missedDate: string) {
  await db.runAsync(
    `UPDATE penalties SET status = 'seen', updated_at = ? WHERE missed_date = ? AND status = 'issued'`,
    new Date().toISOString(),
    missedDate,
  );
}

/** Resolves to true when the penalty is now cleared, false when it was undone. */
export async function togglePenalty(db: SQLiteDatabase, penalty: Penalty) {
  if (penalty.missedDate !== addDays(toDateKey(), -1)) throw new Error('This penalty quest has expired.');
  const complete = penalty.status !== 'completed';
  await db.runAsync(
    'UPDATE penalties SET status = ?, updated_at = ? WHERE missed_date = ?',
    complete ? 'completed' : 'seen',
    new Date().toISOString(),
    penalty.missedDate,
  );
  return complete;
}
