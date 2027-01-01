import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';

import { listChallenges, listCompletedDates } from '@/db/challenges';
import { getHunterProfile } from '@/db/hunter';
import { listSavedDays } from '@/db/penalties';
import { getSideQuest, listCompletedSideQuests } from '@/db/side-quests';
import { toDateKey } from '@/lib/date';
import { buildWidgetData, type WidgetData } from '@/widgets/widget-data';
import { renderWidget, widgetNames } from '@/widgets/widgets';

/** Only reads, so it is safe while the app is using the database. Null before the awakening. */
export async function loadWidgetData(db: SQLiteDatabase): Promise<WidgetData | null> {
  const today = toDateKey();
  const [profile, challenges, completedDates, saved, completedSideQuests, sideQuest] = await Promise.all([
    getHunterProfile(db),
    listChallenges(db),
    listCompletedDates(db),
    listSavedDays(db),
    listCompletedSideQuests(db),
    getSideQuest(db, today),
  ]);
  if (!profile) return null;
  const savedDates = saved.map((day) => day.missedDate);
  return buildWidgetData({ profile, challenges, completedDates, savedDates, completedSideQuests, sideQuest }, today);
}

let queue: Promise<void> = Promise.resolve();

/** Redraws every widget on the home screen. Runs one at a time, so an older picture never lands last. */
export function updateWidgets(db: SQLiteDatabase) {
  if (Platform.OS !== 'android') return queue;
  queue = queue
    .then(async () => {
      const data = await loadWidgetData(db);
      for (const widgetName of widgetNames) {
        await requestWidgetUpdate({ widgetName, renderWidget: (info) => renderWidget(widgetName, info, data) });
      }
    })
    .catch((error) => console.warn('Could not update widgets', error));
  return queue;
}
