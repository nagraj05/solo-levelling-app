import { useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Check, RotateCcw, Skull, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { BrokenGate } from '@/components/broken-gate';
import { ChallengeIcon } from '@/components/challenge-icon';
import { GateArt } from '@/components/gate-art';
import { PrimaryButton } from '@/components/primary-button';
import { RankBadge } from '@/components/rank-badge';
import { Screen } from '@/components/screen';
import { SystemPanel } from '@/components/system-panel';
import { WeekGrid } from '@/components/week-grid';
import { palette } from '@/constants/palette';
import { useNow } from '@/hooks/use-now';
import { useToggleQuest } from '@/hooks/use-toggle-quest';
import { addDays, formatShortDate, toDateKey } from '@/lib/date';
import { clearGradeFor, clearGrades, DUNGEON_DAYS, getDungeon, getStreaks, rankColor } from '@/lib/system';
import { useChallengeStore } from '@/store/challenge-store';
import { usePenaltyStore } from '@/store/penalty-store';

export default function DungeonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const challenge = useChallengeStore((state) => state.selectedChallenge);
  const entries = useChallengeStore((state) => state.entries);
  const loadChallenge = useChallengeStore((state) => state.loadChallenge);
  const saved = usePenaltyStore((state) => state.saved);
  const toggleQuest = useToggleQuest();
  const today = toDateKey(useNow());

  useEffect(() => {
    if (id && today) void loadChallenge(db, id);
  }, [db, id, loadChallenge, today]);

  if (!challenge || challenge.id !== id) {
    return (
      <Screen back title="Dungeon">
        <Text className="mt-20 text-center font-label text-lg text-muted">Opening the gate…</Text>
      </Screen>
    );
  }

  const dungeon = getDungeon(challenge, today);
  const completedDates = new Set(entries.map((entry) => entry.entryDate));
  const savedDates = saved.filter((day) => day.challengeId === challenge.id).map((day) => day.missedDate);
  const streak = getStreaks(completedDates, today, savedDates);
  const ended = dungeon.phase === 'ended';
  const active = dungeon.phase === 'active';

  // Best grade still possible, counting every day that has not been missed.
  const daysLeft = active ? DUNGEON_DAYS - dungeon.day + (challenge.todayCompleted ? 0 : 1) : ended ? 0 : DUNGEON_DAYS;
  const grade = clearGradeFor(challenge.completedDays + daysLeft);
  const failed = ended && !grade;
  const gradeColor = grade ? rankColor(grade.grade) : palette.danger;
  const daysToBoss = DUNGEON_DAYS - dungeon.day;

  const eyebrow = active
    ? `Day ${dungeon.day} of ${DUNGEON_DAYS}`
    : ended
      ? `Closed ${formatShortDate(dungeon.endDate)}`
      : `Opens ${formatShortDate(challenge.startDate)}`;

  return (
    <Screen back eyebrow={eyebrow} title={challenge.name}>
      <View className="mb-5 items-center justify-center">
        {failed ? <BrokenGate size={210} /> : <GateArt size={190} />}
        <View className="absolute">
          <ChallengeIcon name={challenge.icon} color={failed ? '#FFC2C2' : palette.ink} size={40} />
        </View>
      </View>

      <SystemPanel className="mb-4" label="Quest" glow={active}>
        <Text className="font-display text-2xl text-ink">
          {challenge.targetType === 'binary'
            ? challenge.description || challenge.name
            : `${challenge.targetValue} ${challenge.targetUnit}`}
        </Text>
        {challenge.targetType === 'numeric' && challenge.description ? (
          <Text className="mt-1 font-label text-base text-muted">{challenge.description}</Text>
        ) : null}
        {active ? (
          <View className="mt-4">
            <PrimaryButton
              label={challenge.todayCompleted ? 'Undo today' : 'Complete quest'}
              onPress={() => void toggleQuest(challenge)}
              variant={challenge.todayCompleted ? 'secondary' : 'primary'}
              icon={
                challenge.todayCompleted ? (
                  <RotateCcw color="#FFFFFF" size={18} />
                ) : (
                  <Check color="#FFFFFF" size={20} strokeWidth={3} />
                )
              }
            />
          </View>
        ) : null}
      </SystemPanel>

      <SystemPanel className="mb-4" tone={failed ? 'danger' : 'quiet'} label={ended ? 'Result' : 'Best possible result'}>
        <View className="flex-row items-center">
          <RankBadge letter={grade?.grade ?? 'F'} color={gradeColor} size={64} />
          <View className="ml-4 flex-1">
            <Text className="font-display text-xl" style={{ color: gradeColor }}>
              {grade
                ? ended
                  ? `Dungeon cleared · +${grade.exp} EXP`
                  : `${grade.shadow} shadow · +${grade.exp} EXP`
                : ended
                  ? 'Dungeon failed'
                  : 'Can no longer be cleared'}
            </Text>
            <Text className="font-label text-base text-muted">
              {grade
                ? `${challenge.completedDays} of ${DUNGEON_DAYS} days completed`
                : `${challenge.completedDays} completed. A clear needs ${clearGrades[clearGrades.length - 1].minDays}.`}
            </Text>
          </View>
        </View>
        <View className="mt-4 flex-row border-t border-line pt-3">
          <Fact label={ended ? 'Best streak' : 'Streak'} value={`${ended ? streak.best : streak.current}`} />
          <Fact label="Completed" value={`${challenge.completedDays}`} />
          <Fact label={ended ? 'Missed' : 'Boss in'} value={ended ? `${DUNGEON_DAYS - challenge.completedDays}` : active && daysToBoss === 0 ? 'NOW' : `${active ? daysToBoss : DUNGEON_DAYS - 1}d`} />
        </View>
      </SystemPanel>

      <SystemPanel className="mb-4" tone="quiet" label="Dungeon floors">
        <WeekGrid
          count={DUNGEON_DAYS}
          renderCell={(index) => {
            const date = addDays(challenge.startDate, index);
            return (
              <Floor
                number={index + 1}
                date={date}
                state={
                  completedDates.has(date) ? 'done' : date < today ? 'missed' : date === today ? 'today' : 'locked'
                }
              />
            );
          }}
        />
      </SystemPanel>

      {challenge.reason ? (
        <SystemPanel tone="shadow" label="Your reason">
          <Text className="font-label text-lg leading-7 text-ink">“{challenge.reason}”</Text>
        </SystemPanel>
      ) : null}
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center">
      <Text className="font-display text-2xl text-ink">{value}</Text>
      <Text className="font-label text-sm text-muted">{label}</Text>
    </View>
  );
}

const floorColors = {
  done: palette.success,
  missed: palette.danger,
  today: palette.system,
  locked: palette.line,
};

function Floor({ number, date, state }: { number: number; date: string; state: keyof typeof floorColors }) {
  const boss = number === DUNGEON_DAYS;
  const color = boss && state === 'locked' ? palette.gold : floorColors[state];
  const labels = { done: 'completed', missed: 'missed', today: 'today', locked: 'locked' };

  return (
    <View
      accessible
      accessibilityLabel={`${boss ? 'Boss floor' : `Floor ${number}`}, ${formatShortDate(date)}, ${labels[state]}`}>
      <View
        className="h-14 items-center justify-center border"
        style={{
          borderColor: state === 'locked' && !boss ? color : `${color}AA`,
          backgroundColor: state === 'locked' ? 'transparent' : `${color}1C`,
          boxShadow: state === 'today' ? `0px 0px 10px ${color}80` : undefined,
        }}>
        {state === 'done' ? (
          <Check color={color} size={18} strokeWidth={3} />
        ) : state === 'missed' ? (
          <X color={color} size={18} strokeWidth={2.6} />
        ) : boss ? (
          <Skull color={color} size={18} />
        ) : null}
        <Text
          maxFontSizeMultiplier={1.2}
          className="font-display text-sm"
          style={{ color: state === 'locked' && !boss ? palette.muted : color }}>
          {number}
        </Text>
      </View>
    </View>
  );
}
