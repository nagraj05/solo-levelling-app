import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

import { askToNotify, canNotify } from '@/lib/notifications';

const ASKED = 'reminders.asked';

type ReminderState = {
  /** Whether the phone lets the app notify. Null until it has been checked. */
  allowed: boolean | null;
  /** Whether this hunter has already been asked once, whatever the answer. */
  asked: boolean;
  markAsked: () => void;
  refresh: () => Promise<void>;
  /** Shows the phone's permission prompt if it still can. */
  ask: () => Promise<boolean>;
};

export const useReminderStore = create<ReminderState>((set, get) => ({
  allowed: null,
  asked: Storage.getItemSync(ASKED) === 'yes',
  markAsked: () => {
    Storage.setItemSync(ASKED, 'yes');
    set({ asked: true });
  },
  refresh: async () => set({ allowed: await canNotify() }),
  ask: async () => {
    get().markAsked();
    const allowed = await askToNotify();
    set({ allowed });
    return allowed;
  },
}));
