import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ShadowFigure } from '@/components/shadow-figure';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import { useNow } from '@/hooks/use-now';
import { toDateKey } from '@/lib/date';
import { clearGradeFor, clearGrades, DUNGEON_DAYS, getDungeon, rankColor } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';

export default function ArmyScreen() {
  const db = useSQLiteContext();
  const challenges = useChallengeStore((state) => state.challenges);
  const loadChallenges = useChallengeStore((state) => state.loadChallenges);
  const today = toDateKey(useNow());

  useFocusEffect(
    useCallback(() => {
      if (today) void loadChallenges(db);
    }, [db, loadChallenges, today]),
  );

  const shadows = challenges.flatMap((challenge) => {
    const grade = getDungeon(challenge, today).phase === 'ended' ? clearGradeFor(challenge.completedDays) : null;
    return grade ? [{ challenge, grade }] : [];
  });

  return (
    <Screen eyebrow={`${shadows.length} ${shadows.length === 1 ? 'shadow' : 'shadows'}`} title="Shadow army">
      {shadows.length ? (
        <View className="mb-1 flex-row flex-wrap justify-between">
          {shadows.map(({ challenge, grade }) => (
            <Pressable
              key={challenge.id}
              accessibilityRole="button"
              accessibilityLabel={`${challenge.name}, ${grade.shadow} shadow, ${grade.grade} grade`}
              onPress={() => router.push(`/challenge/${challenge.id}`)}
              style={{ width: '48.5%' }}
              className="mb-3 active:opacity-70">
              <SystemPanel tone="shadow">
                <View className="items-center">
                  <ShadowFigure size={104} color={rankColor(grade.grade)} />
                  <Text className="mt-2 font-display text-lg text-ink" numberOfLines={1}>
                    {challenge.name}
                  </Text>
                  <Text className="font-label text-sm" style={{ color: rankColor(grade.grade) }}>
                    {grade.shadow} · {grade.grade} grade
                  </Text>
                </View>
              </SystemPanel>
            </Pressable>
          ))}
        </View>
      ) : (
        <SystemPanel className="mb-4" tone="shadow" glow>
          <View className="items-center py-3">
            <ShadowFigure size={170} />
            <Text
              className="mt-3 text-center font-display text-3xl uppercase text-ink"
              style={{ textShadowColor: palette.accent, textShadowRadius: 18 }}>
              No shadows yet
            </Text>
            <Text className="mt-1 text-center font-label text-base leading-6 text-muted">
              Clear a dungeon and its shadow will join you here.
            </Text>
          </View>
        </SystemPanel>
      )}

      <SystemPanel tone="quiet" label="How shadows are earned">
        {clearGrades.map((item, index) => (
          <View
            key={item.grade}
            className={`flex-row items-center py-2.5 ${index < clearGrades.length - 1 ? 'border-b border-line' : ''}`}>
            <Text className="w-9 font-display text-2xl" style={{ color: rankColor(item.grade) }}>
              {item.grade}
            </Text>
            <Text className="flex-1 font-label text-lg text-ink">{item.shadow}</Text>
            <Text className="font-label text-base text-muted">
              {item.minDays === DUNGEON_DAYS ? `All ${DUNGEON_DAYS} days` : `${item.minDays}+ days`}
            </Text>
          </View>
        ))}
      </SystemPanel>
    </Screen>
  );
}
