import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';

import { useChallengeStore } from '@/store/challenge-store';
import { useHunterStore } from '@/store/hunter-store';
import { usePenaltyStore } from '@/store/penalty-store';
import { useSideQuestStore } from '@/store/side-quest-store';
import { updateWidgets } from '@/widgets/update-widgets';

/** Redraws the home screen widgets whenever something they show changes. */
export function WidgetHost() {
  const db = useSQLiteContext();
  const profile = useHunterStore((state) => state.profile);
  const challenges = useChallengeStore((state) => state.challenges);
  const sideQuest = useSideQuestStore((state) => state.quest);
  const saved = usePenaltyStore((state) => state.saved);

  useEffect(() => {
    // Completing a quest reloads several stores at once: wait, then draw a single time.
    const timer = setTimeout(() => void updateWidgets(db), 400);
    return () => clearTimeout(timer);
  }, [challenges, db, profile, saved, sideQuest]);

  return null;
}
