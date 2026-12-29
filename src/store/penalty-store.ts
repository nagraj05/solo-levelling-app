import type { SQLiteDatabase } from 'expo-sqlite';
import { create } from 'zustand';

import { listSavedDays, loadPenalties, markPenaltySeen, togglePenalty } from '@/db/penalties';
import { toDateKey } from '@/lib/date';
import type { Penalty, SavedDay } from '@/types/penalty';

type PenaltyState = {
  /** Quests missed the day before `loadedFor`, longest streak first. They share one task. */
  penalties: Penalty[];
  saved: SavedDay[];
  loadedFor: string | null;
  load: (db: SQLiteDatabase) => Promise<void>;
  markSeen: (db: SQLiteDatabase, missedDate: string) => Promise<void>;
  toggle: (db: SQLiteDatabase, penalty: Penalty) => Promise<boolean>;
};

export const usePenaltyStore = create<PenaltyState>((set, get) => ({
  penalties: [],
  saved: [],
  loadedFor: null,

  load: async (db) => {
    const loadedFor = toDateKey();
    const penalties = await loadPenalties(db);
    set({ penalties, saved: await listSavedDays(db), loadedFor });
  },

  markSeen: async (db, missedDate) => {
    await markPenaltySeen(db, missedDate);
    await get().load(db);
  },

  toggle: async (db, penalty) => {
    try {
      return await togglePenalty(db, penalty);
    } finally {
      await get().load(db);
    }
  },
}));
