import { addDays, differenceInCalendarDays } from '@/lib/date';
import type { Challenge } from '@/types/challenge';

/** The rules of the System. Everything here is calculated from completed quests, so undo stays correct. */

export const DUNGEON_DAYS = 21;
export const QUEST_EXP = 20;

export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type ClearGrade = 'S' | 'A' | 'B' | 'C';

export const ranks: { rank: Rank; fromLevel: number; color: string }[] = [
  { rank: 'E', fromLevel: 1, color: '#9FB0C3' },
  { rank: 'D', fromLevel: 10, color: '#37D67A' },
  { rank: 'C', fromLevel: 20, color: '#4CC9FF' },
  { rank: 'B', fromLevel: 35, color: '#A78BFA' },
  { rank: 'A', fromLevel: 50, color: '#FF6262' },
  { rank: 'S', fromLevel: 75, color: '#FFB84D' },
];

export const clearGrades: { grade: ClearGrade; minDays: number; exp: number; shadow: string }[] = [
  { grade: 'S', minDays: 21, exp: 300, shadow: 'Elite' },
  { grade: 'A', minDays: 18, exp: 200, shadow: 'Knight' },
  { grade: 'B', minDays: 15, exp: 120, shadow: 'Soldier' },
  { grade: 'C', minDays: 11, exp: 60, shadow: 'Soldier' },
];

export function rankColor(rank: Rank) {
  return ranks.find((item) => item.rank === rank)?.color ?? ranks[0].color;
}

export function expToNextLevel(level: number) {
  return 50 + 10 * level;
}

export function clearGradeFor(completedDays: number) {
  return clearGrades.find((item) => completedDays >= item.minDays) ?? null;
}

export type Dungeon = {
  phase: 'upcoming' | 'active' | 'ended';
  /** 1 to 21 while active; clamped otherwise. */
  day: number;
  endDate: string;
};

export function getDungeon(challenge: Challenge, today: string): Dungeon {
  const day = differenceInCalendarDays(today, challenge.startDate) + 1;
  return {
    phase: day < 1 ? 'upcoming' : day > DUNGEON_DAYS ? 'ended' : 'active',
    day: Math.min(DUNGEON_DAYS, Math.max(1, day)),
    endDate: addDays(challenge.startDate, DUNGEON_DAYS - 1),
  };
}

export type Hunter = {
  level: number;
  rank: Rank;
  totalExp: number;
  /** EXP earned inside the current level. */
  levelExp: number;
  nextLevelExp: number;
};

export function getHunter(challenges: Challenge[], today: string, sideQuestExp: number): Hunter {
  const totalExp = challenges.reduce((sum, challenge) => {
    const cleared =
      getDungeon(challenge, today).phase === 'ended' ? (clearGradeFor(challenge.completedDays)?.exp ?? 0) : 0;
    return sum + challenge.completedDays * QUEST_EXP + cleared;
  }, sideQuestExp);

  let level = 1;
  let levelExp = totalExp;
  while (levelExp >= expToNextLevel(level)) {
    levelExp -= expToNextLevel(level);
    level += 1;
  }

  const rank = ranks.reduce<Rank>((best, item) => (level >= item.fromLevel ? item.rank : best), 'E');
  return { level, rank, totalExp, levelExp, nextLevelExp: expToNextLevel(level) };
}

/**
 * Current streak still counts if today is not done yet, because the day is not over.
 * `saved` days were missed but had their penalty cleared: they keep a streak going without adding to it.
 */
export function getStreaks(dates: Iterable<string>, today: string, saved: Iterable<string> = []) {
  const days = new Set(dates);
  const unbroken = new Set([...days, ...saved]);

  let current = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (unbroken.has(cursor)) {
    if (days.has(cursor)) current += 1;
    cursor = addDays(cursor, -1);
  }

  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const date of [...unbroken].sort()) {
    if (previous === null || addDays(previous, 1) !== date) run = 0;
    if (days.has(date)) run += 1;
    best = Math.max(best, run);
    previous = date;
  }

  return { current, best };
}

/** A streak is celebrated each time it grows to a multiple of this. */
export const STREAK_STEP = 5;

/** The last completed days of a streak that has just reached a milestone, oldest first, or null. */
export function reachedMilestone(before: number, after: number, dates: Iterable<string>) {
  if (after <= before || after % STREAK_STEP !== 0) return null;
  return { days: after, lastDates: [...new Set(dates)].sort().slice(-STREAK_STEP) };
}
