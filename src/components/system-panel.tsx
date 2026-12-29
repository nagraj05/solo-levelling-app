import type { PropsWithChildren } from 'react';
import { Text, View } from 'react-native';

import { palette } from '@/constants/palette';

const tones = {
  system: palette.system,
  shadow: palette.accent,
  gold: palette.gold,
  danger: palette.danger,
  quiet: '#35506B',
} as const;

export type PanelTone = keyof typeof tones;

/** Sharp-edged System frame with bright corner brackets. */
export function SystemPanel({
  children,
  label,
  tone = 'system',
  glow = false,
  className = '',
}: PropsWithChildren<{ label?: string; tone?: PanelTone; glow?: boolean; className?: string }>) {
  const color = tones[tone];
  const corner = { position: 'absolute', width: 12, height: 12, borderColor: color } as const;

  return (
    <View
      className={className}
      style={{
        borderWidth: 1,
        borderColor: `${color}55`,
        backgroundColor: palette.surface,
        boxShadow: glow ? `0px 0px 22px ${color}38` : undefined,
      }}>
      {label ? (
        <View
          className="flex-row items-center border-b px-4 py-2"
          style={{ borderColor: `${color}33`, backgroundColor: `${color}12` }}>
          <View className="mr-2.5 h-1.5 w-1.5 rotate-45" style={{ backgroundColor: color }} />
          <Text
            className="font-display text-[13px] uppercase tracking-[3px]"
            style={{ color: tone === 'quiet' ? palette.muted : tone === 'shadow' ? palette.shadow : color }}>
            {label}
          </Text>
        </View>
      ) : null}
      <View className="p-4">{children}</View>
      <View pointerEvents="none" style={[corner, { top: -1, left: -1, borderTopWidth: 2, borderLeftWidth: 2 }]} />
      <View pointerEvents="none" style={[corner, { top: -1, right: -1, borderTopWidth: 2, borderRightWidth: 2 }]} />
      <View pointerEvents="none" style={[corner, { bottom: -1, left: -1, borderBottomWidth: 2, borderLeftWidth: 2 }]} />
      <View pointerEvents="none" style={[corner, { bottom: -1, right: -1, borderBottomWidth: 2, borderRightWidth: 2 }]} />
    </View>
  );
}
