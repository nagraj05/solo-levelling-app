import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef } from 'react';

import { useNow } from '@/hooks/use-now';
import { toDateKey } from '@/lib/date';
import { usePenaltyStore } from '@/store/penalty-store';
import { useSystemStore } from '@/store/system-store';

/** Issues a penalty quest after a missed day and announces it once. Mount once, in the root layout. */
export function PenaltyHost() {
  const db = useSQLiteContext();
  const today = toDateKey(useNow());
  const load = usePenaltyStore((state) => state.load);
  const markSeen = usePenaltyStore((state) => state.markSeen);
  const announce = useSystemStore((state) => state.announce);
  const systemFree = useSystemStore((state) => !state.message && !state.held);
  const issued = usePenaltyStore((state) =>
    state.loadedFor === today && state.penalties[0]?.status === 'issued' ? state.penalties[0] : null,
  );

  useEffect(() => {
    if (today) load(db).catch((error) => console.warn('Could not load penalty quests', error));
  }, [db, load, today]);

  // Saving "seen" can finish after the window has closed, which must not open it again.
  const announcedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!systemFree || !issued || announcedFor.current === issued.missedDate) return;
    if (!useSystemStore.getState().isFree()) return;
    announcedFor.current = issued.missedDate;
    announce({
      tag: 'Penalty quest',
      tone: 'danger',
      title: issued.title,
      body: `You missed a day. Clear this before midnight to save your ${issued.streak}-day streak.`,
      feedback: 'penalty',
      actions: [
        {
          label: 'Understood',
          variant: 'primary',
          onPress: () => {
            markSeen(db, issued.missedDate).catch((error) => console.warn('Could not update the penalty', error));
          },
        },
      ],
    });
  }, [announce, db, issued, markSeen, systemFree]);

  return null;
}
