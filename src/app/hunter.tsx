import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { AvatarPicker } from '@/components/avatar-picker';
import { NameField } from '@/components/name-field';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { avatars } from '@/lib/avatars';
import { giveFeedback } from '@/lib/feedback';
import { useHunterStore } from '@/store/hunter-store';
import { isValidName } from '@/types/hunter';

export default function EditHunterScreen() {
  const db = useSQLiteContext();
  const profile = useHunterStore((state) => state.profile);
  const save = useHunterStore((state) => state.save);
  const [name, setName] = useState(profile?.name ?? '');
  const [avatar, setAvatar] = useState(profile?.avatar ?? avatars[0].id);
  const [saving, setSaving] = useState(false);

  async function onSave() {
    setSaving(true);
    try {
      await save(db, { name, avatar });
      giveFeedback('confirm');
      router.back();
    } catch (error) {
      setSaving(false);
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    }
  }

  return (
    <Screen back eyebrow="Settings" title="Your hunter">
      <SystemPanel className="mb-6" label="Name" glow>
        <NameField value={name} onChange={setName} />
      </SystemPanel>
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <View className="mt-7">
        <PrimaryButton label="Save" disabled={!isValidName(name)} loading={saving} onPress={() => void onSave()} />
      </View>
    </Screen>
  );
}
