import { useState } from 'react';
import { Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { PickerWindow } from '@/components/picker-window';
import { palette } from '@/constants/palette';
import { giveFeedback } from '@/lib/feedback';
import { dialPosition, parseTime, toTimeValue } from '@/lib/time';

const SIZE = 244;
const CENTER = SIZE / 2;
const LABEL_RADIUS = 92;
const LABEL = 40;
const MINUTE_STEP = 5;

type Hand = 'hours' | 'minutes';

function point(turn: number, radius: number) {
  const angle = turn * Math.PI * 2;
  return { x: CENTER + Math.sin(angle) * radius, y: CENTER - Math.cos(angle) * radius };
}

function Dial({
  hand,
  position,
  onChange,
  onRelease,
}: {
  hand: Hand;
  /** 0 to 12, and between two labels for a minute that is not a multiple of five. */
  position: number;
  onChange: (position: number) => void;
  onRelease: () => void;
}) {
  const tip = point(position / 12, LABEL_RADIUS);

  function onTouch(event: GestureResponderEvent) {
    const next = dialPosition(event.nativeEvent.locationX, event.nativeEvent.locationY, SIZE);
    if (next !== position) onChange(next);
  }

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={hand === 'hours' ? 'Hour' : 'Minute'}
      accessibilityValue={{ text: `${hand === 'hours' ? position || 12 : Math.round(position * MINUTE_STEP)}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) =>
        onChange((Math.round(position) + (event.nativeEvent.actionName === 'increment' ? 1 : 11)) % 12)
      }
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={onTouch}
      onResponderMove={onTouch}
      onResponderRelease={onRelease}
      className="self-center"
      style={{ width: SIZE, height: SIZE, borderRadius: CENTER, boxShadow: `0px 0px 26px ${palette.system}40` }}>
      {/* Children ignore touches, so touch positions are always measured from the dial. */}
      <View pointerEvents="none" style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
          <Circle cx={CENTER} cy={CENTER} r={CENTER - 2} fill={palette.canvas} stroke={palette.system} strokeWidth={2} />
          <Circle cx={CENTER} cy={CENTER} r={62} fill="none" stroke={palette.accent} strokeOpacity={0.5} strokeDasharray="22 9 5 9" />
          {Array.from({ length: 60 }, (_, index) => {
            const major = index % 5 === 0;
            const from = point(index / 60, CENTER - 5);
            const to = point(index / 60, CENTER - (major ? 13 : 9));
            return (
              <Line
                key={index}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={palette.system}
                strokeOpacity={major ? 0.9 : 0.35}
                strokeWidth={major ? 2 : 1}
              />
            );
          })}
          <Line x1={CENTER} y1={CENTER} x2={tip.x} y2={tip.y} stroke={palette.system} strokeOpacity={0.3} strokeWidth={9} />
          <Line x1={CENTER} y1={CENTER} x2={tip.x} y2={tip.y} stroke={palette.system} strokeWidth={2.5} />
          <Circle cx={tip.x} cy={tip.y} r={24} fill={palette.system} fillOpacity={0.25} />
          <Circle cx={tip.x} cy={tip.y} r={19} fill={palette.system} />
          <Circle cx={CENTER} cy={CENTER} r={5} fill={palette.ink} />
        </Svg>
        {Array.from({ length: 12 }, (_, index) => {
          const { x, y } = point(index / 12, LABEL_RADIUS);
          return (
            <View
              key={index}
              className="absolute items-center justify-center"
              style={{ left: x - LABEL / 2, top: y - LABEL / 2, width: LABEL, height: LABEL }}>
              <Text
                allowFontScaling={false}
                className="font-display text-xl"
                style={{ color: index === position ? palette.canvas : palette.ink }}>
                {hand === 'hours' ? index || 12 : String(index * MINUTE_STEP).padStart(2, '0')}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function Digits({ value, label, active, onPress }: { value: string; label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}`}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className="w-20 items-center border py-1"
      style={{
        borderColor: active ? palette.system : palette.line,
        backgroundColor: active ? `${palette.system}22` : palette.canvas,
      }}>
      <Text
        maxFontSizeMultiplier={1.1}
        className="font-display text-5xl"
        style={{
          color: active ? palette.system : palette.ink,
          textShadowColor: active ? palette.system : 'transparent',
          textShadowRadius: 14,
        }}>
        {value}
      </Text>
    </Pressable>
  );
}

/** Glowing dial for the daily reminder: set the hour, then the minutes. */
export function ClockPicker({
  value,
  onCancel,
  onSet,
}: {
  value: string;
  onCancel: () => void;
  onSet: (time: string) => void;
}) {
  const start = parseTime(value);
  const [hours, setHours] = useState(start.hours);
  const [minutes, setMinutes] = useState(start.minutes);
  const [hand, setHand] = useState<Hand>('hours');
  const afternoon = hours >= 12;

  function onChange(position: number) {
    giveFeedback('tick');
    if (hand === 'hours') setHours(position + (afternoon ? 12 : 0));
    else setMinutes(position * MINUTE_STEP);
  }

  return (
    <PickerWindow label="Daily reminder" onCancel={onCancel} onSet={() => onSet(toTimeValue(hours, minutes))}>
      <View className="mb-5 flex-row items-center justify-center">
        <Digits
          label="Hour"
          value={String(hours % 12 || 12)}
          active={hand === 'hours'}
          onPress={() => setHand('hours')}
        />
        <Text className="mx-2 font-display text-5xl text-muted">:</Text>
        <Digits
          label="Minute"
          value={String(minutes).padStart(2, '0')}
          active={hand === 'minutes'}
          onPress={() => setHand('minutes')}
        />
        <View accessibilityRole="radiogroup" className="ml-3 border border-line">
          {(['AM', 'PM'] as const).map((half) => {
            const active = (half === 'PM') === afternoon;
            return (
              <Pressable
                key={half}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                hitSlop={4}
                onPress={() => {
                  if (active) return;
                  giveFeedback('tick');
                  setHours((hours + 12) % 24);
                }}
                className="px-3.5 py-1.5"
                style={{ backgroundColor: active ? palette.accent : palette.canvas }}>
                <Text className="font-display text-base" style={{ color: active ? '#FFFFFF' : palette.muted }}>
                  {half}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Dial
        hand={hand}
        position={hand === 'hours' ? hours % 12 : minutes / MINUTE_STEP}
        onChange={onChange}
        onRelease={() => setHand('minutes')}
      />
    </PickerWindow>
  );
}
