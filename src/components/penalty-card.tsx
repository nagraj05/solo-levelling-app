import { Pressable, Text, View } from 'react-native';

import { QuestCheckbox, QuestFlash } from '@/components/quest-check';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import type { Penalty } from '@/types/penalty';

/** Today's penalty quest. `penalties` are the quests missed yesterday, longest streak first. */
export function PenaltyCard({ penalties, onToggle }: { penalties: Penalty[]; onToggle: () => void }) {
  const { title, streak, status } = penalties[0];
  const done = status === 'completed';
  const missed = penalties.map((penalty) => penalty.challengeName).join(', ');

  return (
    <SystemPanel className="mb-6" label="Penalty quest" tone="danger" glow={!done}>
      <Text className="mb-3 font-label text-base text-muted">Missed yesterday: {missed}</Text>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${title}. Saves your ${streak}-day streak`}
        onPress={onToggle}
        className="flex-row items-center border bg-raised/60 px-4 py-3 active:opacity-70"
        style={{ borderColor: done ? `${palette.success}66` : `${palette.danger}66` }}>
        <View className="mr-3 flex-1">
          <Text className={`font-display text-xl ${done ? 'text-muted' : 'text-ink'}`}>{title}</Text>
          <Text className={`font-label text-sm ${done ? 'text-success' : 'text-danger'}`}>
            {done ? `${streak}-day streak saved` : `Saves your ${streak}-day streak · Gone at midnight`}
          </Text>
        </View>
        <QuestCheckbox done={done} />
        <QuestFlash done={done} />
      </Pressable>
    </SystemPanel>
  );
}
