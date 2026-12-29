import { Directory, File } from 'expo-file-system';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert } from 'react-native';

import { exportTables, importTables } from '@/db/backup';
import { readBackup, writeBackup, type Backup } from '@/lib/backup';
import { getClears } from '@/lib/arise';
import { formatShortDate, toDateKey } from '@/lib/date';
import { markArisen } from '@/store/arise-store';
import { useChallengeStore } from '@/store/challenge-store';
import { useHunterStore } from '@/store/hunter-store';
import { usePenaltyStore } from '@/store/penalty-store';
import { useSideQuestStore } from '@/store/side-quest-store';

/** Years of use stay far below this. A larger file is something else. */
const MAX_BYTES = 10_000_000;

function wasCancelled(error: unknown) {
  return (error as { code?: string } | null)?.code === 'ERR_PICKER_CANCELLED';
}

function count(amount: number, one: string, many: string) {
  return `${amount} ${amount === 1 ? one : many}`;
}

function confirmRestore({ createdAt, tables }: Backup, current: string | undefined) {
  const summary = [
    tables.hunter[0].name,
    count(tables.challenges.length, 'quest', 'quests'),
    count(tables.daily_entries.length, 'completed day', 'completed days'),
  ].join(', ');
  const saved = formatShortDate(toDateKey(new Date(createdAt)));
  const warning = current ? `\n\nThis replaces all of ${current}’s progress on this phone and cannot be undone.` : '';

  return new Promise<boolean>((resolve) => {
    Alert.alert(
      'Restore this backup?',
      `${summary}. Saved ${saved}.${warning}`,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: current ? 'Replace' : 'Restore', style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Saves all progress to a file the hunter keeps, and loads it back on any phone. */
export function useBackup() {
  const db = useSQLiteContext();
  const [busy, setBusy] = useState<'save' | 'restore' | null>(null);

  async function run(job: 'save' | 'restore', work: () => Promise<void>) {
    if (busy) return;
    setBusy(job);
    try {
      await work();
    } catch (error) {
      if (!wasCancelled(error)) {
        Alert.alert(
          job === 'save' ? 'Backup not saved' : 'Nothing was restored',
          error instanceof Error ? error.message : 'Try again.',
        );
      }
    } finally {
      setBusy(null);
    }
  }

  const save = () =>
    run('save', async () => {
      const now = new Date();
      const content = writeBackup(await exportTables(db), now);
      const folder = await Directory.pickDirectoryAsync();
      const time = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
      const file = folder.createFile(`solo-leveling-${toDateKey(now)}-${time}.json`, 'application/json');
      file.write(content);
      if ((await file.text()) !== content) throw new Error('The file could not be checked. Try another folder.');
      Alert.alert('Backup saved', 'Keep a copy somewhere other than this phone, such as your cloud storage.');
    });

  const restore = () =>
    run('restore', async () => {
      // No file type filter: files sent through chat apps often lose their type.
      const picked = await File.pickFileAsync();
      if (picked.canceled) return;
      if ((picked.result.size ?? 0) > MAX_BYTES) throw new Error('This is not a backup file.');
      const backup = readBackup(await picked.result.text());
      if (!(await confirmRestore(backup, useHunterStore.getState().profile?.name))) return;

      await importTables(db, backup.tables);
      useChallengeStore.setState({ selectedChallenge: null, entries: [] });
      await Promise.all([
        useChallengeStore.getState().loadChallenges(db),
        useSideQuestStore.getState().load(db),
        usePenaltyStore.getState().load(db),
      ]);
      // These shadows rose before the backup was made.
      markArisen(getClears(useChallengeStore.getState().challenges, toDateKey()).map((clear) => clear.id));
      await useHunterStore.getState().load(db);
      Alert.alert('Backup restored', `Welcome back, ${backup.tables.hunter[0].name}.`);
    });

  return { busy, save, restore };
}
