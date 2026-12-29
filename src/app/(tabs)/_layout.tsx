import { Tabs } from 'expo-router';
import { Ghost, Settings, Swords, UserRound } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.system,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: {
          position: 'absolute',
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 6,
          backgroundColor: '#070D16',
          borderTopWidth: 1,
          borderTopColor: `${palette.system}55`,
        },
        tabBarLabelStyle: { fontFamily: 'Rajdhani_700Bold', fontSize: 13, letterSpacing: 0.8 },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'QUESTS', tabBarIcon: ({ color }) => <Swords color={color} size={22} /> }}
      />
      <Tabs.Screen
        name="status"
        options={{ title: 'STATUS', tabBarIcon: ({ color }) => <UserRound color={color} size={22} /> }}
      />
      <Tabs.Screen
        name="army"
        options={{ title: 'ARMY', tabBarIcon: ({ color }) => <Ghost color={color} size={22} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'SETTINGS', tabBarIcon: ({ color }) => <Settings color={color} size={22} /> }}
      />
    </Tabs>
  );
}
