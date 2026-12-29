import { useSQLiteContext } from 'expo-sqlite';
import { useRef } from 'react';
import { Alert } from 'react-native';

import { toDateKey } from '@/lib/date';
import { giveFeedback } from '@/lib/feedback';
import { getHunter, getStreaks, QUEST_EXP, reachedMilestone } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';
import { usePenaltyStore } from '@/store/penalty-store';
import { sideQuestExp, useSideQuestStore } from '@/store/side-quest-store';
import { useSystemStore, type SystemMessage } from '@/store/system-store';
import type { Challenge } from '@/types/challenge';
import type { Penalty } from '@/types/penalty';
import type { SideQuest } from '@/types/side-quest';

/** Time for the quest row to flash before the System window covers it. */
const FLASH_MS = 420;

type Job = {
  /** Resolves to true when the quest is now complete, false when it was undone. */
  toggle: () => Promise<boolean>;
  title: string;
  name: string;
  reward: string;
  flashFirst: boolean;
  /** Keep this quest's own window even when a streak page follows. */
  keepWindow?: boolean;
};

function currentHunter() {
  return getHunter(
    useChallengeStore.getState().challenges,
    toDateKey(),
    sideQuestExp(useSideQuestStore.getState().completed),
  );
}

function currentStreak() {
  const saved = usePenaltyStore.getState().saved.map((day) => day.missedDate);
  return getStreaks(useChallengeStore.getState().completedDates, toDateKey(), saved).current;
}

function useToggle() {
  const announce = useSystemStore((state) => state.announce);
  const setHeld = useSystemStore((state) => state.setHeld);
  const busy = useRef(false);

  return async ({ toggle, title, name, reward, flashFirst, keepWindow }: Job) => {
    // A double tap must not complete the quest and undo it again.
    if (busy.current) return;
    busy.current = true;
    setHeld(true);
    try {
      const before = currentHunter();
      const streakBefore = currentStreak();
      const completed = await toggle();
      if (!completed) {
        giveFeedback('undo');
        return;
      }

      if (flashFirst) await new Promise((resolve) => setTimeout(resolve, FLASH_MS));

      const after = currentHunter();
      const milestone = reachedMilestone(streakBefore, currentStreak(), useChallengeStore.getState().completedDates);
      const queue: SystemMessage[] = [];
      if (after.level > before.level) {
        queue.push({
          title: 'Level up',
          body: `You have reached level ${after.level}.`,
          reward,
          feedback: 'level',
          levelUp: { before, after, reward },
        });
      } else if (!milestone || keepWindow) {
        queue.push({ title, body: name, reward, feedback: 'quest' });
      }
      if (milestone) {
        queue.push({
          title: 'Streak',
          body: `${milestone.days} days in a row.`,
          feedback: 'streak',
          // The reward was already shown if something came first.
          streak: { ...milestone, reward: queue.length ? undefined : reward },
        });
      }
      const [first, next] = queue;
      announce({ ...first, next });
    } catch (error) {
      Alert.alert('Not available', error instanceof Error ? error.message : 'Try again.');
    } finally {
      busy.current = false;
      setHeld(false);
    }
  };
}

/** Completes or undoes today's quest, then lets the System announce the result. */
export function useToggleQuest() {
  const db = useSQLiteContext();
  const toggleToday = useChallengeStore((state) => state.toggleToday);
  const run = useToggle();

  return (challenge: Challenge, { flashFirst = false } = {}) =>
    run({
      toggle: () => toggleToday(db, challenge),
      title: 'Quest complete',
      name: challenge.name,
      reward: `+${QUEST_EXP} EXP`,
      flashFirst,
    });
}

export function useToggleSideQuest() {
  const db = useSQLiteContext();
  const toggle = useSideQuestStore((state) => state.toggle);
  const run = useToggle();

  return (quest: SideQuest) =>
    run({
      toggle: () => toggle(db, quest),
      title: 'Side quest complete',
      name: quest.title,
      reward: `+${quest.exp} EXP`,
      flashFirst: true,
    });
}

export function useTogglePenalty() {
  const db = useSQLiteContext();
  const toggle = usePenaltyStore((state) => state.toggle);
  const run = useToggle();

  return (penalty: Penalty) =>
    run({
      toggle: () => toggle(db, penalty),
      keepWindow: true,
      title: 'Penalty cleared',
      name: 'Your streak is saved.',
      reward: `${penalty.streak} ${penalty.streak === 1 ? 'day' : 'days'}`,
      flashFirst: true,
    });
}
