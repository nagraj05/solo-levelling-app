import { addDays, differenceInCalendarDays } from '@/lib/date';
import { DUNGEON_DAYS } from '@/lib/system';

/** `{quest}` becomes the quest's name. Titles are short, so they survive a collapsed notification. */
export type ReminderLine = { title: string; line: string };

/**
 * Reminders are written days ahead, so no line may depend on streaks, levels or other quests:
 * those can change before it is shown.
 */
export const dailyLines: ReminderLine[] = [
  { title: 'A gate has opened', line: 'It closes at midnight. So do your excuses.' },
  { title: 'The System is watching', line: 'It saw you pick up the phone. It did not see you start.' },
  { title: 'Your shadow is ahead of you', line: 'It has already warmed up. Catch up.' },
  { title: 'Weak today. Or not.', line: 'You have until midnight to decide.' },
  { title: 'Free EXP detected', line: '20 EXP, guarded by one lazy hunter. You.' },
  { title: 'The couch is a low-rank boss', line: 'Stand up and it is defeated.' },
  { title: 'No one is coming to do this', line: 'Good. That means the EXP is all yours.' },
  { title: 'Warning: comfort detected', line: 'Leave the area. Your quest is waiting.' },
  { title: 'Future you sent a message', line: 'It says: "Please. Just this once, no drama."' },
  { title: 'You opened this gate yourself', line: 'Walking away now would be awkward.' },
  { title: 'S-rank hunters started here', line: 'On an ordinary day, not feeling like it.' },
  { title: 'Motivation not found', line: 'Discipline found. Use that instead.' },
  { title: 'Your quest is getting cold', line: 'Ten more minutes of scrolling gives 0 EXP. We checked.' },
  { title: 'The shadows are placing bets', line: 'Most of them bet against you. Ruin their evening.' },
  { title: 'Do it tired', line: 'The EXP is exactly the same.' },
  { title: 'Monster sighted: "Later"', line: 'It has eaten more hunters than any dragon.' },
  { title: 'You are one tap from starting', line: 'This tap. The notification. Right here.' },
  { title: 'Kneel or level up', line: 'The System accepts both. It respects one.' },
  { title: 'Silence, then footsteps', line: 'That is {quest} walking up behind you.' },
  { title: 'Quest refused to do itself', line: 'The System tried. It needs a hunter.' },
  { title: 'Small quest. Dangerous habit.', line: 'This is how the strong ones are made.' },
  { title: 'Penalty quests are loading', line: 'Cancel them the easy way: finish this one.' },
  { title: 'Arise. Yes, you.', line: 'The shadow army is off today. It is just you.' },
];

/** Days worth their own words, by day number. */
export const specialLines: Record<number, ReminderLine> = {
  1: { title: 'The gate is open', line: 'Day 1. Everyone is brave on day 1. Prove it.' },
  2: { title: 'You came back. Or did you?', line: 'Day 2 is where most hunters vanish.' },
  7: { title: 'One week inside the dungeon', line: 'The monsters are starting to learn your name.' },
  11: { title: 'Past the halfway point', line: 'The way out is now shorter than the way back.' },
  14: { title: 'Two weeks in', line: 'Something in the dark is getting nervous. It is not you.' },
  19: { title: 'You can hear the boss', line: 'Three days left. Do not trip now.' },
  20: { title: 'The last door', line: 'The boss is behind it. Tonight, sharpen your blade.' },
  [DUNGEON_DAYS]: { title: 'BOSS DAY: {quest}', line: 'One last fight. Do not miss your own ending.' },
};

const EPOCH = '2026-01-01';

/**
 * `order` is the quest's place among all quests, oldest first. Each date moves every quest on by one line
 * and quests sit five lines apart, so quests on the same day never share one.
 */
export function reminderLine(quest: string, startDate: string, index: number, order: number): ReminderLine {
  const count = dailyLines.length;
  const dayNumber = differenceInCalendarDays(addDays(startDate, index), EPOCH);
  const position = (((dayNumber + order * 5) % count) + count) % count;
  const { title, line } = specialLines[index + 1] ?? dailyLines[position];
  // A function, because `$` has a meaning in replacement text and a quest name may contain it.
  const fill = (text: string) => text.replace('{quest}', () => quest);
  return { title: fill(title), line: fill(line) };
}
