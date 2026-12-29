import { useSQLiteContext } from 'expo-sqlite';
import { useRef } from 'react';
import { Alert } from 'react-native';

import { toDateKey } from '@/lib/date';
import { giveFeedback } from '@/lib/feedback';
import { getHunter, QUEST_EXP } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';
import { sideQuestExp, useSideQuestStore } from '@/store/side-quest-store';
import { useSystemStore } from '@/store/system-store';
import type { Challenge } from '@/types/challenge';
import type { SideQuest } from '@/types/side-quest';

/** Time for the quest row to flash before the System window covers it. */
const FLASH_MS = 420;

type Job = {
  /** Resolves to true when the quest is now complete, false when it was undone. */
  toggle: () => Promise<boolean>;
  title: string;
  name: string;
  exp: number;
  flashFirst: boolean;
};

function currentHunter() {
  return getHunter(
    useChallengeStore.getState().challenges,
    toDateKey(),
    sideQuestExp(useSideQuestStore.getState().completed),
  );
}

function useToggle() {
  const announce = useSystemStore((state) => state.announce);
  const setHeld = useSystemStore((state) => state.setHeld);
  const busy = useRef(false);

  return async ({ toggle, title, name, exp, flashFirst }: Job) => {
    // A double tap must not complete the quest and undo it again.
    if (busy.current) return;
    busy.current = true;
    setHeld(true);
    try {
      const before = currentHunter();
      const completed = await toggle();
      if (!completed) {
        giveFeedback('undo');
        return;
      }

      if (flashFirst) await new Promise((resolve) => setTimeout(resolve, FLASH_MS));

      const after = currentHunter();
      const reward = `+${exp} EXP`;
      if (after.rank !== before.rank) {
        announce({ title: 'Rank up', body: `You are now a ${after.rank}-rank hunter.`, reward, feedback: 'rank' });
      } else if (after.level > before.level) {
        announce({ title: 'Level up', body: `You have reached level ${after.level}.`, reward, feedback: 'level' });
      } else {
        announce({ title, body: name, reward, feedback: 'quest' });
      }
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
      exp: QUEST_EXP,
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
      exp: quest.exp,
      flashFirst: true,
    });
}
