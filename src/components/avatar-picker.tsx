import { useEffect } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AvatarPortrait } from '@/components/avatar-portrait';
import { avatars, getAvatar } from '@/lib/avatars';
import { giveFeedback } from '@/lib/feedback';

/** One bright cut across the portrait. */
function Slash({ angle, delay, color }: { angle: number; delay: number; color: string }) {
  const cut = useSharedValue(0);
  const fade = useSharedValue(0);

  useEffect(() => {
    cut.set(withDelay(delay, withTiming(1, { duration: 150, easing: Easing.out(Easing.cubic) })));
    fade.set(withDelay(delay, withSequence(withTiming(1, { duration: 30 }), withTiming(0, { duration: 330 }))));
  }, [cut, delay, fade]);

  const style = useAnimatedStyle(() => ({
    opacity: fade.get(),
    transform: [{ rotate: `${angle}deg` }, { scaleX: cut.get() }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: '50%',
          left: '-15%',
          width: '130%',
          height: 4,
          backgroundColor: '#FFFFFF',
          boxShadow: `0px 0px 18px 5px ${color}`,
        },
        style,
      ]}
    />
  );
}

/** Mounted again for every choice, so the entrance plays each time. */
function Entrance({ id, size }: { id: string; size: number }) {
  const { color } = getAvatar(id);
  const land = useSharedValue(0);

  useEffect(() => {
    land.set(withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [land]);

  const style = useAnimatedStyle(() => ({
    opacity: 0.2 + land.get() * 0.8,
    transform: [{ scale: 1.16 - land.get() * 0.16 }],
  }));

  return (
    <View style={{ width: size, height: size, boxShadow: `0px 0px 34px ${color}80`, overflow: 'visible' }}>
      <Animated.View style={style}>
        <AvatarPortrait id={id} size={size} />
      </Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, overflow: 'hidden' }}>
        <Slash angle={-38} delay={60} color={color} />
        <Slash angle={32} delay={190} color={color} />
      </View>
    </View>
  );
}

export function AvatarPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { width } = useWindowDimensions();
  const selected = getAvatar(value);
  const thumb = Math.min(96, (width - 40 - 24) / 3);

  return (
    <View className="items-center">
      <Entrance key={value} id={value} size={Math.min(230, width * 0.56)} />
      <Text className="mt-4 font-display text-3xl uppercase text-ink">{selected.name}</Text>
      <Text className="mb-5 font-label text-base text-muted">{selected.line}</Text>
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap justify-center gap-3">
        {avatars.map((avatar) => {
          const active = avatar.id === value;
          return (
            <Pressable
              key={avatar.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={avatar.name}
              onPress={() => {
                if (active) return;
                giveFeedback('slash');
                onChange(avatar.id);
              }}
              style={{
                opacity: active ? 1 : 0.6,
                boxShadow: active ? `0px 0px 14px ${avatar.color}` : undefined,
              }}>
              <AvatarPortrait id={avatar.id} size={thumb} dim={!active} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
