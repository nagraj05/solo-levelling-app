import { router } from 'expo-router';
import { BookOpen, ChevronRight, Ghost, LayoutGrid, Save, type LucideIcon } from 'lucide-react-native';
import { Alert, Linking, Platform, Pressable, Switch, Text, View } from 'react-native';

import { AvatarPortrait } from '@/components/avatar-portrait';
import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { UpdatePanel } from '@/components/update-panel';
import { palette } from '@/constants/palette';
import { giveFeedback } from '@/lib/feedback';
import { useHunterStore } from '@/store/hunter-store';
import { useReminderStore } from '@/store/reminder-store';
import { useSettingsStore } from '@/store/settings-store';
import { useSystemStore } from '@/store/system-store';

export default function SettingsScreen() {
  const { sound, vibration, reminders, setSound, setVibration, setReminders } = useSettingsStore();
  const allowed = useReminderStore((state) => state.allowed);
  const ask = useReminderStore((state) => state.ask);
  const profile = useHunterStore((state) => state.profile);

  async function onRemindersChange(enabled: boolean) {
    setReminders(enabled);
    if (!enabled) return;
    try {
      if (await ask()) return;
    } catch (error) {
      console.warn('Could not ask to send reminders', error);
    }
    Alert.alert('Notifications are blocked', 'Allow notifications for Solo Leveling in your phone settings.', [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open settings', onPress: () => void Linking.openSettings() },
    ]);
  }

  return (
    <Screen eyebrow="System" title="Settings">
      {profile ? (
        <SystemPanel className="mb-4" label="Your hunter">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${profile.name}. Change name or avatar`}
            onPress={() => router.push('/hunter')}
            className="flex-row items-center active:opacity-60">
            <AvatarPortrait id={profile.avatar} size={56} />
            <View className="ml-3.5 flex-1">
              <Text className="font-display text-xl text-ink">{profile.name}</Text>
              <Text className="font-label text-base text-muted">Change name or avatar</Text>
            </View>
            <ChevronRight size={20} color={palette.system} />
          </Pressable>
        </SystemPanel>
      ) : null}

      <SystemPanel className="mb-4" label="Alerts" glow>
        <SettingSwitch
          label="Reminders"
          hint={
            reminders && allowed === false
              ? 'Blocked by your phone. Turn on to allow.'
              : 'Once a day for each unfinished quest.'
          }
          value={reminders && allowed !== false}
          onChange={(enabled) => void onRemindersChange(enabled)}
        />
        <View className="my-3 h-px bg-line" />
        <SettingSwitch
          label="Sound"
          hint="Quiet when your phone is on silent."
          value={sound}
          onChange={(enabled) => {
            setSound(enabled);
            if (enabled) giveFeedback('quest');
          }}
        />
        <View className="my-3 h-px bg-line" />
        <SettingSwitch
          label="Vibration"
          value={vibration}
          onChange={(enabled) => {
            setVibration(enabled);
            if (enabled) giveFeedback('quest');
          }}
        />
      </SystemPanel>

      <SystemPanel label="More">
        {Platform.OS === 'android' ? (
          <>
            <SettingLink icon={LayoutGrid} label="Home screen widgets" onPress={() => router.push('/widgets')} />
            <View className="my-1.5 h-px bg-line" />
          </>
        ) : null}
        <SettingLink icon={Save} label="Backup and restore" onPress={() => router.push('/backup')} />
        <View className="my-1.5 h-px bg-line" />
        <SettingLink icon={BookOpen} label="Rules and ranks" onPress={() => router.push('/guide')} />
      </SystemPanel>

      <UpdatePanel />

      {/* Only while developing: the real scene needs a finished 21-day dungeon. Saves nothing. */}
      {__DEV__ ? (
        <SystemPanel className="mt-4" label="Development" tone="shadow">
          <SettingLink icon={Ghost} label="Preview Arise scene" onPress={previewArise} />
        </SystemPanel>
      ) : null}
    </Screen>
  );
}

function previewArise() {
  useSystemStore.getState().announce({
    title: 'Dungeon cleared',
    body: 'Morning run',
    feedback: 'arise',
    arise: {
      clear: { id: 'preview', name: 'Morning run', completedDays: 21, endDate: '', grade: 'S', exp: 300, shadow: 'Elite' },
      onArise: () => {},
    },
  });
}

function SettingSwitch({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (enabled: boolean) => void;
}) {
  return (
    <View className="flex-row items-center">
      <View className="mr-4 flex-1">
        <Text className="font-display text-xl text-ink">{label}</Text>
        {hint ? <Text className="font-label text-base text-muted">{hint}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: palette.line, true: `${palette.system}80` }}
        thumbColor={value ? palette.system : palette.muted}
      />
    </View>
  );
}

function SettingLink({ icon: Icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-12 flex-row items-center active:opacity-60">
      <Icon size={22} color={palette.system} />
      <Text className="ml-3.5 flex-1 font-display text-xl text-ink">{label}</Text>
      <ChevronRight size={20} color={palette.system} />
    </Pressable>
  );
}
