
const CACHE_PREFIX = "chitrobari_cache_v2_";
const LEGACY_PREFIX = "chitrobari_cache_v1_";

const DB_NAME = "ChitroBariOfflineCache";
const DB_VERSION = 1;
const STORE_NAME = "cacheEntries";

// সর্বোচ্চ 2 GB। এটি সর্বোচ্চ সীমা, শুরুতেই জায়গা দখল করবে না।
export const MAX_CACHE_BYTES = 2 * 1024 * 1024 * 1024;

const DEFAULT_MAX_AGE = 24 * 60 * 60 * 1000;

type CacheEntry<T = unknown> = {
  key: string;
  savedAt: number;
  lastAccessed: number;
  size: number;
  data: T;
};

export interface CacheStorageInfo {
  usedBytes: number;
  limitBytes: number;
  remainingBytes: number;
  entryCount: number;
  usedMB: number;
  limitMB: number;
  remainingMB: number;
  usagePercent: number;
}

let databasePromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not supported on this device."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, {
          keyPath: "key",
        });

        store.createIndex("lastAccessed", "lastAccessed", {
          unique: false,
        });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      databasePromise = null;
      reject(request.error || new Error("Unable to open cache database."));
    };

    request.onblocked = () => {
      databasePromise = null;
      reject(new Error("Cache database is blocked."));
    };
  });

  return databasePromise;
}

function estimateSize(value: unknown): number {
  try {
    return new Blob([JSON.stringify(value)]).size;
  } catch {
    return new TextEncoder().encode(JSON.stringify(value)).length;
  }
}

function readEntry<T>(
  database: IDBDatabase,
  key: string
): Promise<CacheEntry<T> | null> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(key);

    request.onsuccess = () => {
      resolve((request.result as CacheEntry<T>) || null);
    };

    request.onerror = () => {
      reject(request.error || new Error("Unable to read cache."));
    };
  });
}

function writeEntry(
  database: IDBDatabase,
  entry: CacheEntry
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).put(entry);

    transaction.oncomplete = () => resolve();

    transaction.onerror = () => {
      reject(transaction.error || new Error("Unable to save cache."));
    };

    transaction.onabort = () => {
      reject(transaction.error || new Error("Cache save was interrupted."));
    };
  });
}

function deleteEntry(
  database: IDBDatabase,
  key: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).delete(key);

    transaction.oncomplete = () => resolve();

    transaction.onerror = () => {
      reject(transaction.error || new Error("Unable to delete cache."));
    };
  });
}

function getAllEntries(
  database: IDBDatabase
): Promise<CacheEntry[]> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => {
      resolve((request.result as CacheEntry[]) || []);
    };

    request.onerror = () => {
      reject(request.error || new Error("Unable to list cache."));
    };
  });
}

async function removeOldEntries(
  database: IDBDatabase,
  requiredBytes: number,
  replacingKey?: string
): Promise<void> {
  const entries = await getAllEntries(database);

  let usedBytes = entries.reduce(
    (total, entry) => total + (entry.size || 0),
    0
  );

  if (replacingKey) {
    const previous = entries.find(
      (entry) => entry.key === replacingKey
    );

    if (previous) {
      usedBytes -= previous.size || 0;
    }
  }

  const candidates = entries
    .filter((entry) => entry.key !== replacingKey)
    .sort((a, b) => a.lastAccessed - b.lastAccessed);

  for (const entry of candidates) {
    if (usedBytes + requiredBytes <= MAX_CACHE_BYTES) break;

    await deleteEntry(database, entry.key);
    usedBytes -= entry.size || 0;
  }

  if (usedBytes + requiredBytes > MAX_CACHE_BYTES) {
    throw new Error(
      "Cache limit reached. Clear some saved cache and try again."
    );
  }
}

async function saveCache<T>(
  database: IDBDatabase,
  key: string,
  data: T
): Promise<void> {
  const size = estimateSize(data);

  if (size > MAX_CACHE_BYTES) {
    throw new Error("This item is too large to save in offline cache.");
  }

  await removeOldEntries(database, size, key);

  const now = Date.now();

  await writeEntry(database, {
    key,
    savedAt: now,
    lastAccessed: now,
    size,
    data,
  });
}

export async function getJsonWithCache<T>(
  cacheKey: string,
  url: string,
  maxAgeMs = DEFAULT_MAX_AGE
): Promise<{ data: T; fromCache: boolean }> {
  const storageKey = CACHE_PREFIX + cacheKey;
  const database = await openDatabase();

  let cached: CacheEntry<T> | null = null;

  try {
    cached = await readEntry<T>(database, storageKey);
  } catch {
    cached = null;
  }

  if (cached) {
    // Cache ব্যবহারের সময় LRU timestamp আপডেট।
    cached.lastAccessed = Date.now();

    void writeEntry(database, cached).catch(() => {});
  }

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

    try {
      await saveCache(database, storageKey, data);
    } catch {
      // Cache save ব্যর্থ হলেও নতুন Network Response ব্যবহার করা হবে।
    }

    return {
      data,
      fromCache: false,
    };
  } catch (error) {
    if (cached) {
      return {
        data: cached.data,
        fromCache: true,
      };
    }

    throw error;
  }
}

export async function getCacheStorageInfo(): Promise<CacheStorageInfo> {
  const database = await openDatabase();
  const entries = await getAllEntries(database);

  const usedBytes = entries.reduce(
    (total, entry) => total + (entry.size || 0),
    0
  );

  const remainingBytes = Math.max(
    0,
    MAX_CACHE_BYTES - usedBytes
  );

  return {
    usedBytes,
    limitBytes: MAX_CACHE_BYTES,
    remainingBytes,
    entryCount: entries.length,
    usedMB: Number((usedBytes / 1024 / 1024).toFixed(2)),
    limitMB: 2048,
    remainingMB: Number(
      (remainingBytes / 1024 / 1024).toFixed(2)
    ),
    usagePercent: Math.min(
      100,
      Number(((usedBytes / MAX_CACHE_BYTES) * 100).toFixed(1))
    ),
  };
}

export async function clearOfflineCache(): Promise<void> {
  const database = await openDatabase();

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).clear();

    transaction.oncomplete = () => resolve();

    transaction.onerror = () => {
      reject(transaction.error || new Error("Unable to clear cache."));
    };
  });

  // আগের Version-এর localStorage Cache-ও পরিষ্কার।
  try {
    const keys = Object.keys(localStorage);

    for (const key of keys) {
      if (key.startsWith(LEGACY_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore legacy cache cleanup errors.
  }
}
