import type { SQLiteDatabase } from 'expo-sqlite';
import { create } from 'zustand';

import { getHunterProfile, saveHunterProfile } from '@/db/hunter';
import type { HunterProfile } from '@/types/hunter';

type HunterState = {
  /** `undefined` until loaded, `null` before the awakening. */
  profile: HunterProfile | null | undefined;
  load: (db: SQLiteDatabase) => Promise<HunterProfile | null>;
  save: (db: SQLiteDatabase, profile: HunterProfile) => Promise<void>;
};

export const useHunterStore = create<HunterState>((set) => ({
  profile: undefined,

  load: async (db) => {
    const profile = await getHunterProfile(db);
    set({ profile });
    return profile;
  },

  save: async (db, input) => {
    const profile = { ...input, name: input.name.trim() };
    await saveHunterProfile(db, profile);
    set({ profile });
  },
}));
