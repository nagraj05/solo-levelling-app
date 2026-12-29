/** Helpers for "HH:MM" times and the round dial, where position 0 is at the top. */

export function parseTime(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return { hours, minutes };
}

export function toTimeValue(hours: number, minutes: number) {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** "20:05" becomes "8:05 PM". */
export function formatTime(value: string) {
  const { hours, minutes } = parseTime(value);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** Which of the 12 dial positions is closest to a touch. */
export function dialPosition(x: number, y: number, size: number) {
  const angle = Math.atan2(x - size / 2, size / 2 - y);
  return (Math.round((angle / (Math.PI * 2)) * 12) + 12) % 12;
}
