import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

type SettingsState = {
  sound: boolean;
  vibration: boolean;
  reminders: boolean;
  setSound: (enabled: boolean) => void;
  setVibration: (enabled: boolean) => void;
  setReminders: (enabled: boolean) => void;
};

const read = (key: string) => Storage.getItemSync(key) !== 'off';
const write = (key: string, enabled: boolean) => Storage.setItemSync(key, enabled ? 'on' : 'off');

export const useSettingsStore = create<SettingsState>((set) => ({
  sound: read('settings.sound'),
  vibration: read('settings.vibration'),
  reminders: read('settings.reminders'),
  setSound: (sound) => {
    write('settings.sound', sound);
    set({ sound });
  },
  setVibration: (vibration) => {
    write('settings.vibration', vibration);
    set({ vibration });
  },
  setReminders: (reminders) => {
    write('settings.reminders', reminders);
    set({ reminders });
  },
}));
