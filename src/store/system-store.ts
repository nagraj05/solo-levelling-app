import { create } from 'zustand';

import type { Clear } from '@/lib/arise';
import type { FeedbackKind } from '@/lib/feedback';
import type { Hunter } from '@/lib/system';

export type SystemAction = { label: string; variant: 'primary' | 'secondary'; onPress: () => void };

export type LevelUp = { before: Hunter; after: Hunter; reward: string };

export type StreakMilestone = { days: number; lastDates: string[]; reward?: string };

/** `onArise` runs when the hunter gives the order. */
export type Arise = { clear: Clear; onArise: () => void };

export type SystemMessage = {
  /** Small label above the title. Defaults to "System". */
  tag?: string;
  /** Red window for bad news. */
  tone?: 'danger';
  title: string;
  body: string;
  /** Large highlighted line, e.g. "+20 EXP". */
  reward?: string;
  /** Which sound and vibration to play as the window opens. */
  feedback: FeedbackKind;
  /** With actions, the window stays open until one is chosen or `countdown` runs out. */
  actions?: SystemAction[];
  /** Shows the full-screen level-up page instead of a window. It plays its own sounds. */
  levelUp?: LevelUp;
  /** Shows the full-screen streak page instead of a window. It plays its own sound. */
  streak?: StreakMilestone;
  /** Shows the full-screen Arise scene instead of a window. It plays its own sounds. */
  arise?: Arise;
  /** Opens as soon as this one closes. */
  next?: SystemMessage;
  countdown?: { ms: number; onExpire: () => void };
};

type SystemState = {
  message: (SystemMessage & { id: number }) | null;
  /** True while a quest is being completed and its own window is still to come. */
  held: boolean;
  setHeld: (held: boolean) => void;
  /** Several hosts can become ready at once. Ask this right before announcing, so none replaces another. */
  isFree: () => boolean;
  announce: (message: SystemMessage) => void;
  dismiss: (id: number) => void;
};

let nextId = 1;

export const useSystemStore = create<SystemState>((set, get) => ({
  message: null,
  held: false,
  setHeld: (held) => set({ held }),
  isFree: () => !get().message && !get().held,
  announce: (message) => set({ message: { ...message, id: nextId++ } }),
  // Ignore a late dismiss from a window that has already been replaced.
  dismiss: (id) => 
    set((state) => {
      if (state.message?.id !== id) return state;
      const { next } = state.message;
      return { message: next ? { ...next, id: nextId++ } : null };
    }),
}));
