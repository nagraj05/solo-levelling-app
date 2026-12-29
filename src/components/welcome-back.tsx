import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AvatarPortrait } from '@/components/avatar-portrait';
import { WindowIn } from '@/components/window-in';
import { palette } from '@/constants/palette';
import type { HunterProfile } from '@/types/hunter';

const HOLD_MS = 1500;
const FADE_MS = 250;

/** The short opening for a hunter who has already awakened. */
export function WelcomeBack({ profile, onDone }: { profile: HunterProfile; onDone: () => void }) {
  const cover = useSharedValue(1);

  const [open, setOpen] = useState(false);
  const onOpen = useCallback(() => setOpen(true), []);

  // Count from when the text is readable. The app is still loading behind this, so a timer
  // started on mount can run out before the window has opened.
  useEffect(() => {
    if (!open) return;
    const fade = setTimeout(() => cover.set(withTiming(0, { duration: FADE_MS })), HOLD_MS);
    const done = setTimeout(onDone, HOLD_MS + FADE_MS);
    return () => {
      clearTimeout(fade);
      clearTimeout(done);
    };
  }, [cover, onDone, open]);

  const style = useAnimatedStyle(() => ({ opacity: cover.get() }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: palette.canvas, justifyContent: 'center' }, style]}>
      <WindowIn onOpen={onOpen}>
        <View className="items-center border-y border-system/60 bg-surface py-7">
          <AvatarPortrait id={profile.avatar} size={112} />
          <Text className="mt-4 font-label text-sm uppercase tracking-[4px] text-system">Welcome back, hunter</Text>
          <Text className="font-display text-4xl uppercase text-ink">{profile.name}</Text>
        </View>
      </WindowIn>
    </Animated.View>
  );
}
