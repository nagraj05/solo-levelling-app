import Constants from 'expo-constants';
import { Download, RefreshCw } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Linking, Text } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import { fetchLatestVersion, isNewer, releasePage } from '@/lib/updates';

const current = Constants.expoConfig?.version ?? '0.0.0';

type Status =
  | { kind: 'idle' | 'checking' | 'latest' }
  | { kind: 'available'; version: string }
  | { kind: 'failed'; message: string };

function describe(status: Status) {
  switch (status.kind) {
    case 'checking':
      return 'Checking GitHub…';
    case 'latest':
      return 'You have the latest version.';
    case 'available':
      return `Version ${status.version} is ready. Installing it keeps your progress.`;
    case 'failed':
      return status.message;
    default:
      return 'New versions are published on GitHub.';
  }
}

/** Compares this app with the newest GitHub release and opens its download page. */
export function UpdatePanel() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  async function check() {
    setStatus({ kind: 'checking' });
    try {
      const version = await fetchLatestVersion();
      setStatus(isNewer(version, current) ? { kind: 'available', version } : { kind: 'latest' });
    } catch (error) {
      setStatus({ kind: 'failed', message: error instanceof Error ? error.message : 'Try again.' });
    }
  }

  async function download(version: string) {
    try {
      await Linking.openURL(releasePage(version));
    } catch {
      Alert.alert('Could not open GitHub', 'Install a web browser, then try again.');
    }
  }

  return (
    <SystemPanel className="mt-4" label="Updates" glow={status.kind === 'available'}>
      <Text className="font-display text-xl text-ink">Version {current}</Text>
      <Text
        accessibilityLiveRegion="polite"
        className={`mb-4 font-label text-base ${status.kind === 'failed' ? 'text-danger' : 'text-muted'}`}>
        {describe(status)}
      </Text>
      {status.kind === 'available' ? (
        <PrimaryButton
          label="Download"
          icon={<Download size={20} color="#FFFFFF" />}
          onPress={() => void download(status.version)}
        />
      ) : (
        <PrimaryButton
          variant="secondary"
          label="Check for updates"
          icon={<RefreshCw size={20} color={palette.system} />}
          loading={status.kind === 'checking'}
          onPress={() => void check()}
        />
      )}
    </SystemPanel>
  );
}
