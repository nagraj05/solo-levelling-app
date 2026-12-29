import { addDays, differenceInCalendarDays } from '@/lib/date';
import { DUNGEON_DAYS, getStreaks } from '@/lib/system';
import type { SavedDay } from '@/types/penalty';

/** Each quest can have one saved streak in this many days. */
export const SAVE_EVERY_DAYS = 7;

/** A little harder than a side quest, but always safe: no extreme exercise, skipped meals or lost sleep. */
export const penaltyTasks = [
  'Walk for 20 minutes',
  'Do 3 rounds of 10 squats',
  'Clean one corner of your room',
  'Read 10 pages of a book',
  'Keep your phone away for 45 minutes',
  'Do 3 rounds of 8 push-ups, on your knees if needed',
  'Write down why you missed yesterday and what you will change',
  'Stretch for 10 minutes',
  'Finish one task you have been avoiding',
  'Hold a plank for 20 seconds, 3 times',
  'Tidy your workspace for 10 minutes',
  'Go one hour without social media',
  'Climb 5 flights of stairs, at your own pace',
  'Write a plan for the next 7 days',
  'Sit in silence for 10 minutes',
];

/** The same day always gives the same task. */
export function penaltyTaskFor(missedDate: string) {
  return penaltyTasks[differenceInCalendarDays(missedDate, '2026-01-01') % penaltyTasks.length];
}

/** The streak a missed day would break, or 0 if there is nothing to save or it was saved too recently. */
export function streakAtStake(
  quest: { id: string; startDate: string },
  entryDates: Set<string>,
  saved: SavedDay[],
  missedDate: string,
) {
  const inDungeon = missedDate >= quest.startDate && missedDate <= addDays(quest.startDate, DUNGEON_DAYS - 1);
  if (!inDungeon || entryDates.has(missedDate)) return 0;

  const ownSaves = saved.filter((day) => day.challengeId === quest.id).map((day) => day.missedDate);
  if (ownSaves.some((date) => date > addDays(missedDate, -SAVE_EVERY_DAYS) && date < missedDate)) return 0;
  return getStreaks(entryDates, missedDate, ownSaves).current;
}
