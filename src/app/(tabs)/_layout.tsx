import { router, Tabs } from 'expo-router';
import { Ghost, Plus, Settings, Swords, UserRound } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';

/** Stays inside the bar, because Android ignores touches outside a parent's bounds. */
function AddButton() {
  return (
    <View className="flex-1 items-center justify-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open a new dungeon"
        hitSlop={8}
        onPress={() => router.push('/create')}
        className="h-14 w-14 items-center justify-center border border-shadow bg-accent active:opacity-80"
        style={{ boxShadow: `0px 0px 18px ${palette.accent}B0` }}>
        <Plus color="#FFFFFF" size={29} strokeWidth={2.6} />
      </Pressable>
    </View>
  );
}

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
          height: 72 + insets.bottom,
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
      <Tabs.Screen name="new" options={{ title: 'NEW', tabBarButton: () => <AddButton /> }} />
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
