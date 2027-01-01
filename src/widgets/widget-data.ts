import { getDungeon, getHunter, getStreaks, type Hunter } from '@/lib/system';
import type { Challenge } from '@/types/challenge';
import type { HunterProfile } from '@/types/hunter';
import type { SideQuest } from '@/types/side-quest';

export type WidgetQuest = {
  id: string;
  name: string;
  /** "10 pages · Day 4" */
  detail: string;
  color: string;
  done: boolean;
  boss: boolean;
};

export type WidgetData = {
  profile: HunterProfile;
  hunter: Hunter;
  streak: number;
  /** Today's quests, unfinished ones first, then by reminder time. */
  quests: WidgetQuest[];
  /** An accepted side quest that is not done yet. */
  sideQuest: { title: string; exp: number } | null;
};

export function buildWidgetData(
  input: {
    profile: HunterProfile;
    challenges: Challenge[];
    completedDates: string[];
    savedDates: string[];
    completedSideQuests: SideQuest[];
    sideQuest: SideQuest | null;
  },
  today: string,
): WidgetData {
  const exp = input.completedSideQuests.reduce((sum, quest) => sum + quest.exp, 0);
  const quests = input.challenges
    .map((challenge) => ({ challenge, dungeon: getDungeon(challenge, today) }))
    .filter(({ dungeon }) => dungeon.phase === 'active')
    .sort(
      (a, b) =>
        Number(a.challenge.todayCompleted) - Number(b.challenge.todayCompleted) ||
        a.challenge.reminderTime.localeCompare(b.challenge.reminderTime),
    )
    .map(({ challenge, dungeon }) => {
      const boss = dungeon.endDate === today;
      const day = boss ? 'Boss day' : `Day ${dungeon.day}`;
      return {
        id: challenge.id,
        name: challenge.name,
        detail:
          challenge.targetType === 'numeric' ? `${challenge.targetValue} ${challenge.targetUnit} · ${day}` : day,
        color: challenge.color,
        done: challenge.todayCompleted,
        boss,
      };
    });

  return {
    profile: input.profile,
    hunter: getHunter(input.challenges, today, exp),
    streak: getStreaks(input.completedDates, today, input.savedDates).current,
    quests,
    sideQuest:
      input.sideQuest?.status === 'accepted' ? { title: input.sideQuest.title, exp: input.sideQuest.exp } : null,
  };
}
