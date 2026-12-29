import type { SQLiteDatabase } from 'expo-sqlite';
import { create } from 'zustand';

import {
  createChallenge as insertChallenge,
  getChallenge,
  listChallenges,
  listCompletedDates,
  listEntries,
  toggleToday as toggleTodayEntry,
} from '@/db/challenges';
import { toDateKey } from '@/lib/date';
import type { Challenge, CreateChallengeInput, DailyEntry } from '@/types/challenge';

type ChallengeState = {
  challenges: Challenge[];
  /** One date per completed quest, across every challenge. */
  completedDates: string[];
  selectedChallenge: Challenge | null;
  entries: DailyEntry[];
  loading: boolean;
  /** The day that `todayCompleted` refers to. */
  loadedFor: string | null;
  loadChallenges: (db: SQLiteDatabase) => Promise<void>;
  loadChallenge: (db: SQLiteDatabase, id: string) => Promise<void>;
  createChallenge: (db: SQLiteDatabase, input: CreateChallengeInput) => Promise<string>;
  /** Resolves to true when today is now complete, false when it was undone. */
  toggleToday: (db: SQLiteDatabase, challenge: Challenge) => Promise<boolean>;
};

export const useChallengeStore = create<ChallengeState>((set, get) => ({
  challenges: [],
  completedDates: [],
  selectedChallenge: null,
  entries: [],
  loading: false,
  loadedFor: null,

  loadChallenges: async (db) => {
    const loadedFor = toDateKey();
    set({ loading: true });
    try {
      const [challenges, completedDates] = await Promise.all([listChallenges(db), listCompletedDates(db)]);
      set({ challenges, completedDates, loadedFor });
    } finally {
      set({ loading: false });
    }
  },

  loadChallenge: async (db, id) => {
    set({ loading: true });
    try {
      const [selectedChallenge, entries] = await Promise.all([
        getChallenge(db, id),
        listEntries(db, id),
      ]);
      set({ selectedChallenge, entries });
    } finally {
      set({ loading: false });
    }
  },

  createChallenge: async (db, input) => {
    const id = await insertChallenge(db, input);
    await get().loadChallenges(db);
    return id;
  },

  toggleToday: async (db, challenge) => {
    const completed = await toggleTodayEntry(db, challenge);
    await Promise.all([get().loadChallenge(db, challenge.id), get().loadChallenges(db)]);
    return completed;
  },
}));
