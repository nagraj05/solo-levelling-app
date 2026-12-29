import { TextInput } from 'react-native';

import { NAME_MAX } from '@/types/hunter';

export function NameField({
  value,
  onChange,
  onSubmit,
  autoFocus = false,
}: {
  value: string;
  onChange: (name: string) => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
}) {
  return (
    <TextInput
      accessibilityLabel="Hunter name"
      value={value}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      autoFocus={autoFocus}
      autoCorrect={false}
      autoCapitalize="words"
      returnKeyType="done"
      maxLength={NAME_MAX}
      placeholder="Your name"
      placeholderTextColor="#6F879E"
      className="border border-system/60 bg-canvas px-4 py-3.5 text-center font-display text-2xl text-ink"
    />
  );
}
