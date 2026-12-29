import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Clock3 } from 'lucide-react-native';
import { useCallback } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { DungeonRow, QuestRow } from '@/components/dungeon-card';
import { GateArt } from '@/components/gate-art';
import { HunterCard } from '@/components/hunter-card';
import { PenaltyCard } from '@/components/penalty-card';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SideQuestCard } from '@/components/side-quest-card';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import { useNow } from '@/hooks/use-now';
import { useTogglePenalty, useToggleQuest, useToggleSideQuest } from '@/hooks/use-toggle-quest';
import { toDateKey } from '@/lib/date';
import { getDungeon, getHunter } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';
import { usePenaltyStore } from '@/store/penalty-store';
import { sideQuestExp, useSideQuestStore } from '@/store/side-quest-store';

function timeLeft(now: Date) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const minutes = Math.max(1, Math.ceil((midnight.getTime() - now.getTime()) / 60_000));
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
}

export default function QuestsScreen() {
  const db = useSQLiteContext();
  const challenges = useChallengeStore((state) => state.challenges);
  const loading = useChallengeStore((state) => state.loading);
  const loadChallenges = useChallengeStore((state) => state.loadChallenges);
  const toggleQuest = useToggleQuest();
  const toggleSideQuest = useToggleSideQuest();
  const togglePenalty = useTogglePenalty();
  const penalties = usePenaltyStore((state) => state.penalties);
  const penaltiesFor = usePenaltyStore((state) => state.loadedFor);
  const sideQuest = useSideQuestStore((state) => state.quest);
  const clearedSideQuests = useSideQuestStore((state) => state.completed);
  const now = useNow();
  const today = toDateKey(now);

  // Depends on `today` so the quests reset if the app stays open past midnight.
  useFocusEffect(
    useCallback(() => {
      if (today) void loadChallenges(db);
    }, [db, loadChallenges, today]),
  );

  const hunter = getHunter(challenges, today, sideQuestExp(clearedSideQuests));
  const showSideQuest =
    sideQuest?.questDate === today && (sideQuest.status === 'accepted' || sideQuest.status === 'completed');
  const dungeons = challenges.map((challenge) => ({ challenge, dungeon: getDungeon(challenge, today) }));
  const quests = dungeons.filter((item) => item.dungeon.phase === 'active');
  const upcoming = dungeons.filter((item) => item.dungeon.phase === 'upcoming');
  const ended = dungeons.filter((item) => item.dungeon.phase === 'ended');
  const done = quests.filter((item) => item.challenge.todayCompleted).length;
  const allDone = quests.length > 0 && done === quests.length;

  return (
    <Screen eyebrow="Solo Leveling" title="Quests">
      <HunterCard className="mb-5" hunter={hunter} />

      {penaltiesFor === today && penalties.length ? (
        <PenaltyCard penalties={penalties} onToggle={() => void togglePenalty(penalties[0])} />
      ) : null}

      {loading && challenges.length === 0 ? (
        <ActivityIndicator className="mt-16" color={palette.system} />
      ) : quests.length ? (
        <SystemPanel className="mb-6" label="Daily quest" glow>
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="font-display text-lg text-ink">
              {done} / {quests.length} <Text className="text-muted">complete</Text>
            </Text>
            <View className="flex-row items-center">
              <Clock3 size={15} color={palette.gold} />
              <Text className="ml-1.5 font-display text-base text-gold">{timeLeft(now)} left</Text>
            </View>
          </View>
          {quests.map(({ challenge, dungeon }) => (
            <QuestRow
              key={challenge.id}
              challenge={challenge}
              dungeon={dungeon}
              onToggle={() => void toggleQuest(challenge, { flashFirst: true })}
            />
          ))}
          <Text className={`mt-1 text-center font-label text-base ${allDone ? 'text-success' : 'text-danger'}`}>
            {allDone ? 'All quests complete. Rest, hunter.' : 'Warning: a missed day cannot be recovered.'}
          </Text>
        </SystemPanel>
      ) : (
        <SystemPanel className="mb-6" label="Notice" glow>
          <View className="items-center pb-1 pt-2">
            <GateArt size={170} />
            <Text className="mt-4 text-center font-display text-2xl uppercase text-ink">
              {challenges.length ? 'No gate is open today' : 'A gate has appeared'}
            </Text>
            <Text className="mb-5 mt-1 text-center font-label text-base leading-6 text-muted">
              Choose one habit. Survive 21 days. Claim its shadow.
            </Text>
            <View className="w-full">
              <PrimaryButton label="Enter a dungeon" onPress={() => router.push('/create')} />
            </View>
          </View>
        </SystemPanel>
      )}

      {showSideQuest ? <SideQuestCard quest={sideQuest} onToggle={() => void toggleSideQuest(sideQuest)} /> : null}

      {upcoming.length ? (
        <View className="mb-3">
          <SectionTitle>Sealed gates</SectionTitle>
          {upcoming.map((item) => (
            <DungeonRow key={item.challenge.id} {...item} />
          ))}
        </View>
      ) : null}

      {ended.length ? (
        <View>
          <SectionTitle>Closed gates</SectionTitle>
          {ended.map((item) => (
            <DungeonRow key={item.challenge.id} {...item} />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="mb-3 font-display text-xl uppercase tracking-[2px] text-ink">
      {children}
    </Text>
  );
}
