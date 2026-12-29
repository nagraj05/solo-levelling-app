import { useIsFocused } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { palette } from '@/constants/palette';

type Mote = { left: number; size: number; seconds: number; offset: number; sway: number; opacity: number };

const COUNT = 18;

/** Spread evenly but irregularly, and the same on every screen. */
const motes: Mote[] = Array.from({ length: COUNT }, (_, i) => {
  const pick = (step: number) => (i * step + 0.13) % 1;
  return {
    left: pick(0.618),
    size: 2 + pick(0.377) * 3.5,
    seconds: 13 + pick(0.731) * 14,
    offset: pick(0.419),
    sway: 6 + pick(0.557) * 16,
    opacity: 0.3 + pick(0.293) * 0.4,
  };
});

function MoteView({ mote, height }: { mote: Mote; height: number }) {
  const travel = useSharedValue(0);

  useEffect(() => {
    // Position follows the clock, so motes don't jump back when you change tabs.
    const duration = mote.seconds * 1000;
    const start = (mote.offset + (Date.now() % duration) / duration) % 1;
    travel.set(start);
    travel.set(withRepeat(withTiming(start + 1, { duration, easing: Easing.linear }), -1));
    return () => cancelAnimation(travel);
  }, [mote, travel]);

  const style = useAnimatedStyle(() => {
    const progress = travel.get() % 1;
    return {
      // Fades in at the bottom and out at the top.
      opacity: mote.opacity * Math.sin(progress * Math.PI),
      transform: [
        { translateY: height * (1 - progress) },
        { translateX: Math.sin(progress * Math.PI * 4) * mote.sway },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: 0,
          left: `${mote.left * 100}%`,
          width: mote.size,
          height: mote.size,
          borderRadius: mote.size,
          backgroundColor: '#B5E9FF',
          boxShadow: `0px 0px ${mote.size * 2.5}px ${mote.size * 0.6}px ${palette.system}`,
        },
        style,
      ]}
    />
  );
}

/** Faint blue motes drifting upward. Runs only on the visible screen, and not with reduced motion. */
export function Particles() {
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const { height } = useWindowDimensions();

  if (!focused || reducedMotion) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {motes.map((mote, index) => (
        <MoteView key={index} mote={mote} height={height} />
      ))}
    </View>
  );
}
