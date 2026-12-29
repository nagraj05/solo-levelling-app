import { useSQLiteContext } from 'expo-sqlite';
import { useRef } from 'react';
import { Alert } from 'react-native';

import { toDateKey } from '@/lib/date';
import { giveFeedback } from '@/lib/feedback';
import { getHunter, QUEST_EXP } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';
import { useSystemStore } from '@/store/system-store';
import type { Challenge } from '@/types/challenge';

/** Time for the quest row to flash before the System window covers it. */
const FLASH_MS = 420;

/** Completes or undoes today's quest, then lets the System announce the result. */
export function useToggleQuest() {
  const db = useSQLiteContext();
  const toggleToday = useChallengeStore((state) => state.toggleToday);
  const announce = useSystemStore((state) => state.announce);
  const busy = useRef(false);

  return async (challenge: Challenge, { flashFirst = false } = {}) => {
    // A double tap must not complete the quest and undo it again.
    if (busy.current) return;
    busy.current = true;
    try {
      const before = getHunter(useChallengeStore.getState().challenges, toDateKey());
      const completed = await toggleToday(db, challenge);
      if (!completed) {
        giveFeedback('undo');
        return;
      }

      if (flashFirst) await new Promise((resolve) => setTimeout(resolve, FLASH_MS));

      const after = getHunter(useChallengeStore.getState().challenges, toDateKey());
      const reward = `+${QUEST_EXP} EXP`;
      if (after.rank !== before.rank) {
        announce({ title: 'Rank up', body: `You are now a ${after.rank}-rank hunter.`, reward, feedback: 'rank' });
      } else if (after.level > before.level) {
        announce({ title: 'Level up', body: `You have reached level ${after.level}.`, reward, feedback: 'level' });
      } else {
        announce({ title: 'Quest complete', body: challenge.name, reward, feedback: 'quest' });
      }
    } catch (error) {
      Alert.alert('Not available', error instanceof Error ? error.message : 'Try again.');
    } finally {
      busy.current = false;
    }
  };
}
