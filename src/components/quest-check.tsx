import { Check } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { palette } from '@/constants/palette';

/** Runs `play` only when `done` changes from false to true, not when the row first appears. */
function useOnComplete(done: boolean, play: () => void) {
  const before = useRef(done);
  useEffect(() => {
    if (done && !before.current) play();
    before.current = done;
  });
}

/** Blue flash with a bright bar that sweeps across the quest row. */
export function QuestFlash({ done }: { done: boolean }) {
  const flash = useSharedValue(0);
  const sweep = useSharedValue(0);

  useOnComplete(done, () => {
    flash.set(withSequence(withTiming(1, { duration: 70 }), withTiming(0, { duration: 430 })));
    sweep.set(0);
    sweep.set(withTiming(1, { duration: 380, easing: Easing.out(Easing.quad) }));
  });

  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() * 0.65 }));
  const sweepStyle = useAnimatedStyle(() => ({ opacity: flash.get(), left: `${sweep.get() * 110 - 10}%` }));

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: palette.system }, flashStyle]} />
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 14,
            backgroundColor: '#FFFFFF',
            boxShadow: `0px 0px 24px 8px ${palette.system}`,
          },
          sweepStyle,
        ]}
      />
    </View>
  );
}

/** Quest tick box. The tick drops in large and snaps into place. */
export function QuestCheckbox({ done }: { done: boolean }) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);

  useOnComplete(done, () => {
    scale.set(2.6);
    scale.set(
      withSequence(
        withTiming(0.8, { duration: 170, easing: Easing.in(Easing.quad) }),
        withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }),
      ),
    );
    glow.set(1);
    glow.set(withDelay(160, withTiming(0, { duration: 400 })));
  });

  const boxStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(glow.get(), [0, 1], [done ? palette.success : palette.system, '#FFFFFF']),
  }));
  const tickStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View
      style={[
        {
          width: 36,
          height: 36,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          backgroundColor: done ? `${palette.success}26` : 'transparent',
        },
        boxStyle,
      ]}>
      {done ? (
        <Animated.View style={tickStyle}>
          <Check size={22} color={palette.success} strokeWidth={3.2} />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}
