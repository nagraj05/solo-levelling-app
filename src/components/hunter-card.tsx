import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { AvatarPortrait } from '@/components/avatar-portrait';
import { EnergyBar } from '@/components/exp-bar';
import { RankBadge } from '@/components/rank-badge';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import { useCountUp } from '@/hooks/use-count-up';
import { getAvatar } from '@/lib/avatars';
import { rankColor, ranks, type Hunter } from '@/lib/system';
import { useHunterStore } from '@/store/hunter-store';

const AURA = 156;
const CREST = 104;

/** Rank crest with a breathing glow and a slowly turning ring. */
function Crest({ hunter }: { hunter: Hunter }) {
  const color = rankColor(hunter.rank);
  const breath = useSharedValue(0);
  const turn = useSharedValue(0);

  useEffect(() => {
    breath.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true));
    turn.set(withRepeat(withTiming(360, { duration: 30_000, easing: Easing.linear }), -1));
    return () => {
      cancelAnimation(breath);
      cancelAnimation(turn);
    };
  }, [breath, turn]);

  const auraStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + breath.get() * 0.55,
    transform: [{ scale: 0.9 + breath.get() * 0.14 }],
  }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const layer = { position: 'absolute', width: AURA, height: AURA } as const;

  return (
    <View className="items-center justify-center" style={{ width: AURA, height: AURA, margin: -12 }}>
      <Animated.View style={[layer, auraStyle]}>
        <Svg width={AURA} height={AURA} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="aura" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={palette.system} stopOpacity={0.7} />
              <Stop offset="0.6" stopColor={palette.accent} stopOpacity={0.32} />
              <Stop offset="1" stopColor={palette.accent} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill="url(#aura)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[layer, ringStyle]}>
        <Svg width={AURA} height={AURA} viewBox="0 0 100 100">
          <Circle
            cx={50}
            cy={50}
            r={41}
            fill="none"
            stroke={palette.system}
            strokeOpacity={0.75}
            strokeWidth={0.9}
            strokeDasharray="34 8 6 8"
          />
        </Svg>
      </Animated.View>
      <RankBadge letter={hunter.rank} color={color} size={CREST} />
    </View>
  );
}

function ExpCounter({ hunter }: { hunter: Hunter }) {
  const shown = useCountUp(hunter.levelExp);

  return (
    <View accessible accessibilityLabel={`${hunter.levelExp} of ${hunter.nextLevelExp} EXP to the next level`}>
      <View className="mb-1.5 flex-row items-end justify-between">
        <Text className="font-display text-base tracking-[2px] text-system">EXP</Text>
        <Text className="font-display text-2xl text-ink">
          {shown}
          <Text className="font-label text-base text-muted"> / {hunter.nextLevelExp}</Text>
        </Text>
      </View>
      <EnergyBar progress={hunter.levelExp / hunter.nextLevelExp} />
    </View>
  );
}

export function HunterCard({ hunter, className }: { hunter: Hunter; className?: string }) {
  const profile = useHunterStore((state) => state.profile);
  const nextRank = ranks.find((item) => item.fromLevel > hunter.level);

  return (
    <SystemPanel className={className} glow>
      {profile ? (
        <View className="mb-4 flex-row items-center border-b border-line pb-3">
          <AvatarPortrait id={profile.avatar} size={56} />
          <View className="ml-3.5 flex-1">
            <Text className="font-display text-2xl uppercase text-ink" numberOfLines={1}>
              {profile.name}
            </Text>
            <Text className="font-label text-sm text-muted">{getAvatar(profile.avatar).name}</Text>
          </View>
        </View>
      ) : null}
      <View className="mb-3 flex-row items-center">
        <Crest hunter={hunter} />
        <View className="ml-5 flex-1">
          <Text className="font-label text-base uppercase tracking-[2px]" style={{ color: rankColor(hunter.rank) }}>
            {hunter.rank}-Rank Hunter
          </Text>
          <Text className="font-label text-lg uppercase tracking-[3px] text-muted">Level</Text>
          <Text
            className="font-display text-ink"
            style={{
              fontSize: 68,
              lineHeight: 72,
              marginTop: -8,
              textShadowColor: palette.system,
              textShadowRadius: 20,
            }}
            maxFontSizeMultiplier={1.2}>
            {hunter.level}
          </Text>
          <Text className="font-label text-sm text-muted">
            {nextRank ? `${nextRank.rank}-rank at level ${nextRank.fromLevel}` : 'Highest rank reached'}
          </Text>
        </View>
      </View>
      {/* A new level starts its count from zero. */}
      <ExpCounter key={hunter.level} hunter={hunter} />
    </SystemPanel>
  );
}
