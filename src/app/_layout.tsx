import '@/global.css';

import { Rajdhani_600SemiBold } from '@expo-google-fonts/rajdhani/600SemiBold';
import { Rajdhani_700Bold } from '@expo-google-fonts/rajdhani/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';

import { AriseHost } from '@/components/arise-host';
import { PenaltyHost } from '@/components/penalty-host';
import { ReminderHost } from '@/components/reminder-host';
import { SideQuestHost } from '@/components/side-quest-host';
import { SystemWindowHost } from '@/components/system-window';
import { WelcomeBack } from '@/components/welcome-back';
import { WidgetHost } from '@/components/widget-host';
import { palette } from '@/constants/palette';
import { DATABASE_NAME, migrateDatabase } from '@/db/database';
import { prepareSounds } from '@/lib/feedback';
import { useHunterStore } from '@/store/hunter-store';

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

  if (!ready) return null;

  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={appTheme}>
        <StatusBar style="light" />
        <AppShell />
      </ThemeProvider>
    </SQLiteProvider>
  );
}

/** Shows the awakening until there is a hunter, then the rest of the app. */
function AppShell() {
  const db = useSQLiteContext();
  const profile = useHunterStore((state) => state.profile);
  const loadProfile = useHunterStore((state) => state.load);
  // Starts true so the Quests screen never flashes before the greeting.
  const [greeting, setGreeting] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const endGreeting = useCallback(() => setGreeting(false), []);

  useEffect(() => {
    loadProfile(db)
      .then((found) => setGreeting(Boolean(found)))
      .catch(setLoadError)
      .finally(() => SplashScreen.hide());
  }, [db, loadProfile]);

  // Let the error screen show it. Starting the awakening here could overwrite a real profile.
  if (loadError) throw loadError;
  if (profile === undefined) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.canvas } }}>
        <Stack.Protected guard={profile !== null}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="create" options={{ presentation: 'modal' }} />
          <Stack.Screen name="challenge/[id]" />
          <Stack.Screen name="side-quests" />
          <Stack.Screen name="hunter" />
          <Stack.Screen name="backup" />
          <Stack.Screen name="guide" />
          <Stack.Screen name="widgets" />
          <Stack.Screen name="explore" />
        </Stack.Protected>
        <Stack.Protected guard={profile === null}>
          <Stack.Screen name="awakening" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
      {profile && !greeting ? <AriseHost /> : null}
      {profile && !greeting ? <PenaltyHost /> : null}
      {profile && !greeting ? <SideQuestHost /> : null}
      {profile && !greeting ? <ReminderHost /> : null}
      {profile && !greeting ? <WidgetHost /> : null}
      <SystemWindowHost />
      {profile && greeting ? <WelcomeBack profile={profile} onDone={endGreeting} /> : null}
    </>
  );
}
