import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Polygon } from 'react-native-svg';

import { Particles } from '@/components/particles';
import { PrimaryButton } from '@/components/primary-button';
import { RankBadge } from '@/components/rank-badge';
import { palette } from '@/constants/palette';
import { giveFeedback } from '@/lib/feedback';
import { rankColor, ranks } from '@/lib/system';
import type { LevelUp } from '@/store/system-store';

/** First the EXP bar and ring fill, and nothing else moves. */
const FILL_START_MS = 350;
const FILL_MS = 1000;
/** Then the old number strains against a full bar. */
const STRAIN_MS = 500;
/** Only then does it give way to the new number. */
const SWITCH_MS = FILL_START_MS + FILL_MS + STRAIN_MS;
/** The `charge` sound builds for this long. */
const CHARGE_SOUND_MS = 950;
/** The `level` and `rank` sounds hit 120 ms after they start. */
const SOUND_LEAD_MS = 120;
const REVEAL_MS = SWITCH_MS + 750;

const SIZE = 250;
const RADIUS = 44;
const LENGTH = 2 * Math.PI * RADIUS;
const easing = Easing.inOut(Easing.cubic);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const shards = Array.from({ length: 22 }, (_, index) => ({
  angle: (index / 22) * Math.PI * 2 + ((index * 5) % 7) * 0.06,
  distance: 130 + ((index * 37) % 90),
  size: 8 + ((index * 3) % 4) * 4,
  spin: (index % 2 ? 1 : -1) * (180 + ((index * 53) % 240)),
  color: [palette.system, palette.shadow, '#FFFFFF', palette.gold][index % 4],
}));

function Shard({ shard, burst }: { shard: (typeof shards)[number]; burst: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const progress = burst.get();
    return {
      opacity: progress === 0 ? 0 : 1 - progress ** 3,
      transform: [
        { translateX: Math.cos(shard.angle) * shard.distance * progress },
        // Falls a little as it slows down.
        { translateY: Math.sin(shard.angle) * shard.distance * progress + 70 * progress ** 2 },
        { rotate: `${shard.spin * progress}deg` },
        { scale: 1 - progress * 0.5 },
      ],
    };
  });
  return (
    <Animated.View
      style={[{ position: 'absolute', width: shard.size, height: shard.size, backgroundColor: shard.color }, style]}
    />
  );
}

function Shockwave({ burst, reach, color }: { burst: SharedValue<number>; reach: number; color: string }) {
  const style = useAnimatedStyle(() => ({
    opacity: burst.get() === 0 ? 0 : (1 - burst.get()) * 0.9,
    transform: [{ scale: 0.5 + burst.get() * reach }],
  }));
  return (
    <Animated.View
      style={[{ position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 3, borderColor: color }, style]}
    />
  );
}

function LevelNumber({ value, color }: { value: number; color: string }) {
  return (
    <Text
      allowFontScaling={false}
      className="text-center font-display"
      style={{
        color: '#FFFFFF',
        fontSize: value > 99 ? 92 : 124,
        lineHeight: 140,
        paddingHorizontal: 34,
        textShadowColor: color,
        textShadowRadius: 34,
      }}>
      {value}
    </Text>
  );
}

/** Fills to the top of the old level, then empties at the switch and shows the start of the new one. */
function LevelBar({ before, after, switched, color }: Pick<LevelUp, 'before' | 'after'> & { switched: boolean; color: string }) {
  const reducedMotion = useReducedMotion();
  const [counted, setCounted] = useState(before.levelExp);
  const fill = useSharedValue(before.levelExp / before.nextLevelExp);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (switched) {
      fill.set(0);
      fill.set(withDelay(350, withTiming(after.levelExp / after.nextLevelExp, { duration: 600, easing: Easing.out(Easing.cubic) })));
      glow.set(withTiming(0, { duration: 300 }));
      return;
    }
    fill.set(withDelay(FILL_START_MS, withTiming(1, { duration: FILL_MS, easing })));
    glow.set(withDelay(FILL_START_MS + FILL_MS, withTiming(1, { duration: 120 })));
  }, [after, fill, glow, switched]);

  useEffect(() => {
    if (reducedMotion) return;
    const from = performance.now() + FILL_START_MS;
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, Math.max(0, (now - from) / FILL_MS));
      setCounted(Math.round(before.levelExp + (before.nextLevelExp - before.levelExp) * easing(progress)));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [before, reducedMotion]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));
  const glowStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 + glow.get() * 0.35 }, { scaleX: 1 + glow.get() * 0.02 }] }));
  const current = switched ? after.levelExp : reducedMotion ? before.nextLevelExp : counted;
  const total = switched ? after.nextLevelExp : before.nextLevelExp;

  return (
    <View accessible accessibilityLabel={`${after.levelExp} of ${after.nextLevelExp} EXP to the next level`}>
      <View className="mb-2 flex-row items-end justify-between">
        <Text className="font-display text-base tracking-[2px]" style={{ color }}>
          EXP
        </Text>
        <Text className="font-display text-xl text-ink">
          {current} <Text className="text-muted">/ {total}</Text>
        </Text>
      </View>
      <Animated.View
        style={[{ height: 18, borderWidth: 1, padding: 2, borderColor: `${color}88`, backgroundColor: `${color}14` }, glowStyle]}>
        <Animated.View
          style={[{ height: '100%', backgroundColor: color, boxShadow: `0px 0px 14px ${color}` }, fillStyle]}
        />
      </Animated.View>
    </View>
  );
}

/** Full-screen celebration: the bar fills, the old level shatters, and the new one bounces in. */
export function LevelUpPage({ levelUp, onClosed }: { levelUp: LevelUp; onClosed: () => void }) {
  const { before, after, reward } = levelUp;
  const { width } = useWindowDimensions();
  const rankedUp = after.rank !== before.rank;
  const color = rankedUp ? rankColor(after.rank) : palette.system;
  const nextRank = ranks.find((item) => item.fromLevel > after.level);
  const title = rankedUp ? 'RANK UP' : 'LEVEL UP';

  const [switched, setSwitched] = useState(false);
  const [burstDone, setBurstDone] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const closing = useRef(false);

  const page = useSharedValue(0);
  const fill = useSharedValue(before.levelExp / before.nextLevelExp);
  const strain = useSharedValue(0);
  const jitter = useSharedValue(0);
  const burst = useSharedValue(0);
  const flash = useSharedValue(0);
  const next = useSharedValue(0);
  const turn = useSharedValue(0);

  useEffect(() => {
    page.set(withTiming(1, { duration: 220 }));
    fill.set(withDelay(FILL_START_MS, withTiming(1, { duration: FILL_MS, easing })));
    strain.set(
      withDelay(FILL_START_MS + FILL_MS, withTiming(1, { duration: STRAIN_MS, easing: Easing.in(Easing.quad) })),
    );
    jitter.set(withRepeat(withSequence(withTiming(1, { duration: 35 }), withTiming(-1, { duration: 35 })), 28, true));
    burst.set(withDelay(SWITCH_MS, withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })));
    flash.set(
      withDelay(SWITCH_MS - 50, withSequence(withTiming(0.85, { duration: 50 }), withTiming(0, { duration: 420 }))),
    );
    next.set(withDelay(SWITCH_MS, withSpring(1, { damping: 9, stiffness: 170, mass: 0.9 })));
    turn.set(withRepeat(withTiming(1, { duration: 24_000, easing: Easing.linear }), -1));

    const timers = [
      setTimeout(() => giveFeedback('charge'), SWITCH_MS - CHARGE_SOUND_MS),
      setTimeout(() => giveFeedback(rankedUp ? 'rank' : 'level'), SWITCH_MS - SOUND_LEAD_MS),
      setTimeout(() => setSwitched(true), SWITCH_MS),
      setTimeout(() => setBurstDone(true), SWITCH_MS + 200),
      setTimeout(() => setRevealed(true), REVEAL_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [burst, fill, flash, jitter, next, page, rankedUp, strain, turn]);

  function close() {
    if (!revealed || closing.current) return;
    closing.current = true;
    page.set(withTiming(0, { duration: 180 }));
    setTimeout(onClosed, 180);
  }

  const pageStyle = useAnimatedStyle(() => ({ opacity: page.get() }));
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - fill.get()) }));
  const crestStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));
  const oldStyle = useAnimatedStyle(() => ({
    opacity: burst.get() > 0 ? 0 : 1,
    transform: [{ translateX: jitter.get() * strain.get() * 7 }, { scale: 1 + strain.get() * 0.28 }],
  }));
  const newStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, next.get() * 4),
    transform: [{ scale: 0.2 + next.get() * 0.8 }],
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() }));

  return (
    <Modal transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <Animated.View style={[{ flex: 1, backgroundColor: palette.canvas }, pageStyle]}>
        <Particles />
        <View className="flex-1 items-center justify-center px-7">
          <View className="h-20 flex-row items-end justify-center" accessible accessibilityRole="header" accessibilityLabel={title}>
            {burstDone
              ? [...title].map((letter, index) => (
                  <Animated.Text
                    key={index}
                    entering={ZoomIn.delay(index * 45).springify().damping(10).stiffness(220)}
                    allowFontScaling={false}
                    className="font-display text-6xl"
                    style={{ color, minWidth: letter === ' ' ? 18 : undefined, textShadowColor: color, textShadowRadius: 18 }}>
                    {letter}
                  </Animated.Text>
                ))
              : null}
          </View>

          <View
            accessible
            accessibilityLabel={`Level ${before.level} to level ${after.level}`}
            className="my-6 items-center justify-center"
            style={{ width: SIZE, height: SIZE }}>
            <Animated.View style={[{ position: 'absolute' }, crestStyle]}>
              <Svg width={SIZE * 1.25} height={SIZE * 1.25} viewBox="0 0 100 100">
                <Polygon points="50,2 92,26 92,74 50,98 8,74 8,26" fill={`${color}0D`} stroke={`${color}55`} strokeWidth={0.8} />
                <Polygon points="98,50 74,92 26,92 2,50 26,8 74,8" fill="none" stroke={`${palette.accent}66`} strokeWidth={0.8} />
              </Svg>
            </Animated.View>
            <Svg width={SIZE} height={SIZE} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
              <Circle cx={50} cy={50} r={RADIUS} fill={palette.canvas} stroke={palette.line} strokeWidth={4} />
              <AnimatedCircle
                cx={50}
                cy={50}
                r={RADIUS}
                fill="none"
                stroke={color}
                strokeWidth={4}
                strokeDasharray={LENGTH}
                transform="rotate(-90 50 50)"
                animatedProps={ringProps}
              />
            </Svg>
            <Shockwave burst={burst} reach={1.2} color="#FFFFFF" />
            <Shockwave burst={burst} reach={2.2} color={color} />
            {shards.map((shard, index) => (
              <Shard key={index} shard={shard} burst={burst} />
            ))}
            <Animated.View style={[{ position: 'absolute' }, oldStyle]}>
              <LevelNumber value={before.level} color={color} />
            </Animated.View>
            <Animated.View style={[{ position: 'absolute' }, newStyle]}>
              <LevelNumber value={after.level} color={color} />
            </Animated.View>
          </View>

          {/* Keeps its height, so the number doesn't jump when the details arrive. */}
          <View style={{ width: Math.min(width - 56, 400), minHeight: 160 }}>
            <LevelBar before={before} after={after} switched={switched} color={color} />
            {revealed ? (
                <Animated.View entering={FadeInDown.springify().damping(14)} className="mt-6 flex-row items-center justify-center">
                  {rankedUp ? <RankBadge letter={after.rank} color={color} size={72} /> : null}
                  <View className={rankedUp ? 'ml-3' : 'items-center'}>
                    <Text className="font-display text-2xl text-ink">
                      {rankedUp ? `You are now ${after.rank}-rank` : `${reward} pushed you further`}
                    </Text>
                    <Text className="font-label text-lg text-muted">
                      {nextRank ? `${nextRank.rank}-rank unlocks at level ${nextRank.fromLevel}` : 'Highest rank reached'}
                    </Text>
                  </View>
                </Animated.View>
            ) : null}
          </View>
        </View>

        <View className="px-7 pb-14" style={{ minHeight: 112 }}>
          {revealed ? (
            <Animated.View entering={FadeInDown.delay(280).springify().damping(13)}>
              <PrimaryButton label="Continue" onPress={close} />
            </Animated.View>
          ) : null}
        </View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }, flashStyle]} />
      </Animated.View>
    </Modal>
  );
}
