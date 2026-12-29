import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Current time, refreshed every 30 seconds and whenever the app comes back to the front. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = setInterval(refresh, 30_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return now;
}
