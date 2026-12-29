import Storage from 'expo-sqlite/kv-store';

const KEY = 'arise.seen';

/** Ids of the dungeons whose shadow has already risen. */
export function readArisen(): string[] {
  try {
    const saved: unknown = JSON.parse(Storage.getItemSync(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function markArisen(ids: string[]) {
  Storage.setItemSync(KEY, JSON.stringify([...new Set([...readArisen(), ...ids])]));
}
