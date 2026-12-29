import { Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { useBackup } from '@/hooks/use-backup';

export default function BackupScreen() {
  const { busy, save, restore } = useBackup();

  return (
    <Screen back eyebrow="Settings" title="Backup">
      <SystemPanel className="mb-4" label="Save" glow>
        <Text className="mb-4 font-label text-lg leading-6 text-muted">
          Your progress is only on this phone. Save it to a file, in Documents for example, and keep a copy elsewhere.
        </Text>
        <PrimaryButton
          label="Save a backup"
          loading={busy === 'save'}
          disabled={busy === 'restore'}
          onPress={() => void save()}
        />
      </SystemPanel>

      <SystemPanel tone="quiet" label="Restore">
        <Text className="mb-4 font-label text-lg leading-6 text-muted">
          Load a backup file from any phone. It replaces the progress on this one.
        </Text>
        <View>
          <PrimaryButton
            label="Restore a backup"
            variant="secondary"
            loading={busy === 'restore'}
            disabled={busy === 'save'}
            onPress={() => void restore()}
          />
        </View>
      </SystemPanel>
    </Screen>
  );
}
