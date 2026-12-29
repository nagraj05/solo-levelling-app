import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { PickerWindow } from '@/components/picker-window';
import { WeekGrid } from '@/components/week-grid';
import { palette } from '@/constants/palette';
import { addDays, formatLongDate, fromDateKey, toDateKey } from '@/lib/date';
import { giveFeedback } from '@/lib/feedback';
import { DUNGEON_DAYS } from '@/lib/system';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function MonthButton({
  direction,
  disabled = false,
  onPress,
}: {
  direction: 'previous' | 'next';
  disabled?: boolean;
  onPress: () => void;
}) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === 'previous' ? 'Previous month' : 'Next month'}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center border border-line bg-raised active:opacity-60"
      style={{ opacity: disabled ? 0.3 : 1 }}>
      <Icon color={palette.system} size={22} />
    </Pressable>
  );
}

/** Picks a start date and previews the 21 days that follow it. */
export function CalendarPicker({
  value,
  min,
  onCancel,
  onSet,
}: {
  value: string;
  min: string;
  onCancel: () => void;
  onSet: (date: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  // The first day of the month on screen.
  const [month, setMonth] = useState(`${value.slice(0, 7)}-01`);

  const bossDay = addDays(draft, DUNGEON_DAYS - 1);
  const first = fromDateKey(month);
  const blanks = (first.getDay() + 6) % 7;

  function moveMonth(step: number) {
    setMonth(toDateKey(new Date(first.getFullYear(), first.getMonth() + step, 1)));
  }

  return (
    <PickerWindow label="Gate opens" onCancel={onCancel} onSet={() => onSet(draft)}>
      <View className="mb-4 flex-row items-center">
        <MonthButton direction="previous" disabled={month <= min} onPress={() => moveMonth(-1)} />
        <Text accessibilityLiveRegion="polite" className="flex-1 text-center font-display text-2xl uppercase text-ink">
          {first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </Text>
        <MonthButton direction="next" onPress={() => moveMonth(1)} />
      </View>

      <View className="mb-1.5 flex-row gap-1.5">
        {WEEKDAYS.map((day, index) => (
          <Text key={index} className="flex-1 text-center font-label text-sm text-muted">
            {day}
          </Text>
        ))}
      </View>
      {/* Always six weeks, so the window keeps its height between months. */}
      <WeekGrid
        count={42}
        renderCell={(index) => {
          const date = addDays(month, index - blanks);
          if (date.slice(0, 7) !== month.slice(0, 7)) return <View className="h-10" />;

          const selected = date === draft;
          const boss = date === bossDay;
          const inside = date > draft && date < bossDay;
          const disabled = date < min;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${formatLongDate(date)}${boss ? ', boss day' : ''}`}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => {
                giveFeedback('tick');
                setDraft(date);
              }}
              className="h-10 items-center justify-center border active:opacity-60"
              style={{
                opacity: disabled ? 0.28 : 1,
                borderColor: selected || date === min ? palette.system : boss ? palette.danger : 'transparent',
                backgroundColor: selected
                  ? palette.system
                  : boss
                    ? `${palette.danger}33`
                    : inside
                      ? `${palette.system}24`
                      : 'transparent',
                boxShadow: selected ? `0px 0px 14px ${palette.system}` : undefined,
              }}>
              <Text
                maxFontSizeMultiplier={1.2}
                className="font-display text-lg"
                style={{ color: selected ? palette.canvas : boss ? palette.danger : palette.ink }}>
                {fromDateKey(date).getDate()}
              </Text>
            </Pressable>
          );
        }}
      />

      <View className="mt-4 flex-row justify-between border-t border-line pt-3">
        <View>
          <Text className="font-label text-sm text-muted">Opens</Text>
          <Text className="font-display text-lg text-system">{formatLongDate(draft)}</Text>
        </View>
        <View className="items-end">
          <Text className="font-label text-sm text-muted">Boss day</Text>
          <Text className="font-display text-lg text-danger">{formatLongDate(bossDay)}</Text>
        </View>
      </View>
    </PickerWindow>
  );
}
