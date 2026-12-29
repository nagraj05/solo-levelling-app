import type { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { SystemPanel } from '@/components/system-panel';
import { WindowIn } from '@/components/window-in';

/** System window with Cancel and Set. Nothing changes until Set is pressed. */
export function PickerWindow({
  label,
  onCancel,
  onSet,
  children,
}: PropsWithChildren<{ label: string; onCancel: () => void; onSet: () => void }>) {
  return (
    <Modal transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <View className="flex-1 justify-center px-5" style={{ backgroundColor: 'rgba(4, 8, 14, 0.86)' }}>
        <Pressable accessible={false} onPress={onCancel} style={StyleSheet.absoluteFill} />
        <View className="w-full max-w-md self-center">
          <WindowIn>
            <SystemPanel label={label} glow>
              {children}
              <View className="mt-5 flex-row gap-3">
                <View className="flex-1">
                  <PrimaryButton label="Cancel" variant="secondary" onPress={onCancel} />
                </View>
                <View className="flex-1">
                  <PrimaryButton label="Set" onPress={onSet} />
                </View>
              </View>
            </SystemPanel>
          </WindowIn>
        </View>
      </View>
    </Modal>
  );
}
