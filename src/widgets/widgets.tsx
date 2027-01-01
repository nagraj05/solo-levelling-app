'use no memo';
// Widgets are turned into a picture, not rendered by React: no hooks, and no compiled components.

import { FlexWidget, OverlapWidget, SvgWidget, TextWidget, type TextWidgetStyle } from 'react-native-android-widget';

import { palette } from '@/constants/palette';
import { getAvatar } from '@/lib/avatars';
import { rankColor } from '@/lib/system';
import { badgeSvg, barSvg, checkSvg, flameSvg, panelSvg, ringSvg } from '@/widgets/widget-art';
import type { WidgetData, WidgetQuest } from '@/widgets/widget-data';

export const widgetNames = ['HunterStatus', 'DailyQuests', 'StreakRing'] as const;
export type WidgetName = (typeof widgetNames)[number];

type Size = { width: number; height: number };
type Hex = `#${string}`;

const DISPLAY = 'Rajdhani_700Bold';
const LABEL = 'Rajdhani_600SemiBold';
const openQuest = (id: string) => ({
  clickAction: 'OPEN_URI',
  clickActionData: { uri: `sololevel://challenge/${encodeURIComponent(id)}` },
});

function Label({ text, style }: { text: string; style?: TextWidgetStyle }) {
  return (
    <TextWidget
      text={text}
      maxLines={1}
      truncate="END"
      allowFontScaling={false}
      style={{ fontFamily: LABEL, fontSize: 13, color: palette.muted, ...style }}
    />
  );
}

function Window({ width, height, color, label, children }: Size & { color?: string; label: string; children: any }) {
  return (
    <OverlapWidget
      clickAction="OPEN_APP"
      accessibilityLabel={label}
      style={{ width: 'match_parent', height: 'match_parent' }}>
      <SvgWidget svg={panelSvg(width, height, color)} style={{ width, height }} />
      {children}
    </OverlapWidget>
  );
}

/** Square stack with its content in the middle. */
function Stack({ size, svg, children }: { size: number; svg: string; children: any }) {
  return (
    <OverlapWidget style={{ width: size, height: size }}>
      <SvgWidget svg={svg} style={{ width: size, height: size }} />
      <FlexWidget style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </FlexWidget>
    </OverlapWidget>
  );
}

/** Before the awakening, or when there is nothing to read yet. */
function Sealed({ width, height }: Size) {
  return (
    <Window width={width} height={height} label="Solo Leveling. Open the app to awaken">
      <FlexWidget
        style={{ width: 'match_parent', height: 'match_parent', alignItems: 'center', justifyContent: 'center' }}>
        <Label text="GATE SEALED" style={{ fontFamily: DISPLAY, fontSize: 20, color: palette.ink }} />
        <Label text="Tap to awaken" style={{ color: palette.system }} />
      </FlexWidget>
    </Window>
  );
}

const countDone = (quests: WidgetQuest[]) => quests.filter((quest) => quest.done).length;

function HunterStatus({ width, height, data }: Size & { data: WidgetData }) {
  const { hunter, profile, quests, streak } = data;
  const color = rankColor(hunter.rank) as Hex;
  const avatar = getAvatar(profile.avatar);
  const tall = height >= 180 && width >= 300;
  const portrait = Math.round(Math.min(height - 36, width * (tall ? 0.36 : 0.3), 150));
  const column = width - portrait - 18 * 2 - 14;
  const roomy = height >= 125;
  const done = countDone(quests);
  const small = tall ? 15 : 13;
  const bar = tall ? 12 : 9;
  const unit = tall || column >= 180 ? ' EXP' : '';
  const exp = <Label text={`${hunter.levelExp}/${hunter.nextLevelExp}${unit}`} style={{ fontSize: small }} />;

  return (
    <Window
      width={width}
      height={height}
      label={`${profile.name}, ${hunter.rank} rank, level ${hunter.level}, ${streak} day streak, ${done} of ${quests.length} quests done`}>
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 18,
        }}>
        <SvgWidget
          svg={avatar.xml.replace('<svg ', `<svg width="${portrait}" height="${portrait}" `)}
          style={{ width: portrait, height: portrait, borderWidth: 1, borderColor: avatar.color as Hex }}
        />
        <FlexWidget style={{ width: column, marginLeft: 14 }}>
          <FlexWidget style={{ width: column, flexDirection: 'row', alignItems: 'center' }}>
            <FlexWidget style={{ width: column - 44 }}>
              <Label
                text={profile.name.toUpperCase()}
                style={{ fontFamily: DISPLAY, fontSize: tall ? 27 : roomy ? 22 : 18, color: palette.ink }}
              />
              <Label
                text={`LEVEL ${hunter.level}`}
                style={{
                  fontFamily: DISPLAY,
                  fontSize: tall ? 20 : roomy ? 17 : 14,
                  color: palette.system,
                  letterSpacing: 1.5,
                }}
              />
            </FlexWidget>
            <Stack size={44} svg={badgeSvg(44, color)}>
              <Label text={hunter.rank} style={{ fontFamily: DISPLAY, fontSize: 23, color }} />
            </Stack>
          </FlexWidget>
          <SvgWidget
            svg={barSvg(column, bar, hunter.levelExp / hunter.nextLevelExp)}
            style={{ width: column, height: bar, marginTop: 7 }}
          />
          {tall ? <FlexWidget style={{ marginTop: 6 }}>{exp}</FlexWidget> : null}
          {roomy ? (
            <FlexWidget
              style={{
                width: column,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: tall ? 4 : 7,
              }}>
              {tall ? null : exp}
              <FlexWidget style={{ flexDirection: 'row', alignItems: 'center' }}>
                <SvgWidget svg={flameSvg(small + 4, streak > 0)} style={{ width: small + 4, height: small + 4, marginRight: 3 }} />
                <Label text={String(streak)} style={{ fontFamily: DISPLAY, fontSize: small + 2, color: palette.gold }} />
              </FlexWidget>
              <Label
                text={quests.length ? `${done}/${quests.length} quests` : 'No quests'}
                style={{
                  fontSize: small,
                  color: quests.length && done === quests.length ? palette.success : palette.muted,
                }}
              />
            </FlexWidget>
          ) : null}
        </FlexWidget>
      </FlexWidget>
    </Window>
  );
}

const ROW = 42;

function QuestRow({ quest, width }: { quest: WidgetQuest; width: number }) {
  const color = (quest.done ? palette.success : quest.boss ? palette.gold : palette.system) as Hex;
  return (
    <FlexWidget
      {...openQuest(quest.id)}
      accessibilityLabel={`${quest.name}, ${quest.detail}, ${quest.done ? 'done' : 'not done'}`}
      style={{ width, height: ROW, flexDirection: 'row', alignItems: 'center' }}>
      <SvgWidget svg={checkSvg(24, quest.done, color)} style={{ width: 24, height: 24 }} />
      <FlexWidget style={{ width: width - 36, marginLeft: 12 }}>
        <Label
          text={quest.name}
          style={{ fontFamily: DISPLAY, fontSize: 17, color: quest.done ? palette.muted : palette.ink }}
        />
        <Label text={quest.detail} style={{ fontSize: 12, color: quest.boss && !quest.done ? color : palette.muted }} />
      </FlexWidget>
    </FlexWidget>
  );
}

function DailyQuests({ width, height, data }: Size & { data: WidgetData }) {
  const { quests, sideQuest } = data;
  const inner = width - 18 * 2;
  const narrow = inner < 230;
  const done = countDone(quests);
  const cleared = quests.length > 0 && done === quests.length;
  const accent = cleared ? palette.success : palette.system;

  const room = Math.max(1, Math.floor((height - 32 - 30) / ROW));
  // A side quest takes one row, but never pushes out the last daily quest.
  const showSide = sideQuest !== null && room > 1;
  const questRoom = room - (showSide ? 1 : 0);
  const shown = quests.slice(0, questRoom);
  const hidden = quests.length - shown.length;

  return (
    <Window width={width} height={height} color={accent} label={`Daily quests, ${done} of ${quests.length} done`}>
      <FlexWidget style={{ width: 'match_parent', height: 'match_parent', paddingHorizontal: 18, paddingTop: 15 }}>
        <FlexWidget
          style={{
            width: inner,
            height: 26,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Label
            text={cleared ? 'ALL CLEAR' : narrow ? 'QUESTS' : 'DAILY QUESTS'}
            style={{
              fontFamily: DISPLAY,
              fontSize: 16,
              letterSpacing: 2,
              color: accent,
            }}
          />
          {quests.length ? (
            <Label
              text={`${hidden && !narrow ? `+${hidden} more · ` : ''}${done}/${quests.length}`}
              style={{ fontFamily: DISPLAY, fontSize: 16, color: palette.ink }}
            />
          ) : null}
        </FlexWidget>
        {quests.length ? (
          shown.map((quest) => <QuestRow key={quest.id} quest={quest} width={inner} />)
        ) : (
          <FlexWidget style={{ width: inner, height: ROW, justifyContent: 'center' }}>
            <Label text="No gate is open" style={{ fontFamily: DISPLAY, fontSize: 17, color: palette.ink }} />
            <Label text="Tap to start a quest" style={{ fontSize: 12 }} />
          </FlexWidget>
        )}
        {showSide && sideQuest ? (
          <FlexWidget style={{ width: inner, height: ROW, flexDirection: 'row', alignItems: 'center' }}>
            <SvgWidget svg={checkSvg(24, false, palette.shadow)} style={{ width: 24, height: 24 }} />
            <FlexWidget style={{ width: inner - 36, marginLeft: 12 }}>
              <Label text={sideQuest.title} style={{ fontFamily: DISPLAY, fontSize: 17, color: palette.shadow }} />
              <Label text={`Side quest · +${sideQuest.exp} EXP`} style={{ fontSize: 12 }} />
            </FlexWidget>
          </FlexWidget>
        ) : null}
      </FlexWidget>
    </Window>
  );
}

function StreakRing({ width, height, data }: Size & { data: WidgetData }) {
  const { quests, streak } = data;
  const done = countDone(quests);
  const left = quests.length - done;
  const cleared = quests.length > 0 && left === 0;
  const color = cleared ? palette.gold : palette.system;
  const size = Math.round(Math.max(60, Math.min(width - 28, height - 52)));
  const status = quests.length === 0 ? 'NO QUESTS' : cleared ? 'ALL CLEAR' : `${left} LEFT TODAY`;

  return (
    <Window width={width} height={height} color={color} label={`${streak} day streak, ${status.toLowerCase()}`}>
      <FlexWidget
        style={{ width: 'match_parent', height: 'match_parent', alignItems: 'center', justifyContent: 'center' }}>
        <Stack size={size} svg={ringSvg(size, done, quests.length, color)}>
          <Label
            text={String(streak)}
            style={{
              fontFamily: DISPLAY,
              fontSize: Math.round(size * (streak > 99 ? 0.32 : 0.4)),
              color: palette.ink,
              textAlign: 'center',
            }}
          />
          <Label text="STREAK" style={{ fontSize: Math.round(size * 0.1) + 1, letterSpacing: 1.5, marginTop: -6 }} />
        </Stack>
        <Label
          text={status}
          style={{ fontFamily: DISPLAY, fontSize: 13, letterSpacing: 1, color, marginTop: 1, textAlign: 'center' }}
        />
      </FlexWidget>
    </Window>
  );
}

const components = { HunterStatus, DailyQuests, StreakRing };

/** `data` is null before the awakening. */
export function renderWidget(name: WidgetName, { width, height }: Size, data: WidgetData | null) {
  if (!data) return <Sealed width={width} height={height} />;
  const Widget = components[name];
  return <Widget width={width} height={height} data={data} />;
}
