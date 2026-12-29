import type { SQLiteDatabase } from 'expo-sqlite';
import { create } from 'zustand';

import {
  answerSideQuest,
  getSideQuest,
  listCompletedSideQuests,
  offerSideQuest,
  toggleSideQuest,
} from '@/db/side-quests';
import { toDateKey } from '@/lib/date';
import type { SideQuest } from '@/types/side-quest';

type SideQuestState = {
  /** The side quest of `loadedFor`, whatever its status. */
  quest: SideQuest | null;
  /** Newest first. */
  completed: SideQuest[];
  loadedFor: string | null;
  load: (db: SQLiteDatabase) => Promise<void>;
  offer: (db: SQLiteDatabase) => Promise<SideQuest | null>;
  answer: (db: SQLiteDatabase, quest: SideQuest, accept: boolean) => Promise<void>;
  toggle: (db: SQLiteDatabase, quest: SideQuest) => Promise<boolean>;
};

export const useSideQuestStore = create<SideQuestState>((set, get) => ({
  quest: null,
  completed: [],
  loadedFor: null,

  load: async (db) => {
    const today = toDateKey();
    const [quest, completed] = await Promise.all([getSideQuest(db, today), listCompletedSideQuests(db)]);
    set({ quest, completed, loadedFor: today });
  },

  offer: async (db) => {
    const quest = await offerSideQuest(db);
    set({ quest });
    return quest;
  },

  answer: async (db, quest, accept) => {
    try {
      await answerSideQuest(db, quest, accept);
    } finally {
      await get().load(db);
    }
  },

  toggle: async (db, quest) => {
    try {
      return await toggleSideQuest(db, quest);
    } finally {
      await get().load(db);
    }
  },
}));

export function sideQuestExp(completed: SideQuest[]) {
  return completed.reduce((sum, quest) => sum + quest.exp, 0);
}
