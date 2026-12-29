import { requireOptionalNativeModule } from 'expo';
import type { AudioPlayer } from 'expo-audio';
import { Vibration } from 'react-native';

import { useSettingsStore } from '@/store/settings-store';

export type FeedbackKind = 'quest' | 'level' | 'rank' | 'undo' | 'offer' | 'heartbeat' | 'slash' | 'confirm' | 'charge' | 'tick' | 'penalty' | 'streak' | 'arise';

/** Kinds without a sound only vibrate. */
const sounds: Partial<Record<FeedbackKind, number>> = {
  quest: require('@/assets/sounds/quest.wav'),
  level: require('@/assets/sounds/level.wav'),
  rank: require('@/assets/sounds/rank.wav'),
  undo: require('@/assets/sounds/undo.wav'),
  offer: require('@/assets/sounds/quest.wav'),
  confirm: require('@/assets/sounds/confirm.wav'),
  slash: require('@/assets/sounds/slash.wav'),
  charge: require('@/assets/sounds/charge.wav'),
  penalty: require('@/assets/sounds/penalty.wav'),
  streak: require('@/assets/sounds/streak.wav'),
  arise: require('@/assets/sounds/arise.wav'),
};

/**
 * Milliseconds: wait, buzz, wait, buzz… Timed to the System window, like the sounds:
 * the line appears at 0, the window opens at 120, the reward pops at 290.
 */
const vibrations: Record<FeedbackKind, number[]> = {
  quest: [0, 15, 105, 35, 135, 60],
  level: [0, 20, 100, 45, 125, 40, 45, 40, 45, 40, 45, 160],
  rank: [0, 30, 90, 90, 430, 90, 60, 60, 40, 60, 40, 350],
  undo: [0, 25],
  offer: [0, 15, 105, 30, 90, 30],
  heartbeat: [400, 45, 175, 60, 720, 45, 175, 60],
  slash: [60, 20, 110, 30],
  confirm: [0, 15, 115, 35],
  charge: [0, 30, 170, 40, 140, 50, 110, 60, 80, 80],
  tick: [0, 10],
  streak: [350, 20, 160, 20, 160, 25, 155, 30, 150, 40, 290, 240],
  arise: [0, 60, 540, 30, 250, 40, 220, 50, 190, 60, 160, 70, 130, 90, 460, 320],
  penalty: [0, 20, 100, 260, 120, 160],
};

// Builds made before sound was added don't contain the native module; stay silent there.
const audio = requireOptionalNativeModule('ExpoAudio')
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('expo-audio') as typeof import('expo-audio'))
  : null;
const players = new Map<FeedbackKind, AudioPlayer>();

/** Load sounds early so the first one plays in time with its animation. */
export function prepareSounds() {
  if (!audio || players.size) return;
  // Respect silent mode, and never pause the user's music.
  audio
    .setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' })
    .catch((error) => console.warn('Could not set the audio mode', error));
  for (const [kind, source] of Object.entries(sounds)) {
    players.set(kind as FeedbackKind, audio.createAudioPlayer(source));
  }
}

async function playSound(kind: FeedbackKind) {
  const player = players.get(kind);
  if (!player) return;
  try {
    await player.seekTo(0);
    player.play();
  } catch (error) {
    console.warn('Could not play a sound', error);
  }
}

export function giveFeedback(kind: FeedbackKind) {
  const { sound, vibration } = useSettingsStore.getState();
  if (vibration) Vibration.vibrate(vibrations[kind]);
  if (sound) void playSound(kind);
}
