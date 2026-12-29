import { Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { formatLongDate } from '@/lib/date';
import { sideQuestExp, useSideQuestStore } from '@/store/side-quest-store';

export default function SideQuestsScreen() {
  const completed = useSideQuestStore((state) => state.completed);

  return (
    <Screen back eyebrow="Records" title="Side quests">
      {completed.length ? (
        <SystemPanel label={`${completed.length} cleared · ${sideQuestExp(completed)} EXP`} tone="gold">
          {completed.map((quest, index) => (
            <View
              key={quest.id}
              accessible
              className={`flex-row items-center py-3 ${index ? 'border-t border-line' : ''}`}>
              <View className="mr-3 flex-1">
                <Text className="font-display text-lg text-ink">{quest.title}</Text>
                <Text className="font-label text-sm text-muted">{formatLongDate(quest.questDate)}</Text>
              </View>
              <Text className="font-display text-lg text-gold">+{quest.exp} EXP</Text>
            </View>
          ))}
        </SystemPanel>
      ) : (
        <SystemPanel label="Notice">
          <Text className="font-label text-base leading-6 text-muted">
            No side quests cleared yet. Finish every daily quest and the System will offer you one.
          </Text>
        </SystemPanel>
      )}
    </Screen>
  );
}
