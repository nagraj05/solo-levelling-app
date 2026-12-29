import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { palette } from '@/constants/palette';

export function PrimaryButton({
  label,
  onPress,
  icon,
  loading = false,
  disabled = false,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}) {
  const secondary = variant === 'secondary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      className={`min-h-14 items-center justify-center border px-5 active:opacity-70 ${
        secondary ? 'border-line bg-raised' : 'border-shadow bg-accent'
      } ${disabled ? 'opacity-40' : ''}`}
      style={{ boxShadow: secondary || disabled ? undefined : `0px 0px 18px ${palette.accent}80` }}>
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <View className="flex-row items-center gap-2.5">
          {icon}
          <Text className="font-display text-lg uppercase tracking-[2px] text-white">{label}</Text>
        </View>
      )}
    </Pressable>
  );
}
