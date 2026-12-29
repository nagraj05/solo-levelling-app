import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Particles } from '@/components/particles';
import { palette } from '@/constants/palette';

function Backdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="sky" cx="50%" cy="0%" r="75%">
            <Stop offset="0" stopColor={palette.system} stopOpacity={0.17} />
            <Stop offset="1" stopColor={palette.system} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="abyss" cx="50%" cy="100%" r="65%">
            <Stop offset="0" stopColor={palette.accent} stopOpacity={0.2} />
            <Stop offset="1" stopColor={palette.accent} stopOpacity={0} />
          </RadialGradient>
          <Pattern id="grid" width={36} height={36} patternUnits="userSpaceOnUse">
            <Path d="M36 0 H0 V36" fill="none" stroke={palette.system} strokeOpacity={0.05} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#grid)" />
        <Rect width="100%" height="100%" fill="url(#sky)" />
        <Rect width="100%" height="100%" fill="url(#abyss)" />
      </Svg>
    </View>
  );
}

export function Screen({
  children,
  title,
  eyebrow,
  right,
  back = false,
  onBack,
  scrollKey,
}: PropsWithChildren<{
  title?: string;
  eyebrow?: string;
  right?: ReactNode;
  back?: boolean;
  /** Replaces the default back action. */
  onBack?: () => void;
  /** Change this to start again from the top of the page. */
  scrollKey?: string | number;
}>) {
  return (
    <View className="flex-1 bg-canvas">
      <Backdrop />
      <Particles />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <ScrollView key={scrollKey} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View className={`w-full max-w-2xl self-center px-5 pt-4 ${back ? 'pb-16' : 'pb-32'}`}>
              {title || eyebrow || right || back ? (
                <View className="mb-5 flex-row items-center">
                  {back ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Go back"
                      onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/(tabs)')))}
                      className="mr-3.5 h-12 w-12 items-center justify-center border border-line bg-surface active:bg-raised">
                      <ChevronLeft color={palette.system} size={24} />
                    </Pressable>
                  ) : null}
                  <View className="flex-1">
                    {eyebrow ? (
                      <Text className="font-label text-sm uppercase tracking-[3px] text-system">{eyebrow}</Text>
                    ) : null}
                    {title ? (
                      <Text
                        accessibilityRole="header"
                        className="font-display text-4xl uppercase text-ink"
                        style={{ textShadowColor: `${palette.system}99`, textShadowRadius: 14 }}>
                        {title}
                      </Text>
                    ) : null}
                  </View>
                  {right}
                </View>
              ) : null}
              {children}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
