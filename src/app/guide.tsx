import { Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { SAVE_EVERY_DAYS } from '@/lib/penalties';
import { clearGrades, QUEST_EXP, ranks } from '@/lib/system';

const rules = [
  `Each completed quest grants ${QUEST_EXP} EXP. Undoing it takes the EXP back.`,
  'A day ends at midnight. A missed day cannot be completed later.',
  `Miss a day and a penalty quest appears the next day. Clearing it saves your streak, once every ${SAVE_EVERY_DAYS} days per quest.`,
  `Complete at least ${clearGrades[clearGrades.length - 1].minDays} of 21 days to clear a dungeon and earn its shadow.`,
  'Finish every daily quest and the System offers a side quest. It is gone at midnight.',
];

export default function GuideScreen() {
  return (
    <Screen back eyebrow="Settings" title="Rules and ranks">
      <SystemPanel className="mb-4" label="Rules of the System">
        {rules.map((rule, index) => (
          <View key={rule} className="flex-row py-2">
            <Text className="w-8 font-display text-xl text-system">{index + 1}</Text>
            <Text className="flex-1 font-label text-lg leading-6 text-ink">{rule}</Text>
          </View>
        ))}
      </SystemPanel>

      <SystemPanel tone="quiet" label="Hunter ranks">
        <View className="flex-row flex-wrap">
          {ranks.map((item) => (
            <View key={item.rank} className="w-1/3 items-center py-2.5">
              <Text className="font-display text-3xl" style={{ color: item.color }}>
                {item.rank}
              </Text>
              <Text className="font-label text-base text-muted">Level {item.fromLevel}</Text>
            </View>
          ))}
        </View>
      </SystemPanel>
    </Screen>
  );
}
