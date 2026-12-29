import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { palette } from '@/constants/palette';

/** Drains from both ends toward the center, turns red near the end, then calls `onExpire` once. */
export function CountdownBar({ ms, onExpire }: { ms: number; onExpire: () => void }) {
  const left = useSharedValue(1);
  const [untimed, setUntimed] = useState(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Reading the offer aloud can take longer than the countdown, so screen readers get no limit.
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      if (!active) return;
      if (enabled) {
        setUntimed(true);
        return;
      }
      // The bar shows real time left, so it must move even when animations are reduced.
      left.set(withTiming(0, { duration: ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
      timer = setTimeout(() => onExpireRef.current(), ms);
    });

    return () => {
      active = false;
      clearTimeout(timer);
      cancelAnimation(left);
    };
  }, [left, ms]);

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: left.get() }],
    backgroundColor: interpolateColor(left.get(), [0.2, 0.4], [palette.danger, palette.system]),
  }));

  if (untimed) return null;
  return (
    <View className="mt-6">
      <View className="h-2 border border-line bg-canvas">
        <Animated.View style={[{ flex: 1 }, barStyle]} />
      </View>
      <Text className="mt-2 text-center font-label text-sm text-muted">Choose before the bar runs out</Text>
    </View>
  );
}
