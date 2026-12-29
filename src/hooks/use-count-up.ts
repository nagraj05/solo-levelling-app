import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

const DURATION_MS = 700;

/** Counts from the last shown number to `target`, starting at zero. */
export function useCountUp(target: number) {
  const reducedMotion = useReducedMotion();
  const [shown, setShown] = useState(0);
  const last = useRef(0);

  useEffect(() => {
    if (reducedMotion) return;
    const from = last.current;
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / DURATION_MS));
      last.current = Math.round(from + (target - from) * (1 - (1 - progress) ** 3));
      setShown(last.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion, target]);

  return reducedMotion ? target : shown;
}
