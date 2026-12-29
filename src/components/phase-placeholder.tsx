import type { LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { Screen } from '@/components/screen';

export function PhasePlaceholder({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <Screen eyebrow="Coming next" title={title}>
      <View className="mt-10 items-center rounded-3xl border border-dashed border-line bg-surface px-8 py-12">
        <View className="mb-5 h-16 w-16 items-center justify-center rounded-3xl bg-raised">
          <Icon color="#A78BFA" size={29} />
        </View>
        <Text className="text-center text-base leading-6 text-muted">{description}</Text>
      </View>
    </Screen>
  );
}
