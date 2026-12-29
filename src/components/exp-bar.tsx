import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { palette } from '@/constants/palette';

export function EnergyBar({ progress, color = palette.system }: { progress: number; color?: string }) {
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.set(withTiming(Math.min(1, Math.max(0, progress)), { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [fill, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));

  return (
    <View className="h-2.5 border p-px" style={{ borderColor: `${color}55`, backgroundColor: `${color}12` }}>
      <Animated.View
        style={[{ height: '100%', backgroundColor: color, boxShadow: `0px 0px 8px ${color}AA` }, fillStyle]}
      />
    </View>
  );
}

export function ExpBar({ current, total }: { current: number; total: number }) {
  return (
    <View accessible accessibilityLabel={`${current} of ${total} EXP to the next level`}>
      <View className="mb-1.5 flex-row items-end justify-between">
        <Text className="font-display text-sm tracking-[2px] text-system">EXP</Text>
        <Text className="font-label text-sm text-muted">
          {current} / {total}
        </Text>
      </View>
      <EnergyBar progress={current / total} />
    </View>
  );
}
