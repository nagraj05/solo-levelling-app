import { create } from 'zustand';

import type { FeedbackKind } from '@/lib/feedback';

export type SystemMessage = {
  title: string;
  body: string;
  /** Large highlighted line, e.g. "+20 EXP". */
  reward?: string;
  /** Which sound and vibration to play as the window opens. */
  feedback: FeedbackKind;
};

type SystemState = {
  message: (SystemMessage & { id: number }) | null;
  announce: (message: SystemMessage) => void;
  dismiss: (id: number) => void;
};

let nextId = 1;

export const useSystemStore = create<SystemState>((set) => ({
  message: null,
  announce: (message) => set({ message: { ...message, id: nextId++ } }),
  // Ignore a late dismiss from a window that has already been replaced.
  dismiss: (id) => set((state) => (state.message?.id === id ? { message: null } : state)),
}));
