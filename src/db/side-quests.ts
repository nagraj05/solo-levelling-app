import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { toDateKey } from '@/lib/date';
import { NO_REPEAT, pickSideQuest } from '@/lib/side-quests';
import type { SideQuest } from '@/types/side-quest';

const select = 'SELECT id, quest_date AS questDate, title, exp, status FROM side_quests';

export function getSideQuest(db: SQLiteDatabase, date: string) {
  return db.getFirstAsync<SideQuest>(`${select} WHERE quest_date = ?`, date);
}

export function listCompletedSideQuests(db: SQLiteDatabase) {
  return db.getAllAsync<SideQuest>(`${select} WHERE status = 'completed' ORDER BY quest_date DESC`);
}

/** Returns today's side quest, choosing one first if there is none. There is only ever one per day. */
export async function offerSideQuest(db: SQLiteDatabase) {
  const today = toDateKey();
  const recent = await db.getAllAsync<{ quest_key: string }>(
    'SELECT quest_key FROM side_quests ORDER BY quest_date DESC LIMIT ?',
    NO_REPEAT,
  );
  const idea = pickSideQuest(recent.map((row) => row.quest_key));
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT OR IGNORE INTO side_quests (id, quest_date, quest_key, title, exp, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'offered', ?, ?)`,
    Crypto.randomUUID(),
    today,
    idea.key,
    idea.title,
    idea.exp,
    now,
    now,
  );
  return getSideQuest(db, today);
}

async function changeStatus(db: SQLiteDatabase, quest: SideQuest, from: string, to: string) {
  const result = await db.runAsync(
    'UPDATE side_quests SET status = ?, updated_at = ? WHERE id = ? AND quest_date = ? AND status = ?',
    to,
    new Date().toISOString(),
    quest.id,
    toDateKey(),
    from,
  );
  if (!result.changes) throw new Error('This side quest has expired.');
}

export function answerSideQuest(db: SQLiteDatabase, quest: SideQuest, accept: boolean) {
  return changeStatus(db, quest, 'offered', accept ? 'accepted' : 'declined');
}

/** Resolves to true when the side quest is now complete, false when it was undone. */
export async function toggleSideQuest(db: SQLiteDatabase, quest: SideQuest) {
  const complete = quest.status !== 'completed';
  await changeStatus(db, quest, complete ? 'accepted' : 'completed', complete ? 'completed' : 'accepted');
  return complete;
}
