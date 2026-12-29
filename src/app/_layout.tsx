import '@/global.css';

import { Rajdhani_600SemiBold } from '@expo-google-fonts/rajdhani/600SemiBold';
import { Rajdhani_700Bold } from '@expo-google-fonts/rajdhani/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { SideQuestHost } from '@/components/side-quest-host';
import { SystemWindowHost } from '@/components/system-window';
import { palette } from '@/constants/palette';
import { migrateDatabase } from '@/db/database';
import { prepareSounds } from '@/lib/feedback';

void SplashScreen.preventAutoHideAsync();

const appTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: palette.canvas,
    card: palette.surface,
    border: palette.line,
    primary: palette.accent,
    text: palette.ink,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Rajdhani_600SemiBold, Rajdhani_700Bold });
  const ready = fontsLoaded || Boolean(fontError);

  useEffect(() => prepareSounds(), []);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <SQLiteProvider databaseName="solo-level.db" onInit={migrateDatabase}>
      <ThemeProvider value={appTheme}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.canvas } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="create" options={{ presentation: 'modal' }} />
          <Stack.Screen name="challenge/[id]" />
        </Stack>
        <SideQuestHost />
        <SystemWindowHost />
      </ThemeProvider>
    </SQLiteProvider>
  );
}
