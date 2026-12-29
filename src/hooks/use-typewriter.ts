import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

const LETTER_MS = 32;

/** Reveals `text` letter by letter after `delay`. `finish` shows the rest at once. */
export function useTypewriter(text: string, delay = 0) {
  const reducedMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  const shown = reducedMotion ? text.length : Math.min(count, text.length);
  const done = shown >= text.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setCount(count + 1), count === 0 ? delay : LETTER_MS);
    return () => clearTimeout(timer);
  }, [count, delay, done]);

  return { typed: text.slice(0, shown), rest: text.slice(shown), done, finish: () => setCount(text.length) };
}
