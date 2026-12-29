import { useEffect, type PropsWithChildren } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const easing = Easing.out(Easing.cubic);

/** Opens its content like a System window: a line shoots across, then splits open. */
export function WindowIn({ children, onOpen }: PropsWithChildren<{ onOpen?: () => void }>) {
  const width = useSharedValue(0);
  const height = useSharedValue(0.012);

  useEffect(() => {
    width.set(withTiming(1, { duration: 160, easing }));
    height.set(
      withDelay(
        160,
        withTiming(1, { duration: 220, easing }, (finished) => {
          if (finished && onOpen) scheduleOnRN(onOpen);
        }),
      ),
    );
  }, [height, onOpen, width]);

  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: width.get() }, { scaleY: height.get() }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
