import { BellRing } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, RadialGradient, Stop } from 'react-native-svg';

import { AvatarPortrait } from '@/components/avatar-portrait';
import { PrimaryButton } from '@/components/primary-button';
import { RankBadge } from '@/components/rank-badge';
import { SystemPanel } from '@/components/system-panel';
import { WindowIn } from '@/components/window-in';
import { palette } from '@/constants/palette';
import { useTypewriter } from '@/hooks/use-typewriter';
import { getAvatar } from '@/lib/avatars';
import { giveFeedback } from '@/lib/feedback';
import { rankColor } from '@/lib/system';

function Glow({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={0.85} />
          <Stop offset="0.45" stopColor={color} stopOpacity={0.3} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} r={50} fill="url(#glow)" />
    </Svg>
  );
}

const beat = () =>
  withSequence(
    withTiming(1, { duration: 90, easing: Easing.out(Easing.quad) }),
    withTiming(0.35, { duration: 130 }),
    withTiming(0.85, { duration: 90, easing: Easing.out(Easing.quad) }),
    withTiming(0, { duration: 520 }),
  );

/** Darkness and two heartbeats. The delays match the `heartbeat` vibration. */
export function HeartbeatScene({ onDone }: { onDone: () => void }) {
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    giveFeedback('heartbeat');
    pulse.set(withDelay(400, withSequence(beat(), withDelay(170, beat()))));
    const timer = setTimeout(onDone, reducedMotion ? 900 : 2500);
    return () => clearTimeout(timer);
  }, [onDone, pulse, reducedMotion]);

  const style = useAnimatedStyle(() => ({
    opacity: pulse.get(),
    transform: [{ scale: 0.6 + pulse.get() * 0.5 }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Skip"
      onPress={onDone}
      className="flex-1 items-center justify-center">
      <Animated.View style={style}>
        <Glow size={340} color={palette.accent} />
      </Animated.View>
    </Pressable>
  );
}

const CALL = 'You have met all the requirements to become a hunter.';

export function CallScene({
  onAccept,
  onRestore,
  restoring,
}: {
  onAccept: () => void;
  onRestore: () => void;
  restoring: boolean;
}) {
  const { typed, rest, done, finish } = useTypewriter(CALL, 500);

  useEffect(() => giveFeedback('offer'), []);

  return (
    <Pressable accessible={false} onPress={finish} className="flex-1 justify-center px-7">
      <WindowIn>
        <SystemPanel label="System" glow>
          <View className="px-2 py-5">
            {/* The untyped part is invisible but keeps its space, so the window doesn't grow. */}
            <Text accessibilityLabel={CALL} className="text-center font-display text-2xl leading-9 text-ink">
              {typed}
              <Text style={{ color: 'transparent' }}>{rest}</Text>
            </Text>
            <View className="mt-7" style={{ minHeight: 172 }}>
              {done ? (
                <Animated.View entering={FadeIn.duration(300)}>
                  <Text className="mb-4 text-center font-label text-lg text-system">Will you accept?</Text>
                  <View className="gap-3">
                    <PrimaryButton label="Accept" disabled={restoring} onPress={onAccept} />
                    <PrimaryButton label="I have a backup" variant="secondary" loading={restoring} onPress={onRestore} />
                  </View>
                </Animated.View>
              ) : null}
            </View>
          </View>
        </SystemPanel>
      </WindowIn>
    </Pressable>
  );
}

/** Explains the reminders before the phone shows its own permission prompt. */
export function AlertsScene({ asking, onAllow, onSkip }: { asking: boolean; onAllow: () => void; onSkip: () => void }) {
  return (
    <View className="flex-1 justify-center px-7">
      <WindowIn>
        <SystemPanel label="Notifications" glow>
          <View className="items-center px-2 py-5">
            <BellRing color={palette.system} size={46} />
            <Text accessibilityRole="header" className="mt-4 text-center font-display text-2xl text-ink">
              Let the System call you.
            </Text>
            <Text className="mb-6 mt-2 text-center font-label text-lg leading-6 text-muted">
              One reminder a day for each quest, at the time you choose. None once it is done.
            </Text>
            <View className="w-full gap-3">
              <PrimaryButton label="Allow" loading={asking} onPress={onAllow} />
              <PrimaryButton label="Not now" variant="secondary" disabled={asking} onPress={onSkip} />
            </View>
          </View>
        </SystemPanel>
      </WindowIn>
    </View>
  );
}

const CHARGE_MS = 900;
const rays = Array.from({ length: 28 }, (_, index) => {
  const angle = (index / 28) * Math.PI * 2;
  const start = 26 + ((index * 7) % 5) * 2;
  return {
    x1: 50 + Math.cos(angle) * start,
    y1: 50 + Math.sin(angle) * start,
    x2: 50 + Math.cos(angle) * 50,
    y2: 50 + Math.sin(angle) * 50,
    width: 0.35 + ((index * 3) % 4) * 0.25,
  };
});

/** The hunter charges up, the screen flashes, and the first rank slams in. */
export function AwakenedScene({
  name,
  avatar,
  saving,
  onEnter,
}: {
  name: string;
  avatar: string;
  saving: boolean;
  onEnter: () => void;
}) {
  const { width } = useWindowDimensions();
  const { color } = getAvatar(avatar);
  const [revealed, setRevealed] = useState(false);
  const charge = useSharedValue(0);
  const flash = useSharedValue(0);
  const burst = useSharedValue(0);
  const slam = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    giveFeedback('charge');
    charge.set(withTiming(1, { duration: CHARGE_MS, easing: Easing.in(Easing.quad) }));
    flash.set(
      withDelay(CHARGE_MS - 60, withSequence(withTiming(1, { duration: 60 }), withTiming(0, { duration: 520 }))),
    );
    burst.set(withDelay(CHARGE_MS, withTiming(1, { duration: 750, easing: Easing.out(Easing.cubic) })));
    slam.set(withDelay(CHARGE_MS + 260, withTiming(1, { duration: 240, easing: Easing.in(Easing.cubic) })));
    shake.set(
      withDelay(
        CHARGE_MS + 490,
        withSequence(
          withTiming(9, { duration: 40 }),
          withTiming(-7, { duration: 50 }),
          withTiming(4, { duration: 50 }),
          withTiming(0, { duration: 60 }),
        ),
      ),
    );
    const sound = setTimeout(() => giveFeedback('rank'), CHARGE_MS - 60);
    const reveal = setTimeout(() => setRevealed(true), CHARGE_MS + 900);
    return () => {
      clearTimeout(sound);
      clearTimeout(reveal);
    };
  }, [burst, charge, flash, shake, slam]);

  const sceneStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: charge.get(),
    transform: [{ scale: 0.3 + charge.get() * 0.9 }],
  }));
  const heroStyle = useAnimatedStyle(() => ({
    opacity: 0.12 + charge.get() * 0.88,
    transform: [{ scale: 0.86 + charge.get() * 0.14 }],
  }));
  const burstStyle = useAnimatedStyle(() => ({
    opacity: burst.get() === 0 ? 0 : 1 - burst.get(),
    transform: [{ scale: 0.6 + burst.get() * 1.5 }],
  }));
  const slamStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, slam.get() * 2),
    transform: [{ scale: 3 - slam.get() * 2 }],
  }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: slam.get() }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() }));

  const hero = Math.min(240, width * 0.58);
  const stage = hero * 1.7;

  return (
    <View className="flex-1">
      <Animated.View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center' }, sceneStyle]}>
        <View className="items-center justify-center" style={{ width: stage, height: hero + 40 }}>
          <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, glowStyle]}>
            <Glow size={stage} color={color} />
          </Animated.View>
          <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, burstStyle]}>
            <Svg width={stage} height={stage} viewBox="0 0 100 100">
              {rays.map((ray, index) => (
                <Line
                  key={index}
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke={index % 3 ? color : '#FFFFFF'}
                  strokeWidth={ray.width}
                />
              ))}
            </Svg>
          </Animated.View>
          <Animated.View style={heroStyle}>
            <AvatarPortrait id={avatar} size={hero} />
          </Animated.View>
          <Animated.View style={[{ position: 'absolute', bottom: -18 }, slamStyle]}>
            <View style={{ backgroundColor: palette.canvas, borderRadius: 50 }}>
              <RankBadge letter="E" color={rankColor('E')} size={92} />
            </View>
          </Animated.View>
        </View>
        <Animated.View style={[{ alignItems: 'center', marginTop: 40, paddingHorizontal: 28 }, titleStyle]}>
          <Text className="font-label text-base uppercase tracking-[5px] text-system">You have awakened</Text>
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            numberOfLines={1}
            className="mt-1 text-center font-display text-5xl uppercase text-ink"
            style={{ textShadowColor: color, textShadowRadius: 20 }}>
            {name}
          </Text>
          <Text className="mt-1 font-label text-lg text-muted">E-rank hunter · Level 1</Text>
        </Animated.View>
      </Animated.View>
      <View className="px-7 pb-8" style={{ minHeight: 88 }}>
        {revealed ? (
          <Animated.View entering={FadeIn.duration(350)}>
            <PrimaryButton label="Begin" loading={saving} onPress={onEnter} />
          </Animated.View>
        ) : null}
      </View>
      {/* Reaches past the safe area, so the flash covers the whole screen. */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { top: -120, bottom: -120, backgroundColor: '#FFFFFF' }, flashStyle]}
      />
    </View>
  );
}
