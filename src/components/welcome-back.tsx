import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { AvatarPortrait } from '@/components/avatar-portrait';
import { WindowIn } from '@/components/window-in';
import { palette } from '@/constants/palette';
import type { HunterProfile } from '@/types/hunter';

const SHOW_MS = 1050;
const FADE_MS = 250;

/** The short opening for a hunter who has already awakened. */
export function WelcomeBack({ profile, onDone }: { profile: HunterProfile; onDone: () => void }) {
  const cover = useSharedValue(1);

  useEffect(() => {
    cover.set(withDelay(SHOW_MS, withTiming(0, { duration: FADE_MS })));
    const timer = setTimeout(onDone, SHOW_MS + FADE_MS);
    return () => clearTimeout(timer);
  }, [cover, onDone]);

  const style = useAnimatedStyle(() => ({ opacity: cover.get() }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: palette.canvas, justifyContent: 'center' }, style]}>
      <WindowIn>
        <View className="items-center border-y border-system/60 bg-surface py-7">
          <AvatarPortrait id={profile.avatar} size={112} />
          <Text className="mt-4 font-label text-sm uppercase tracking-[4px] text-system">Welcome back, hunter</Text>
          <Text className="font-display text-4xl uppercase text-ink">{profile.name}</Text>
        </View>
      </WindowIn>
    </Animated.View>
  );
}
