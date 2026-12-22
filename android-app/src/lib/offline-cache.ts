
const CACHE_PREFIX = "chitrobari_cache_v1_";

type CacheEntry<T> = {
  savedAt: number;
  data: T;
};

export async function getJsonWithCache<T>(
  cacheKey: string,
  url: string,
  maxAgeMs = 24 * 60 * 60 * 1000
): Promise<{ data: T; fromCache: boolean }> {
  const storageKey = CACHE_PREFIX + cacheKey;

  let cached: CacheEntry<T> | null = null;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      cached = JSON.parse(saved) as CacheEntry<T>;
    }
  } catch {
    cached = null;
  }

  const cacheIsFresh =
    cached !== null && Date.now() - cached.savedAt < maxAgeMs;

  if (!navigator.onLine && cached) {
    return { data: cached.data, fromCache: true };
  }

  if (cacheIsFresh && cached) {
    return { data: cached.data, fromCache: true };
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = (await response.json()) as T;

    try {
      const entry: CacheEntry<T> = {
        savedAt: Date.now(),
        data
      };
      localStorage.setItem(storageKey, JSON.stringify(entry));
    } catch {
      // Keep the fresh response even if local storage is full.
    }

    return { data, fromCache: false };
  } catch (error) {
    if (cached) {
      return { data: cached.data, fromCache: true };
    }

    throw error;
  }
}

export function clearOfflineCache(): void {
  try {
    const keys = Object.keys(localStorage);

    for (const key of keys) {
      if (key.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage errors.
  }
}
