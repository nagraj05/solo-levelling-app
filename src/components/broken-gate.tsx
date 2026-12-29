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
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { palette } from '@/constants/palette';

const CRACKS = [
  'M100 100 L92 78 L103 62 L90 41 L99 22 L93 6',
  'M100 100 L121 91 L133 99 L152 83 L168 88 L190 70',
  'M100 100 L114 119 L108 137 L127 154 L123 172 L138 190',
  'M100 100 L79 109 L70 126 L49 128 L38 147 L18 152',
  'M100 100 L80 92 L68 74 L48 72 L36 55',
  'M133 99 L142 114 L160 119',
  'M70 126 L74 146 L64 160',
];

/** A collapsed gate: dead, cracked and no longer turning. Only its embers still glow. */
export function BrokenGate({ size = 160 }: { size?: number }) {
  const ember = useSharedValue(0);

  useEffect(() => {
    ember.set(withRepeat(withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(ember);
  }, [ember]);

  const emberStyle = useAnimatedStyle(() => ({ opacity: 0.4 + ember.get() * 0.6 }));
  const layer = { position: 'absolute', width: size, height: size } as const;
  // Thin lines disappear when the gate is drawn small.
  const weight = size < 110 ? 1.8 : 1;

  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      <Animated.View style={[layer, emberStyle]}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Defs>
            <RadialGradient id="ember" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={palette.danger} stopOpacity={0.6} />
              <Stop offset="0.55" stopColor="#8E1424" stopOpacity={0.4} />
              <Stop offset="1" stopColor="#8E1424" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={100} cy={100} r={99} fill="url(#ember)" />
        </Svg>
      </Animated.View>
      <Svg width={size} height={size} viewBox="0 0 200 200" style={layer}>
        <Circle cx={100} cy={100} r={74} fill="#1C060B" fillOpacity={0.85} />
        {/* Ring pieces, knocked out of line. */}
        <G fill="none" stroke="#C2283B" strokeWidth={5 * weight}>
          <Path d="M104 24 A76 76 0 0 1 162 56" transform="translate(5 -5)" />
          <Path d="M173 79 A76 76 0 0 1 158 149" transform="translate(5 3) rotate(4 100 100)" />
          <Path d="M136 167 A76 76 0 0 1 68 169" transform="translate(-1 8)" />
          <Path d="M46 153 A76 76 0 0 1 26 85" transform="translate(-6 2) rotate(-5 100 100)" />
          <Path d="M34 62 A76 76 0 0 1 84 26" transform="translate(-3 -3)" />
        </G>
        <G fill="none" stroke="#7A1A28" strokeWidth={3 * weight}>
          <Path d="M113 50 A52 52 0 0 1 150 87" />
          <Path d="M146 125 A52 52 0 0 1 104 152" transform="translate(3 3)" />
          <Path d="M76 146 A52 52 0 0 1 49 110" transform="translate(-3 2)" />
          <Path d="M53 78 A52 52 0 0 1 86 50" />
        </G>
        {CRACKS.map((d) => (
          <Path key={d} d={d} fill="none" stroke={palette.canvas} strokeWidth={9 * weight} strokeLinejoin="bevel" />
        ))}
      </Svg>
      <Animated.View style={[layer, emberStyle]}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          {CRACKS.map((d) => (
            <Path key={d} d={d} fill="none" stroke={palette.danger} strokeWidth={2.2 * weight} strokeLinejoin="bevel" />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}
