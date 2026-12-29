import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { Particles } from '@/components/particles';
import { PrimaryButton } from '@/components/primary-button';
import { ShadowEyes, ShadowFigure } from '@/components/shadow-figure';
import { palette } from '@/constants/palette';
import { giveFeedback } from '@/lib/feedback';
import { DUNGEON_DAYS, rankColor } from '@/lib/system';
import type { Arise } from '@/store/system-store';

/** Counted from the tap on "Arise". These match the `arise` sound in scripts/generate-sounds.js. */
const RISE_MS = 600;
const RISING_MS = 1600;
const EYES_MS = RISE_MS + RISING_MS + 100;
const REVEAL_MS = EYES_MS + 650;

const STAGE = 360;
const FIGURE = 250;
/** Distance from the bottom of the stage to the ground the shadow rises out of. */
const GROUND = 62;
const PUFF = 200;

const purple = require('@/assets/images/smoke-purple.png');
const black = require('@/assets/images/smoke-black.png');

/** Spread evenly but irregularly, and the same every time. */
const spread = (index: number, step: number) => (index * step + 0.17) % 1;

/** Lies on the ground and slowly churns. */
const pool = Array.from({ length: 9 }, (_, index) => ({
  source: index % 3 === 1 ? black : purple,
  x: (index / 8 - 0.5) * 250,
  offset: spread(index, 0.618),
  size: 0.75 + spread(index, 0.377) * 0.45,
  front: index % 2 === 0,
}));

/** Climbs around the shadow while it rises. */
const column = Array.from({ length: 18 }, (_, index) => ({
  source: index % 5 === 0 ? black : purple,
  x: (spread(index, 0.618) - 0.5) * 210,
  offset: spread(index, 0.419),
  size: 0.7 + spread(index, 0.733) * 0.65,
  sway: 14 + spread(index, 0.291) * 26,
  front: index % 3 === 0,
}));

/** Blown away when the eyes open. */
const blast = Array.from({ length: 10 }, (_, index) => ({
  source: index % 4 === 3 ? black : purple,
  angle: Math.PI + (index / 9) * Math.PI,
  reach: 130 + spread(index, 0.531) * 90,
  size: 0.7 + spread(index, 0.377) * 0.5,
}));

const puffStyle = { position: 'absolute', bottom: GROUND - PUFF / 2, width: PUFF, height: PUFF } as const;

function PoolPuff({ puff, clock, order }: { puff: (typeof pool)[number]; clock: SharedValue<number>; order: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const turn = (clock.get() + puff.offset) * Math.PI * 2;
    return {
      opacity: 0.62 + Math.sin(turn) * 0.16 + order.get() * 0.2,
      transform: [
        { translateX: puff.x * (1 - order.get() * 0.25) + Math.cos(turn) * 12 },
        { translateY: Math.sin(turn) * 5 },
        // Squashed, so the smoke looks like it lies on the ground.
        { scaleY: 0.5 * puff.size },
        { scaleX: 1.15 * puff.size },
        { rotate: `${Math.sin(turn) * 24 + puff.offset * 360}deg` },
      ],
    };
  });
  return <Animated.Image source={puff.source} style={[puffStyle, style]} />;
}

function ColumnPuff({ puff, clock, strength }: { puff: (typeof column)[number]; clock: SharedValue<number>; strength: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    // Three trips upward for each turn of the clock.
    const climb = (clock.get() * 3 + puff.offset) % 1;
    return {
      opacity: strength.get() * Math.sin(climb * Math.PI) * 0.85,
      transform: [
        { translateX: puff.x * (1 - climb * 0.45) + Math.sin(climb * 5 + puff.offset * 6) * puff.sway },
        { translateY: -climb * 290 },
        { scale: puff.size * (0.6 + climb * 0.75) },
        { rotate: `${puff.offset * 360 + climb * 110}deg` },
      ],
    };
  });
  return <Animated.Image source={puff.source} style={[puffStyle, style]} />;
}

function BlastPuff({ puff, burst }: { puff: (typeof blast)[number]; burst: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    opacity: burst.get() === 0 ? 0 : (1 - burst.get()) * 0.9,
    transform: [
      { translateX: Math.cos(puff.angle) * puff.reach * burst.get() },
      { translateY: -70 + Math.sin(puff.angle) * puff.reach * burst.get() },
      { scale: puff.size * (0.6 + burst.get() * 1.3) },
      { rotate: `${puff.angle * 60 + burst.get() * 70}deg` },
    ],
  }));
  return <Animated.Image source={puff.source} style={[puffStyle, style]} />;
}

function GroundGlow({ width }: { width: number }) {
  return (
    <Svg width={width} height={150} viewBox="0 0 100 40" preserveAspectRatio="none">
      <Defs>
        <RadialGradient id="ground" cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor={palette.shadow} stopOpacity={0.7} />
          <Stop offset="0.45" stopColor={palette.accent} stopOpacity={0.3} />
          <Stop offset="1" stopColor={palette.accent} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={50} cy={20} rx={50} ry={20} fill="url(#ground)" />
    </Svg>
  );
}

/** Full-screen scene for a cleared dungeon. The hunter gives the order, and its shadow rises out of the smoke. */
export function ArisePage({ arise, onClosed }: { arise: Arise; onClosed: () => void }) {
  const { clear, onArise } = arise;
  const color = rankColor(clear.grade);
  const { width } = useWindowDimensions();

  const [ordered, setOrdered] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const closing = useRef(false);

  const page = useSharedValue(0);
  const clock = useSharedValue(0);
  const order = useSharedValue(0);
  const strength = useSharedValue(0);
  const rise = useSharedValue(0);
  const eyes = useSharedValue(0);
  const burst = useSharedValue(0);
  const flash = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    giveFeedback('heartbeat');
    page.set(withTiming(1, { duration: 350 }));
    clock.set(withRepeat(withTiming(1, { duration: 6000, easing: Easing.linear }), -1));
  }, [clock, page]);

  useEffect(() => {
    if (!ordered) return;
    giveFeedback('arise');
    order.set(withTiming(1, { duration: RISE_MS, easing: Easing.out(Easing.cubic) }));
    strength.set(
      withSequence(withTiming(1, { duration: RISE_MS }), withDelay(EYES_MS - RISE_MS, withTiming(0.22, { duration: 700 }))),
    );
    rise.set(withDelay(RISE_MS, withTiming(1, { duration: RISING_MS, easing: Easing.inOut(Easing.cubic) })));
    shake.set(
      withDelay(RISE_MS, withRepeat(withSequence(withTiming(1, { duration: 40 }), withTiming(-1, { duration: 40 })), RISING_MS / 80, true)),
    );
    eyes.set(withDelay(EYES_MS, withSpring(1, { damping: 7, stiffness: 190 })));
    burst.set(withDelay(EYES_MS, withTiming(1, { duration: 1300, easing: Easing.out(Easing.cubic) })));
    flash.set(withDelay(EYES_MS - 40, withSequence(withTiming(0.7, { duration: 40 }), withTiming(0, { duration: 500 }))));
    const reveal = setTimeout(() => setRevealed(true), REVEAL_MS);
    return () => clearTimeout(reveal);
  }, [burst, eyes, flash, order, ordered, rise, shake, strength]);

  function giveOrder() {
    if (ordered) return;
    // Saved now, so closing the app halfway doesn't play it again.
    onArise();
    setOrdered(true);
  }

  function close() {
    if (!revealed || closing.current) return;
    closing.current = true;
    page.set(withTiming(0, { duration: 180 }));
    setTimeout(onClosed, 180);
  }

  const pageStyle = useAnimatedStyle(() => ({ opacity: page.get() }));
  const stageStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() * rise.get() * (1 - rise.get()) * 14 }] }));
  const groundStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + Math.sin(clock.get() * Math.PI * 4) * 0.15 + order.get() * 0.3,
    transform: [{ scale: 0.85 + order.get() * 0.2 }],
  }));
  const figureStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, rise.get() * 4),
    // Ends slightly below the ground, which hides the lower edge of the drawing.
    transform: [{ translateY: 14 + (1 - rise.get()) * FIGURE }, { scale: 1 + burst.get() * (1 - burst.get()) * 0.25 }],
  }));
  const eyesStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, eyes.get()),
    transform: [{ scaleY: Math.max(0, eyes.get()) }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: burst.get() === 0 ? 0 : 1 - burst.get(),
    transform: [{ scaleX: 0.3 + burst.get() * 2.2 }, { scaleY: (0.3 + burst.get() * 2.2) * 0.3 }],
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() }));

  const smoke = (front: boolean) => (
    <>
      {column.map((puff, index) =>
        puff.front === front ? <ColumnPuff key={`column-${index}`} puff={puff} clock={clock} strength={strength} /> : null,
      )}
      {pool.map((puff, index) =>
        puff.front === front ? <PoolPuff key={`pool-${index}`} puff={puff} clock={clock} order={order} /> : null,
      )}
    </>
  );

  return (
    <Modal transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <Animated.View style={[{ flex: 1, backgroundColor: palette.canvas, overflow: 'hidden' }, pageStyle]}>
        <Particles />
        <View className="flex-1 items-center justify-center">
          <View className="w-full items-center justify-end px-7" style={{ height: 150 }}>
            {ordered ? (
              <View className="flex-row" accessible accessibilityRole="header" accessibilityLabel="Arise">
                {[...'ARISE'].map((letter, index) => (
                  <Animated.Text
                    key={index}
                    entering={ZoomIn.delay(index * 60).springify().damping(11).stiffness(200)}
                    allowFontScaling={false}
                    className="font-display"
                    style={{ color: '#FFFFFF', fontSize: 84, lineHeight: 100, paddingHorizontal: 5, textShadowColor: palette.accent, textShadowRadius: 28 }}>
                    {letter}
                  </Animated.Text>
                ))}
              </View>
            ) : (
              <Animated.View exiting={FadeOut.duration(150)} className="items-center">
                <View className="mb-3 border px-4 py-1.5" style={{ borderColor: color }}>
                  <Text className="font-display text-sm uppercase tracking-[4px]" style={{ color }}>
                    Dungeon cleared
                  </Text>
                </View>
                <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit className="text-center font-display text-4xl uppercase text-ink">
                  {clear.name}
                </Text>
                <Text className="mt-1 font-label text-lg text-muted">
                  {clear.completedDays} of {DUNGEON_DAYS} days · <Text style={{ color }}>{clear.grade} grade</Text>
                </Text>
              </Animated.View>
            )}
          </View>

          <Animated.View
            accessible
            accessibilityLabel={revealed ? `${clear.shadow} shadow` : 'Dark smoke on the ground'}
            style={[{ width, height: STAGE, alignItems: 'center' }, stageStyle]}>
            <Animated.View style={[{ position: 'absolute', bottom: GROUND - 75 }, groundStyle]}>
              <GroundGlow width={width} />
            </Animated.View>
            <Animated.View
              style={[
                { position: 'absolute', bottom: GROUND - 90, width: 180, height: 180, borderRadius: 90, borderWidth: 4, borderColor: palette.shadow },
                ringStyle,
              ]}
            />
            {smoke(false)}
            {/* Cut off at the ground, so the shadow comes out of it. */}
            <View style={{ position: 'absolute', bottom: GROUND - 6, width: FIGURE * 1.2, height: STAGE - GROUND, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' }}>
              <Animated.View style={[{ width: FIGURE, height: FIGURE, transformOrigin: 'bottom' }, figureStyle]}>
                <ShadowFigure size={FIGURE} color={color} eyes={false} />
                <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '50% 42%' }, eyesStyle]}>
                  <ShadowEyes size={FIGURE} color={color} />
                </Animated.View>
              </Animated.View>
            </View>
            {smoke(true)}
            {blast.map((puff, index) => (
              <BlastPuff key={index} puff={puff} burst={burst} />
            ))}
          </Animated.View>

          <View className="items-center px-7" style={{ minHeight: 130 }}>
            {revealed ? (
              <Animated.View entering={FadeInDown.springify().damping(14)} className="items-center">
                <Text className="font-display text-4xl uppercase" style={{ color, textShadowColor: color, textShadowRadius: 14 }}>
                  {clear.shadow} shadow
                </Text>
                <Text className="text-center font-label text-lg text-ink">{clear.name} has joined your army</Text>
                <Text className="mt-2 font-display text-2xl text-system">+{clear.exp} EXP</Text>
              </Animated.View>
            ) : ordered ? null : (
              <Animated.View entering={FadeIn.delay(500)} exiting={FadeOut.duration(150)}>
                <Text className="text-center font-label text-lg text-muted">Something stirs in the dark. Give the order.</Text>
              </Animated.View>
            )}
          </View>
        </View>

        <View className="px-7 pb-14" style={{ minHeight: 112 }}>
          {revealed ? (
            <Animated.View entering={FadeInDown.delay(200).springify().damping(13)}>
              <PrimaryButton label="Continue" onPress={close} />
            </Animated.View>
          ) : ordered ? null : (
            <Animated.View entering={FadeInDown.delay(700).springify().damping(13)}>
              <PrimaryButton label="Arise" onPress={giveOrder} />
            </Animated.View>
          )}
        </View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.shadow }, flashStyle]} />
      </Animated.View>
    </Modal>
  );
}
