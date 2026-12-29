import { addDays, fromDateKey, toDateKey } from '@/lib/date';
import { DUNGEON_DAYS } from '@/lib/system';
import { parseTime } from '@/lib/time';
import type { Challenge } from '@/types/challenge';

export const REMINDER_PREFIX = 'quest-reminder:';

/** iOS keeps at most 64 scheduled notifications. The list is refilled every time the app opens. */
const MAX_REMINDERS = 60;

export type Reminder = {
  /** Contains the exact moment, so a new time or time zone counts as a different reminder. */
  id: string;
  challengeId: string;
  at: Date;
  title: string;
  body: string;
};

/**
 * One reminder per quest for each day left in its dungeon, soonest first. Separate reminders,
 * not a repeating one, so completing a quest can cancel only that day's.
 * `loadedFor` is the day that `todayCompleted` refers to.
 */
export function planReminders(challenges: Challenge[], loadedFor: string, now: Date): Reminder[] {
  const today = toDateKey(now);
  const reminders: Reminder[] = [];

  for (const challenge of challenges) {
    const { hours, minutes } = parseTime(challenge.reminderTime);
    for (let index = 0; index < DUNGEON_DAYS; index++) {
      const date = addDays(challenge.startDate, index);
      if (date < today || (challenge.todayCompleted && date === loadedFor)) continue;

      const at = fromDateKey(date);
      at.setHours(hours, minutes, 0, 0);
      if (at <= now) continue;

      const target = challenge.targetType === 'numeric' ? `${challenge.targetValue} ${challenge.targetUnit}. ` : '';
      const day = index + 1 === DUNGEON_DAYS ? 'Boss day.' : `Day ${index + 1} of ${DUNGEON_DAYS}.`;
      reminders.push({
        id: `${REMINDER_PREFIX}${challenge.id}:${at.getTime()}`,
        challengeId: challenge.id,
        at,
        title: `Daily quest: ${challenge.name}`,
        body: `${target}${day} Complete it before midnight.`,
      });
    }
  }

  return reminders.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_REMINDERS);
}
