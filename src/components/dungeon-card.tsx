import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { BrokenGate } from '@/components/broken-gate';
import { ChallengeIcon } from '@/components/challenge-icon';
import { EnergyBar } from '@/components/exp-bar';
import { QuestCheckbox, QuestFlash } from '@/components/quest-check';
import { palette } from '@/constants/palette';
import { formatShortDate } from '@/lib/date';
import { clearGradeFor, DUNGEON_DAYS, rankColor, type Dungeon } from '@/lib/system';
import type { Challenge } from '@/types/challenge';

function openDungeon(id: string) {
  router.push(`/challenge/${id}`);
}

/** Today's quest: tap the box to complete it, tap the rest to enter the dungeon. */
export function QuestRow({
  challenge,
  dungeon,
  onToggle,
}: {
  challenge: Challenge;
  dungeon: Dungeon;
  onToggle: () => void;
}) {
  const done = challenge.todayCompleted;

  return (
    <View
      className="mb-3 flex-row items-center border bg-raised/60"
      style={{ borderColor: done ? `${palette.success}66` : palette.line }}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens the dungeon"
        onPress={() => openDungeon(challenge.id)}
        className="flex-1 flex-row items-center py-3 pl-3 active:opacity-70">
        <View
          className="h-11 w-11 items-center justify-center border"
          style={{ backgroundColor: `${challenge.color}1F`, borderColor: `${challenge.color}66` }}>
          <ChallengeIcon name={challenge.icon} size={21} color={challenge.color} />
        </View>
        <View className="ml-3 flex-1">
          <Text className={`font-display text-xl ${done ? 'text-muted' : 'text-ink'}`} numberOfLines={1}>
            {challenge.name}
          </Text>
          <Text className="font-label text-sm text-muted">
            {challenge.targetType === 'numeric' ? `${challenge.targetValue} ${challenge.targetUnit} · ` : ''}
            Day {dungeon.day} of {DUNGEON_DAYS}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${challenge.name}, complete today`}
        onPress={onToggle}
        className="self-stretch justify-center px-4 active:opacity-60">
        <QuestCheckbox done={done} />
      </Pressable>
      <QuestFlash done={done} />
    </View>
  );
}

/** A dungeon that is not open today: either still sealed or already closed. */
export function DungeonRow({ challenge, dungeon }: { challenge: Challenge; dungeon: Dungeon }) {
  const grade = dungeon.phase === 'ended' ? clearGradeFor(challenge.completedDays) : null;
  if (dungeon.phase === 'ended' && !grade) return <FailedRow challenge={challenge} />;

  const color = dungeon.phase === 'upcoming' ? palette.system : grade ? rankColor(grade.grade) : palette.muted;
  const status =
    dungeon.phase === 'upcoming'
      ? `Opens ${formatShortDate(challenge.startDate)}`
      : `Cleared · ${grade?.grade} grade`;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => openDungeon(challenge.id)}
      className="mb-3 border border-line bg-surface p-3.5 active:bg-raised">
      <View className="mb-3 flex-row items-center">
        <ChallengeIcon name={challenge.icon} size={20} color={palette.muted} />
        <Text className="ml-3 flex-1 font-display text-lg text-ink" numberOfLines={1}>
          {challenge.name}
        </Text>
        <Text className="font-display text-sm uppercase tracking-[1px]" style={{ color }}>
          {status}
        </Text>
        <ChevronRight size={18} color={palette.muted} />
      </View>
      <EnergyBar progress={challenge.completedDays / DUNGEON_DAYS} color={color} />
      <Text className="mt-2 font-label text-sm text-muted">
        {challenge.completedDays} of {DUNGEON_DAYS} days completed
      </Text>
    </Pressable>
  );
}

function FailedRow({ challenge }: { challenge: Challenge }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => openDungeon(challenge.id)}
      className="mb-3 flex-row items-center border py-2 pl-2 pr-3.5 active:opacity-70"
      style={{ borderColor: '#7A1A28', backgroundColor: '#14060A' }}>
      <BrokenGate size={96} />
      <View className="ml-3 flex-1">
        <View className="flex-row items-center">
          <Text className="flex-1 font-display text-xl text-ink" numberOfLines={1}>
            {challenge.name}
          </Text>
          <ChevronRight size={18} color={palette.danger} />
        </View>
        <Text className="mb-2 font-display text-sm uppercase tracking-[2px] text-danger">Dungeon failed</Text>
        <EnergyBar progress={challenge.completedDays / DUNGEON_DAYS} color={palette.danger} />
        <Text className="mt-1.5 font-label text-sm" style={{ color: '#C79AA2' }}>
          {challenge.completedDays} of {DUNGEON_DAYS} days completed
        </Text>
      </View>
    </Pressable>
  );
}
