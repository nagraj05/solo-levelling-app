import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Keyboard, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AvatarPicker } from '@/components/avatar-picker';
import { AlertsScene, AwakenedScene, CallScene, HeartbeatScene } from '@/components/awakening-scenes';
import { NameField } from '@/components/name-field';
import { Particles } from '@/components/particles';
import { PrimaryButton } from '@/components/primary-button';
import { SystemPanel } from '@/components/system-panel';
import { WindowIn } from '@/components/window-in';
import { useBackup } from '@/hooks/use-backup';
import { avatars } from '@/lib/avatars';
import { giveFeedback } from '@/lib/feedback';
import { useHunterStore } from '@/store/hunter-store';
import { useReminderStore } from '@/store/reminder-store';
import { isValidName, NAME_MIN } from '@/types/hunter';

type Scene = 'heartbeat' | 'call' | 'name' | 'alerts' | 'avatar' | 'awakened';

const previous: Partial<Record<Scene, Scene>> = { name: 'call', alerts: 'name', avatar: 'name', awakened: 'avatar' };

/** First launch only: the System finds its hunter. Saving the profile unlocks the rest of the app. */
export default function AwakeningScreen() {
  const db = useSQLiteContext();
  const save = useHunterStore((state) => state.save);
  const [scene, setScene] = useState<Scene>('heartbeat');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(avatars[0].id);
  const [saving, setSaving] = useState(false);
  const backup = useBackup();
  const [asking, setAsking] = useState(false);
  const { allowed, refresh, ask, markAsked } = useReminderStore();

  // Older Android versions allow notifications from the start, so there is nothing to ask.
  useEffect(() => {
    refresh().catch((error) => console.warn('Could not check notifications', error));
  }, [refresh]);

  const showCall = useCallback(() => setScene('call'), []);

  useEffect(() => {
    const back = previous[scene];
    if (!back) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setScene(back);
      return true;
    });
    return () => subscription.remove();
  }, [scene]);

  function confirmName() {
    if (!isValidName(name)) return;
    Keyboard.dismiss();
    giveFeedback('confirm');
    setScene(allowed ? 'avatar' : 'alerts');
  }

  async function allowAlerts() {
    setAsking(true);
    try {
      await ask();
    } catch (error) {
      console.warn('Could not ask to send reminders', error);
    }
    setAsking(false);
    setScene('avatar');
  }

  function skipAlerts() {
    markAsked();
    setScene('avatar');
  }

  async function begin() {
    setSaving(true);
    try {
      await save(db, { name, avatar });
    } catch (error) {
      setSaving(false);
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    }
  }

  return (
    <View className="flex-1 bg-canvas">
      {scene === 'heartbeat' ? null : <Particles />}
      <SafeAreaView style={{ flex: 1 }}>
        {scene === 'heartbeat' ? <HeartbeatScene onDone={showCall} /> : null}

        {scene === 'call' ? (
          <CallScene
            onAccept={() => setScene('name')}
            onRestore={() => void backup.restore()}
            restoring={backup.busy === 'restore'}
          />
        ) : null}

        {scene === 'name' ? (
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 28 }}>
            <WindowIn>
              <SystemPanel label="Registration" glow>
                <View className="px-2 py-4">
                  <Text accessibilityRole="header" className="mb-5 text-center font-display text-2xl text-ink">
                    State your name, hunter.
                  </Text>
                  <NameField value={name} onChange={setName} onSubmit={confirmName} autoFocus />
                  <Text className="mb-5 mt-2 text-center font-label text-sm text-muted">
                    At least {NAME_MIN} letters. You can change it later.
                  </Text>
                  <PrimaryButton label="Confirm" disabled={!isValidName(name)} onPress={confirmName} />
                </View>
              </SystemPanel>
            </WindowIn>
          </KeyboardAvoidingView>
        ) : null}

        {scene === 'alerts' ? (
          <AlertsScene asking={asking} onAllow={() => void allowAlerts()} onSkip={skipAlerts} />
        ) : null}

        {scene === 'avatar' ? (
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}
            showsVerticalScrollIndicator={false}>
            <Text className="text-center font-label text-sm uppercase tracking-[4px] text-system">Registration</Text>
            <Text accessibilityRole="header" className="mb-6 text-center font-display text-3xl uppercase text-ink">
              Choose your hunter
            </Text>
            <AvatarPicker value={avatar} onChange={setAvatar} />
            <View className="mt-7">
              <PrimaryButton label="Awaken" onPress={() => setScene('awakened')} />
            </View>
          </ScrollView>
        ) : null}

        {scene === 'awakened' ? (
          <AwakenedScene name={name.trim()} avatar={avatar} saving={saving} onEnter={() => void begin()} />
        ) : null}
      </SafeAreaView>
    </View>
  );
}
