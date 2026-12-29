import { useEffect, type PropsWithChildren } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const easing = Easing.out(Easing.cubic);

/** Opens its content like a System window: a line shoots across, then splits open. */
export function WindowIn({ children }: PropsWithChildren) {
  const width = useSharedValue(0);
  const height = useSharedValue(0.012);

  useEffect(() => {
    width.set(withTiming(1, { duration: 160, easing }));
    height.set(withDelay(160, withTiming(1, { duration: 220, easing })));
  }, [height, width]);

  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: width.get() }, { scaleY: height.get() }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
