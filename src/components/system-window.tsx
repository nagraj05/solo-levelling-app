import { useCallback, useEffect, useRef } from 'react';
import { AccessibilityInfo, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { ArisePage } from '@/components/arise-page';
import { CountdownBar } from '@/components/countdown-bar';
import { LevelUpPage } from '@/components/level-up-page';
import { PrimaryButton } from '@/components/primary-button';
import { StreakPage } from '@/components/streak-page';
import { palette } from '@/constants/palette';
import { giveFeedback } from '@/lib/feedback';
import { useSystemStore, type SystemAction, type SystemMessage } from '@/store/system-store';

const LINE_MS = 120;
const OPEN_MS = 170;
const CLOSE_MS = 140;
const AUTO_CLOSE_MS = 2800;
/** Height of the frame while it is still a line, as a fraction of full height. */
const LINE_SCALE = 0.012;

const easeOut = Easing.out(Easing.cubic);

/** Shows the current System message above every screen. Mount once, in the root layout. */
export function SystemWindowHost() {
  const message = useSystemStore((state) => state.message);
  const dismiss = useSystemStore((state) => state.dismiss);

  if (!message) return null;
  if (message.arise) {
    return <ArisePage key={message.id} arise={message.arise} onClosed={() => dismiss(message.id)} />;
  }
  if (message.levelUp) {
    return <LevelUpPage key={message.id} levelUp={message.levelUp} onClosed={() => dismiss(message.id)} />;
  }
  if (message.streak) {
    return <StreakPage key={message.id} streak={message.streak} onClosed={() => dismiss(message.id)} />;
  }
  return <SystemWindow key={message.id} message={message} onClosed={() => dismiss(message.id)} />;
}

function SystemWindow({ message, onClosed }: { message: SystemMessage; onClosed: () => void }) {
  const backdrop = useSharedValue(0);
  const width = useSharedValue(0);
  const height = useSharedValue(LINE_SCALE);
  const content = useSharedValue(0);
  const reward = useSharedValue(0);

  const color = message.tone === 'danger' ? palette.danger : palette.system;
  const hasActions = Boolean(message.actions?.length);
  const closing = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onClosedRef = useRef(onClosed);

  useEffect(() => {
    onClosedRef.current = onClosed;
  }, [onClosed]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    content.set(withTiming(0, { duration: CLOSE_MS / 2 }));
    height.set(withTiming(LINE_SCALE, { duration: CLOSE_MS, easing: easeOut }));
    backdrop.set(withTiming(0, { duration: CLOSE_MS }));
    closeTimer.current = setTimeout(() => onClosedRef.current(), CLOSE_MS);
  }, [backdrop, content, height]);

  useEffect(() => {
    giveFeedback(message.feedback);
  }, [message.feedback]);

  useEffect(() => {
    // A line shoots across the screen, then splits open into the window.
    backdrop.set(withTiming(1, { duration: LINE_MS }));
    width.set(withTiming(1, { duration: LINE_MS, easing: easeOut }));
    height.set(withDelay(LINE_MS, withTiming(1, { duration: OPEN_MS, easing: easeOut })));
    content.set(withDelay(LINE_MS + OPEN_MS / 2, withTiming(1, { duration: 160 })));
    reward.set(
      withDelay(LINE_MS + OPEN_MS, withTiming(1, { duration: 280, easing: Easing.out(Easing.back(2.2)) })),
    );
  }, [backdrop, content, height, reward, width]);

  useEffect(() => {
    if (hasActions) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Screen reader users close the window themselves, so it can't vanish mid-sentence.
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      if (active && !enabled) timer = setTimeout(close, AUTO_CLOSE_MS);
    });

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [close, hasActions]);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  function choose(action: SystemAction) {
    // Only the first tap counts.
    if (closing.current) return;
    action.onPress();
    close();
  }

  function expire() {
    if (closing.current) return;
    giveFeedback('undo');
    message.countdown?.onExpire();
    close();
  }

  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.get() }));
  const frameStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: width.get() }, { scaleY: height.get() }],
  }));
  const contentStyle = useAnimatedStyle(() => ({ opacity: content.get() }));
  const rewardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.6 + reward.get() * 0.4 }],
  }));

  const frame = (
    <Animated.View style={[styles.frame, { borderColor: color, boxShadow: `0px 0px 36px ${color}66` }, frameStyle]}>
      <View className="border px-6 py-7" style={{ borderColor: `${color}66` }}>
        <Animated.View style={contentStyle}>
          <View className="mb-5 self-center border px-4 py-1.5" style={{ borderColor: color }}>
            <Text className="text-xs font-display uppercase tracking-[4px]" style={{ color }}>
              {message.tag ?? 'System'}
            </Text>
          </View>
          <Text className="text-center font-display text-3xl uppercase tracking-wide text-ink">
            {message.title}
          </Text>
          <Text className="mt-2 text-center text-base leading-6 text-muted">{message.body}</Text>
          {message.reward ? (
            <Animated.View style={rewardStyle}>
              <Text className="mt-5 text-center font-display text-5xl text-system">{message.reward}</Text>
            </Animated.View>
          ) : null}
          {message.countdown ? <CountdownBar ms={message.countdown.ms} onExpire={expire} /> : null}
          {message.actions ? (
            <View className={`flex-row gap-3 ${message.countdown ? 'mt-4' : 'mt-6'}`}>
              {message.actions.map((action) => (
                <View key={action.label} className="flex-1">
                  <PrimaryButton label={action.label} variant={action.variant} onPress={() => choose(action)} />
                </View>
              ))}
            </View>
          ) : null}
        </Animated.View>
      </View>
      <View className="absolute -left-0.5 -top-0.5 h-5 w-5 border-l-4 border-t-4" style={{ borderColor: color }} />
      <View className="absolute -right-0.5 -top-0.5 h-5 w-5 border-r-4 border-t-4" style={{ borderColor: color }} />
      <View className="absolute -bottom-0.5 -left-0.5 h-5 w-5 border-b-4 border-l-4" style={{ borderColor: color }} />
      <View className="absolute -bottom-0.5 -right-0.5 h-5 w-5 border-b-4 border-r-4" style={{ borderColor: color }} />
    </Animated.View>
  );

  return (
    <Modal
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={hasActions ? () => {} : close}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]} />
      {hasActions ? (
        <View style={styles.tapArea}>{frame}</View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[message.title, message.body, message.reward].filter(Boolean).join('. ')}
          accessibilityHint="Closes this message"
          onPress={close}
          style={styles.tapArea}>
          {frame}
        </Pressable>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(4, 8, 14, 0.82)' },
  tapArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  frame: {
    width: '100%',
    maxWidth: 420,
    padding: 5,
    borderWidth: 1,
    backgroundColor: palette.surface,
  },
});
