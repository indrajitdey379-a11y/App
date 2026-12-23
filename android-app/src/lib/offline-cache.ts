
const CACHE_PREFIX = "chitrobari_cache_v1_";

type CacheEntry<T> = {
  savedAt: number;
  data: T;
};

function readCache<T>(storageKey: string): CacheEntry<T> | null {
  try {
    const saved = localStorage.getItem(storageKey);

    if (!saved) return null;

    const parsed = JSON.parse(saved) as CacheEntry<T>;

    if (
      !parsed ||
      typeof parsed.savedAt !== "number" ||
      parsed.data === undefined ||
      parsed.data === null
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function saveCache<T>(storageKey: string, data: T): void {
  try {
    const entry: CacheEntry<T> = {
      savedAt: Date.now(),
      data,
    };

    localStorage.setItem(storageKey, JSON.stringify(entry));
  } catch {
    // Keep the fresh response even if local storage is full.
  }
}

export async function getJsonWithCache<T>(
  cacheKey: string,
  url: string,
  maxAgeMs = 24 * 60 * 60 * 1000
): Promise<{ data: T; fromCache: boolean }> {
  const storageKey = CACHE_PREFIX + cacheKey;
  const cached = readCache<T>(storageKey);

  // Offline mode: never make a network request.
  if (!navigator.onLine) {
    if (cached) {
      return {
        data: cached.data,
        fromCache: true,
      };
    }

    throw new Error(
      "You are offline. No saved content is available."
    );
  }

  // Use fresh cached data when available.
  const cacheIsFresh =
    cached !== null &&
    Date.now() - cached.savedAt >= 0 &&
    Date.now() - cached.savedAt < maxAgeMs;

  if (cacheIsFresh && cached) {
    return {
      data: cached.data,
      fromCache: true,
    };
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = (await response.json()) as T;

    saveCache(storageKey, data);

    return {
      data,
      fromCache: false,
    };
  } catch (error) {
    // If the request fails, use older saved data when available.
    if (cached) {
      return {
        data: cached.data,
        fromCache: true,
      };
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
