import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { palette } from '@/constants/palette';

/** A slowly turning dungeon gate. */
export function GateArt({ size = 160, color = palette.system }: { size?: number; color?: string }) {
  const turn = useSharedValue(0);

  useEffect(() => {
    turn.set(withRepeat(withTiming(360, { duration: 24_000, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [turn]);

  const outer = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * -2}deg` }] }));
  const layer = { position: 'absolute', width: size, height: size } as const;
  const gradient = `gate-${color.replace('#', '')}`;

  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200" style={layer}>
        <Defs>
          <RadialGradient id={gradient} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={palette.canvas} stopOpacity={1} />
            <Stop offset="0.42" stopColor={palette.accent} stopOpacity={0.55} />
            <Stop offset="0.68" stopColor={color} stopOpacity={0.5} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={100} cy={100} r={98} fill={`url(#${gradient})`} />
      </Svg>
      <Animated.View style={[layer, outer]}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Circle cx={100} cy={100} r={78} fill="none" stroke={color} strokeWidth={2.5} strokeDasharray="90 14 30 14" />
          <Circle cx={100} cy={100} r={86} fill="none" stroke={color} strokeOpacity={0.45} strokeWidth={5} strokeDasharray="2 13" />
        </Svg>
      </Animated.View>
      <Animated.View style={[layer, inner]}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Circle cx={100} cy={100} r={62} fill="none" stroke={palette.shadow} strokeWidth={5} strokeLinecap="round" strokeDasharray="70 60" />
          <Circle cx={100} cy={100} r={48} fill="none" stroke={color} strokeOpacity={0.8} strokeWidth={3} strokeLinecap="round" strokeDasharray="44 31" />
        </Svg>
      </Animated.View>
    </View>
  );
}
