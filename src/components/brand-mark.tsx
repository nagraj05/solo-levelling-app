import { ArrowUp } from 'lucide-react-native';
import { Text, View } from 'react-native';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View className="flex-row items-center">
      <Text
        className="font-black tracking-tighter text-accent"
        style={{ fontSize: compact ? 26 : 38, lineHeight: compact ? 30 : 42 }}>
        S
      </Text>
      <ArrowUp color="#A78BFA" size={compact ? 22 : 32} strokeWidth={3.5} />
    </View>
  );
}
