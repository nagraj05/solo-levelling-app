import { useEffect } from 'react';

import { useNow } from '@/hooks/use-now';
import { ariseMessages, getClears } from '@/lib/arise';
import { toDateKey } from '@/lib/date';
import { markArisen, readArisen } from '@/store/arise-store';
import { useChallengeStore } from '@/store/challenge-store';
import { sideQuestExp, useSideQuestStore } from '@/store/side-quest-store';
import { useSystemStore } from '@/store/system-store';

/** Lets the shadow of a newly cleared dungeon rise, once. Mount once, in the root layout. */
export function AriseHost() {
  const today = toDateKey(useNow());
  const challenges = useChallengeStore((state) => state.challenges);
  // Both are needed for the level before and after the clear bonus.
  const questsLoaded = useChallengeStore((state) => state.loadedFor === today);
  const sideQuestsLoaded = useSideQuestStore((state) => state.loadedFor === today);
  const completed = useSideQuestStore((state) => state.completed);
  const systemFree = useSystemStore((state) => !state.message && !state.held);
  const ready = systemFree && questsLoaded && sideQuestsLoaded;

  useEffect(() => {
    if (!ready || !useSystemStore.getState().isFree()) return;
    const arisen = new Set(readArisen());
    const clears = getClears(challenges, today).filter((clear) => !arisen.has(clear.id));
    const message = ariseMessages(clears, {
      challenges,
      today,
      sideQuestExp: sideQuestExp(completed),
      onArise: (id) => markArisen([id]),
    });
    if (message) useSystemStore.getState().announce(message);
  }, [challenges, completed, ready, today]);

  return null;
}
