import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { requestPinWidget, WidgetPreview } from 'react-native-android-widget';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { loadWidgetData } from '@/widgets/update-widgets';
import type { WidgetData } from '@/widgets/widget-data';
import { renderWidget, type WidgetName } from '@/widgets/widgets';

const choices: { name: WidgetName; label: string; hint: string; width: number; height: number }[] = [
  { name: 'HunterStatus', label: 'Hunter status', hint: 'Your level, EXP, streak and quests.', width: 300, height: 140 },
  { name: 'DailyQuests', label: 'Daily quests', hint: 'Tap a quest to open it.', width: 300, height: 190 },
  { name: 'StreakRing', label: 'Streak', hint: 'One piece of the ring for each quest today.', width: 160, height: 160 },
];

export default function WidgetsScreen() {
  const db = useSQLiteContext();
  const [data, setData] = useState<WidgetData | null>(null);

  useEffect(() => {
    loadWidgetData(db)
      .then(setData)
      .catch((error) => console.warn('Could not load widget previews', error));
  }, [db]);

  return (
    <Screen back eyebrow="Settings" title="Widgets">
      {choices.map((choice) => (
        <WidgetChoice key={choice.name} {...choice} data={data} />
      ))}
      <Text className="font-label text-base leading-6 text-muted">
        You can also hold an empty spot on your home screen, then choose Widgets and Solo Leveling. Widgets change as
        soon as you finish a quest. After midnight, the new day can take about half an hour to appear.
      </Text>
    </Screen>
  );
}

function WidgetChoice({
  name,
  label,
  hint,
  width,
  height,
  data,
}: (typeof choices)[number] & { data: WidgetData | null }) {
  const render = useCallback((size: { width: number; height: number }) => renderWidget(name, size, data), [data, name]);

  async function add() {
    try {
      if (await requestPinWidget({ widgetName: name })) return;
    } catch (error) {
      console.warn('Could not add the widget', error);
    }
    Alert.alert('Add it from your home screen', 'Hold an empty spot, choose Widgets, then Solo Leveling.');
  }

  return (
    <SystemPanel className="mb-4" label={label}>
      <Text className="mb-3 font-label text-lg text-muted">{hint}</Text>
      <View className="mb-4 items-center">
        {data ? <WidgetPreview renderWidget={render} width={width} height={height} /> : <View style={{ height }} />}
      </View>
      <PrimaryButton label="Add to home screen" variant="secondary" onPress={() => void add()} />
    </SystemPanel>
  );
}
