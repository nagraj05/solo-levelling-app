import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Particles } from '@/components/particles';
import { PrimaryButton } from '@/components/primary-button';
import { palette } from '@/constants/palette';
import { fromDateKey } from '@/lib/date';
import { giveFeedback } from '@/lib/feedback';
import { STREAK_STEP } from '@/lib/system';
import type { StreakMilestone } from '@/store/system-store';

/** These match the `streak` sound in scripts/generate-sounds.js. */
const FIRST_DAY_MS = 350;
const DAY_GAP_MS = 180;
const IGNITE_MS = 1400;

const FLAME_WIDTH = 230;
const FLAME_HEIGHT = 276;
const OUTER = 'M50 4 C57 25 83 38 83 71 C83 98 69 116 50 116 C31 116 17 98 17 71 C17 55 27 47 30 31 C38 37 41 44 42 51 C50 39 53 22 50 4 Z';
const INNER = 'M52 40 C56 54 71 62 71 83 C71 101 62 112 50 112 C38 112 29 101 29 84 C29 74 35 68 37 59 C42 63 44 67 45 72 C50 63 53 52 52 40 Z';

/** The flame gets rarer colors as the streak grows. */
function flameColor(days: number) {
  if (days >= 30) return palette.danger;
  if (days >= 20) return palette.gold;
  return days >= 10 ? palette.shadow : palette.system;
}

const embers = Array.from({ length: 14 }, (_, index) => ({
  x: ((index * 47) % 180) - 90,
  size: 4 + ((index * 3) % 4) * 2,
  rise: 170 + ((index * 61) % 130),
  duration: 1300 + ((index * 173) % 900),
  delay: (index * 137) % 1100,
}));

function Ember({ ember, color }: { ember: (typeof embers)[number]; color: string }) {
  const rise = useSharedValue(0);
  useEffect(() => {
    rise.set(withDelay(IGNITE_MS + ember.delay, withRepeat(withTiming(1, { duration: ember.duration, easing: Easing.out(Easing.quad) }), -1)));
  }, [ember, rise]);
  const style = useAnimatedStyle(() => ({
    opacity: rise.get() === 0 ? 0 : 1 - rise.get(),
    transform: [{ translateX: ember.x * (1 - rise.get() * 0.35) }, { translateY: 70 - ember.rise * rise.get() }, { rotate: '45deg' }],
  }));
  return (
    <Animated.View
      style={[{ position: 'absolute', width: ember.size, height: ember.size, backgroundColor: color, boxShadow: `0px 0px 8px ${color}` }, style]}
    />
  );
}

/** One completed day. It lights up, then gives its light to the flame. */
function Day({ date, index, color, ignite }: { date: string; index: number; color: string; ignite: SharedValue<number> }) {
  const lit = useSharedValue(0);
  useEffect(() => {
    lit.set(withDelay(FIRST_DAY_MS + index * DAY_GAP_MS, withSpring(1, { damping: 8, stiffness: 240 })));
  }, [index, lit]);

  const boxStyle = useAnimatedStyle(() => ({ transform: [{ scale: 0.8 + lit.get() * 0.2 + ignite.get() * (1 - ignite.get()) * 0.8 }] }));
  const fillStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, lit.get()) }));
  return (
    <View className="items-center">
      <Animated.View
        style={[{ width: 46, height: 46, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' }, boxStyle]}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: `${color}33`, borderWidth: 2, borderColor: color, boxShadow: `0px 0px 14px ${color}99` }, fillStyle]}
        />
        <Text allowFontScaling={false} className="font-display text-xl text-ink">
          {fromDateKey(date).getDate()}
        </Text>
      </Animated.View>
      <Text allowFontScaling={false} className="mt-1.5 font-label text-sm text-muted">
        {fromDateKey(date).toLocaleDateString(undefined, { weekday: 'short' })}
      </Text>
    </View>
  );
}

/** Full-screen celebration for every fifth day of a streak. */
export function StreakPage({ streak, onClosed }: { streak: StreakMilestone; onClosed: () => void }) {
  const { days, lastDates, reward } = streak;
  const color = flameColor(days);
  const [revealed, setRevealed] = useState(false);
  const closing = useRef(false);

  const page = useSharedValue(0);
  const ignite = useSharedValue(0);
  const flame = useSharedValue(0);
  const flicker = useSharedValue(0);
  const flash = useSharedValue(0);

  useEffect(() => {
    giveFeedback('streak');
    page.set(withTiming(1, { duration: 220 }));
    ignite.set(withDelay(IGNITE_MS, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })));
    flame.set(withDelay(IGNITE_MS, withSpring(1, { damping: 15, stiffness: 150 })));
    flicker.set(
      withRepeat(withSequence(withTiming(1, { duration: 260 }), withTiming(0.2, { duration: 190 }), withTiming(0.8, { duration: 230 }), withTiming(0, { duration: 280 })), -1),
    );
    flash.set(withDelay(IGNITE_MS - 40, withSequence(withTiming(0.6, { duration: 40 }), withTiming(0, { duration: 450 }))));
    const reveal = setTimeout(() => setRevealed(true), IGNITE_MS + 550);
    return () => clearTimeout(reveal);
  }, [flame, flash, flicker, ignite, page]);

  function close() {
    if (!revealed || closing.current) return;
    closing.current = true;
    page.set(withTiming(0, { duration: 180 }));
    setTimeout(onClosed, 180);
  }

  const pageStyle = useAnimatedStyle(() => ({ opacity: page.get() }));
  const flameStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, flame.get() * 3),
    transform: [{ scaleX: flame.get() * (1 - flicker.get() * 0.03) }, { scaleY: flame.get() * (1 + flicker.get() * 0.06) }],
  }));
  const innerStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 - flicker.get() * 0.09 }] }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ignite.get() === 0 ? 0 : 1 - ignite.get(),
    transform: [{ scale: 0.4 + ignite.get() * 2.4 }],
  }));
  const numberStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, flame.get() * 2), transform: [{ scale: 0.5 + Math.min(1.1, flame.get()) * 0.5 }] }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() }));

  return (
    <Modal transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <Animated.View style={[{ flex: 1, backgroundColor: palette.canvas }, pageStyle]}>
        <Particles />
        <View className="flex-1 items-center justify-center px-7">
          <View className="items-center justify-center" style={{ width: FLAME_WIDTH, height: FLAME_HEIGHT }}>
            <Animated.View
              style={[{ position: 'absolute', width: 230, height: 230, borderRadius: 115, borderWidth: 3, borderColor: color }, ringStyle]}
            />
            <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: 'bottom' }, flameStyle]}>
              <Svg width={FLAME_WIDTH} height={FLAME_HEIGHT} viewBox="0 0 100 120">
                <Path d={OUTER} fill={`${color}40`} stroke={color} strokeWidth={2} strokeLinejoin="round" />
              </Svg>
              <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: 'bottom' }, innerStyle]}>
                <Svg width={FLAME_WIDTH} height={FLAME_HEIGHT} viewBox="0 0 100 120">
                  <Path d={INNER} fill={`${color}80`} />
                </Svg>
              </Animated.View>
            </Animated.View>
            {embers.map((ember, index) => (
              <Ember key={index} ember={ember} color={index % 3 ? color : '#FFFFFF'} />
            ))}
            <Animated.View style={[{ position: 'absolute', bottom: 18 }, numberStyle]}>
              <Text
                allowFontScaling={false}
                className="text-center font-display"
                style={{ color: '#FFFFFF', fontSize: days > 99 ? 80 : 104, lineHeight: 120, paddingHorizontal: 30, textShadowColor: palette.canvas, textShadowRadius: 18 }}>
                {days}
              </Text>
            </Animated.View>
          </View>

          <View className="mt-5 items-center" style={{ minHeight: 104 }}>
            {revealed ? (
              <Animated.View entering={FadeInDown.springify().damping(13)} className="items-center">
                <Text accessibilityRole="header" className="font-display text-5xl uppercase" style={{ color, textShadowColor: color, textShadowRadius: 16 }}>
                  {days}-day streak
                </Text>
                <Text className="mt-1 font-label text-lg text-muted">
                  {reward ? `${reward} · ` : ''}Next flame at {days + STREAK_STEP} days
                </Text>
              </Animated.View>
            ) : null}
          </View>

          <View
            accessible
            accessibilityLabel={`Last ${lastDates.length} completed days`}
            className="mt-4 flex-row gap-3">
            {lastDates.map((date, index) => (
              <Day key={date} date={date} index={index} color={color} ignite={ignite} />
            ))}
          </View>
        </View>

        <View className="px-7 pb-14" style={{ minHeight: 112 }}>
          {revealed ? (
            <Animated.View entering={FadeInDown.delay(200).springify().damping(13)}>
              <PrimaryButton label="Keep going" onPress={close} />
            </Animated.View>
          ) : null}
        </View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color }, flashStyle]} />
      </Animated.View>
    </Modal>
  );
}
