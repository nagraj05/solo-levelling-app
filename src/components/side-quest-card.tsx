import { Pressable, Text, View } from 'react-native';

import { QuestCheckbox, QuestFlash } from '@/components/quest-check';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import type { SideQuest } from '@/types/side-quest';

/** Today's accepted side quest. */
export function SideQuestCard({ quest, onToggle }: { quest: SideQuest; onToggle: () => void }) {
  const done = quest.status === 'completed';

  return (
    <SystemPanel className="mb-6" label="Side quest" tone="gold">
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${quest.title}, ${quest.exp} EXP`}
        onPress={onToggle}
        className="flex-row items-center border bg-raised/60 px-4 py-3 active:opacity-70"
        style={{ borderColor: done ? `${palette.success}66` : palette.line }}>
        <View className="mr-3 flex-1">
          <Text className={`font-display text-xl ${done ? 'text-muted' : 'text-ink'}`}>{quest.title}</Text>
          <Text className={`font-label text-sm ${done ? 'text-success' : 'text-gold'}`}>
            {done ? `+${quest.exp} EXP earned` : `+${quest.exp} EXP · Gone at midnight`}
          </Text>
        </View>
        <QuestCheckbox done={done} />
        <QuestFlash done={done} />
      </Pressable>
    </SystemPanel>
  );
}
