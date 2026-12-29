import { Switch, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import { giveFeedback } from '@/lib/feedback';
import { clearGrades, QUEST_EXP, ranks } from '@/lib/system';
import { useSettingsStore } from '@/store/settings-store';

const rules = [
  `Each completed quest grants ${QUEST_EXP} EXP. Undoing it takes the EXP back.`,
  'A day ends at midnight. A missed day cannot be completed later.',
  `Complete at least ${clearGrades[clearGrades.length - 1].minDays} of 21 days to clear a dungeon and earn its shadow.`,
  'Finish every daily quest and the System offers a side quest. It is gone at midnight.',
];

export default function SettingsScreen() {
  const { sound, vibration, setSound, setVibration } = useSettingsStore();

  return (
    <Screen eyebrow="System" title="Settings">
      <SystemPanel className="mb-4" label="Sound and vibration" glow>
        <SettingSwitch
          label="Sound"
          hint="Stays quiet when your phone is on silent."
          value={sound}
          onChange={(enabled) => {
            setSound(enabled);
            if (enabled) giveFeedback('quest');
          }}
        />
        <View className="my-3 h-px bg-line" />
        <SettingSwitch
          label="Vibration"
          hint="Buzzes in time with System windows."
          value={vibration}
          onChange={(enabled) => {
            setVibration(enabled);
            if (enabled) giveFeedback('quest');
          }}
        />
      </SystemPanel>

      <SystemPanel className="mb-4" label="Rules of the System">
        {rules.map((rule, index) => (
          <View key={rule} className="flex-row py-2">
            <Text className="w-8 font-display text-xl text-system">{index + 1}</Text>
            <Text className="flex-1 font-label text-lg leading-6 text-ink">{rule}</Text>
          </View>
        ))}
      </SystemPanel>

      <SystemPanel className="mb-4" tone="quiet" label="Hunter ranks">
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

      <SystemPanel tone="quiet" label="Still sealed">
        <Text className="font-label text-lg leading-7 text-muted">
          Reminders, rest mode and backup are not available yet.
        </Text>
      </SystemPanel>
    </Screen>
  );
}

function SettingSwitch({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (enabled: boolean) => void;
}) {
  return (
    <View className="flex-row items-center">
      <View className="mr-4 flex-1">
        <Text className="font-display text-xl text-ink">{label}</Text>
        <Text className="font-label text-base text-muted">{hint}</Text>
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: palette.line, true: `${palette.system}80` }}
        thumbColor={value ? palette.system : palette.muted}
      />
    </View>
  );
}
