import { getInstallationTimeAsync } from 'expo-application';
import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

import { askToNotify, canNotify } from '@/lib/notifications';

const ASKED = 'reminders.asked';

/**
 * Reinstalling removes the phone's permission, but a phone backup can bring this app's storage back.
 * So the answer is saved with the time of the install it belongs to.
 */
async function currentInstall() {
  try {
    return String((await getInstallationTimeAsync())?.getTime() ?? 'unknown');
  } catch {
    return 'unknown';
  }
}

type ReminderState = {
  /** Whether the phone lets the app notify. Null until it has been checked. */
  allowed: boolean | null;
  /** Whether this hunter was already asked since installing the app, whatever the answer. Set by `refresh`. */
  asked: boolean;
  markAsked: () => void;
  refresh: () => Promise<void>;
  /** Shows the phone's permission prompt if it still can. */
  ask: () => Promise<boolean>;
};

export const useReminderStore = create<ReminderState>((set, get) => ({
  allowed: null,
  asked: false,
  markAsked: () => {
    set({ asked: true });
    currentInstall()
      .then((install) => Storage.setItem(ASKED, install))
      .catch((error) => console.warn('Could not save that reminders were offered', error));
  },
  refresh: async () => {
    const [allowed, install, askedIn] = await Promise.all([canNotify(), currentInstall(), Storage.getItem(ASKED)]);
    set({ allowed, asked: get().asked || askedIn === install });
  },
  ask: async () => {
    get().markAsked();
    const allowed = await askToNotify();
    set({ allowed });
    return allowed;
  },
}));
