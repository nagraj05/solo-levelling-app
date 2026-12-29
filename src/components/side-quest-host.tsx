import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { Alert } from 'react-native';

import { useNow } from '@/hooks/use-now';
import { toDateKey } from '@/lib/date';
import { getDungeon } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';
import { useSideQuestStore } from '@/store/side-quest-store';
import { useSystemStore } from '@/store/system-store';

/** A short beat between the "Quest complete" window closing and the offer. */
const PAUSE_MS = 250;

/** How long the hunter has to choose. Running out counts as declining. */
const DECIDE_MS = 10_000;

/** Offers one side quest a day, once every daily quest is done. Mount once, in the root layout. */
export function SideQuestHost() {
  const db = useSQLiteContext();
  const today = toDateKey(useNow());
  const load = useSideQuestStore((state) => state.load);
  const offer = useSideQuestStore((state) => state.offer);
  const answer = useSideQuestStore((state) => state.answer);
  const announce = useSystemStore((state) => state.announce);

  const systemFree = useSystemStore((state) => !state.message && !state.held);
  const undecided = useSideQuestStore(
    (state) => state.loadedFor === today && (!state.quest || state.quest.status === 'offered'),
  );
  const allDone = useChallengeStore((state) => {
    // Yesterday's data would still say "done" just after midnight.
    if (state.loadedFor !== today) return false;
    const quests = state.challenges.filter((challenge) => getDungeon(challenge, today).phase === 'active');
    return quests.length > 0 && quests.every((challenge) => challenge.todayCompleted);
  });
  const ready = systemFree && undecided && allDone;

  useEffect(() => {
    if (today) load(db).catch((error) => console.warn('Could not load side quests', error));
  }, [db, load, today]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const quest = await offer(db);
        if (cancelled || quest?.status !== 'offered') return;
        const reply = (accept: boolean) => () => {
          answer(db, quest, accept).catch((error) =>
            Alert.alert('Not available', error instanceof Error ? error.message : 'Try again.'),
          );
        };
        announce({
          tag: 'Side quest',
          title: quest.title,
          body: 'A side quest has appeared. Finish it before midnight or it disappears.',
          reward: `+${quest.exp} EXP`,
          feedback: 'offer',
          countdown: { ms: DECIDE_MS, onExpire: reply(false) },
          actions: [
            { label: 'Decline', variant: 'secondary', onPress: reply(false) },
            { label: 'Accept', variant: 'primary', onPress: reply(true) },
          ],
        });
      } catch (error) {
        console.warn('Could not offer a side quest', error);
      }
    }, PAUSE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [announce, answer, db, offer, ready]);

  return null;
}
