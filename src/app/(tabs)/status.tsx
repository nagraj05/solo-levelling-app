import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { ChevronRight } from 'lucide-react-native';
import { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AvatarPortrait } from '@/components/avatar-portrait';
import { ExpBar } from '@/components/exp-bar';
import { RankBadge } from '@/components/rank-badge';
import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { WeekGrid } from '@/components/week-grid';
import { palette } from '@/constants/palette';
import { useNow } from '@/hooks/use-now';
import { addDays, formatShortDate, fromDateKey, toDateKey } from '@/lib/date';
import { clearGradeFor, getDungeon, getHunter, getStreaks, rankColor, ranks } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';
import { useHunterStore } from '@/store/hunter-store';
import { usePenaltyStore } from '@/store/penalty-store';
import { sideQuestExp, useSideQuestStore } from '@/store/side-quest-store';

const WEEKS = 5;

export default function StatusScreen() {
  const db = useSQLiteContext();
  const challenges = useChallengeStore((state) => state.challenges);
  const profile = useHunterStore((state) => state.profile);
  const completedDates = useChallengeStore((state) => state.completedDates);
  const sideQuests = useSideQuestStore((state) => state.completed);
  const saved = usePenaltyStore((state) => state.saved);
  const loadChallenges = useChallengeStore((state) => state.loadChallenges);
  const today = toDateKey(useNow());

  useFocusEffect(
    useCallback(() => {
      if (today) void loadChallenges(db);
    }, [db, loadChallenges, today]),
  );

  const hunter = getHunter(challenges, today, sideQuestExp(sideQuests));
  const savedDates = new Set(saved.map((day) => day.missedDate));
  const streak = getStreaks(completedDates, today, savedDates);
  const cleared = challenges.filter(
    (challenge) => getDungeon(challenge, today).phase === 'ended' && clearGradeFor(challenge.completedDays),
  ).length;
  const nextRank = ranks.find((item) => item.fromLevel > hunter.level);

  return (
    <Screen eyebrow="Hunter" title="Status">
      <SystemPanel className="mb-4" glow>
        <View className="mb-5 items-center">
          {profile ? (
            <>
              <AvatarPortrait id={profile.avatar} size={148} />
              <View className="-mt-9 rounded-full bg-surface">
                <RankBadge letter={hunter.rank} color={rankColor(hunter.rank)} size={72} />
              </View>
              <Text className="mt-1 font-label text-xl uppercase tracking-[3px] text-system">{profile.name}</Text>
            </>
          ) : null}
          <Text className="font-display text-5xl text-ink">LEVEL {hunter.level}</Text>
          <Text className="font-label text-base text-muted">
            {nextRank ? `${nextRank.rank}-rank unlocks at level ${nextRank.fromLevel}` : 'Highest rank reached'}
          </Text>
        </View>
        <ExpBar current={hunter.levelExp} total={hunter.nextLevelExp} />
      </SystemPanel>

      <SystemPanel className="mb-4" label="Records">
        <Record label="Total EXP" value={hunter.totalExp.toLocaleString()} />
        <Record label="Quests completed" value={`${completedDates.length}`} />
        <Record label="Current streak" value={`${streak.current} ${streak.current === 1 ? 'day' : 'days'}`} />
        <Record label="Best streak" value={`${streak.best} ${streak.best === 1 ? 'day' : 'days'}`} />
        <Record label="Penalties cleared" value={`${savedDates.size}`} />
        <Record label="Dungeons cleared" value={`${cleared}`} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Side quests cleared, ${sideQuests.length}`}
          accessibilityHint="Opens the list"
          onPress={() => router.push('/side-quests')}
          className="flex-row items-center py-2.5 active:opacity-60">
          <Text className="flex-1 font-label text-lg text-muted">Side quests cleared</Text>
          <Text className="font-display text-2xl text-system">{sideQuests.length}</Text>
          <ChevronRight size={20} color={palette.system} />
        </Pressable>
      </SystemPanel>

      <ActivityPanel dates={completedDates} today={today} />
    </Screen>
  );
}

function Record({ label, value }: { label: string; value: string }) {
  return (
    <View accessible className="flex-row items-center justify-between border-b border-line py-2.5">
      <Text className="font-label text-lg text-muted">{label}</Text>
      <Text className="font-display text-2xl text-system">{value}</Text>
    </View>
  );
}

function ActivityPanel({ dates, today }: { dates: string[]; today: string }) {
  const counts = new Map<string, number>();
  for (const date of dates) counts.set(date, (counts.get(date) ?? 0) + 1);

  // Whole weeks, Monday first, ending with the current week.
  const weekday = (fromDateKey(today).getDay() + 6) % 7;
  const start = addDays(today, -weekday - (WEEKS - 1) * 7);

  return (
    <SystemPanel tone="quiet" label="Last 5 weeks">
      <View className="mb-1 flex-row gap-1.5">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
          <Text key={index} className="flex-1 text-center font-label text-sm text-muted">
            {day}
          </Text>
        ))}
      </View>
      <WeekGrid
        count={WEEKS * 7}
        renderCell={(index) => {
          const date = addDays(start, index);
          const count = counts.get(date) ?? 0;
          const strength = ['12', '66', 'AA', 'FF'][Math.min(3, count)];
          return (
            <View
              accessible={date <= today}
              accessibilityLabel={`${formatShortDate(date)}, ${count} completed`}
              style={{ opacity: date > today ? 0.25 : 1 }}>
              <View
                className="h-9 items-center justify-center border"
                style={{
                  borderColor: date === today ? palette.system : palette.line,
                  backgroundColor: `${palette.system}${strength}`,
                }}>
                <Text
                  maxFontSizeMultiplier={1.2}
                  className="font-label text-sm"
                  style={{ color: count > 1 ? palette.canvas : palette.ink }}>
                  {fromDateKey(date).getDate()}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </SystemPanel>
  );
}
