import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { onReminderTap, syncReminders } from '@/lib/notifications';
import { planReminders } from '@/lib/reminders';
import { useChallengeStore } from '@/store/challenge-store';
import { useReminderStore } from '@/store/reminder-store';
import { useSettingsStore } from '@/store/settings-store';

/** Keeps scheduled reminders in step with the quests, and opens a quest when its reminder is tapped. */
export function ReminderHost() {
  const challenges = useChallengeStore((state) => state.challenges);
  const loadedFor = useChallengeStore((state) => state.loadedFor);
  const enabled = useSettingsStore((state) => state.reminders);
  const allowed = useReminderStore((state) => state.allowed);
  const refresh = useReminderStore((state) => state.refresh);
  const [opened, setOpened] = useState(0);

  // Permission, date and time zone can all change while the app is in the background.
  useEffect(() => {
    const check = () => refresh().catch((error) => console.warn('Could not check notifications', error));
    void check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setOpened((count) => count + 1);
      void check();
    });
    return () => subscription.remove();
  }, [refresh]);

  // Hunters who awakened before reminders existed, or whose progress came back after a reinstall, were never asked.
  useEffect(() => {
    const { asked, ask } = useReminderStore.getState();
    if (!enabled || allowed !== false || asked) return;
    ask().catch((error) => console.warn('Could not ask to send reminders', error));
  }, [allowed, enabled]);

  useEffect(() => {
    if (loadedFor === null || allowed === null) return;
    const done = new Set(challenges.filter((item) => item.todayCompleted).map((item) => item.id));
    void syncReminders(enabled && allowed ? planReminders(challenges, loadedFor, new Date()) : [], done);
  }, [allowed, challenges, enabled, loadedFor, opened]);

  useEffect(() => onReminderTap((id) => router.push(`/challenge/${id}`)), []);

  return null;
}
