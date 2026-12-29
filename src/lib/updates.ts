const REPO = 'nagraj05/solo-levelling-app';
const LATEST_RELEASE = `https://api.github.com/repos/${REPO}/releases/latest`;
const TIMEOUT_MS = 10_000;

function parseVersion(text: unknown) {
  const match = typeof text === 'string' ? /^v?(\d+)\.(\d+)\.(\d+)$/.exec(text) : null;
  return match ? match.slice(1).map(Number) : null;
}

/** Whether `latest` is a higher version than `current`. Accepts versions with or without a leading "v". */
export function isNewer(latest: string, current: string) {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  if (!a || !b) return false;
  const index = a.findIndex((part, i) => part !== b[i]);
  return index !== -1 && a[index] > b[index];
}

/** The GitHub page where a version's APK can be downloaded. */
export function releasePage(version: string) {
  return `https://github.com/${REPO}/releases/tag/v${version}`;
}

/** Asks GitHub for the newest published version, such as "1.0.1". Throws a message that can be shown as is. */
export async function fetchLatestVersion() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let response: Response;
    let body: { tag_name?: unknown } | null;
    try {
      response = await fetch(LATEST_RELEASE, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller.signal,
      });
      body = response.ok ? await response.json() : null;
    } catch {
      throw new Error('Could not reach GitHub. Check your internet and try again.');
    }
    if (response.status === 403 || response.status === 429) {
      throw new Error('GitHub is busy. Try again in an hour.');
    }
    const version = parseVersion(body?.tag_name);
    if (!version) throw new Error('Could not find a release on GitHub. Try again later.');
    return version.join('.');
  } finally {
    clearTimeout(timer);
  }
}
