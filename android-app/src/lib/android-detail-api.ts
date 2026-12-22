
const API_BASE = "https://app-zeta-ebon.vercel.app";
const CACHE_PREFIX = "chitrobari_detail_v1_";

export interface Variant {
  id: string;
  fileName?: string;
  quality?: string | null;
  resolution?: string | null;
  source?: string | null;
  codec?: string | null;
  audio?: string | null;
  language?: string | null;
  fileSize?: number;
}

export interface Episode {
  episodeNumber: number;
  title?: string;
  variants: Variant[];
}

export interface Season {
  seasonNumber: number;
  episodes: Episode[];
}

export interface SeasonPack {
  seasonNumber: number;
  title?: string;
  variants: Variant[];
}

export interface MediaDetails {
  id: string;
  catalogId?: string;
  tmdbId?: number | null;
  title: string;
  type: "movie" | "series";
  year?: number | null;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  qualities?: string[];
  sources?: string[];
  languages?: string[];
  variants?: Variant[];
  seasons?: Season[];
  seasonPacks?: SeasonPack[];
  totalSeasons?: number;
  totalEpisodes?: number;
  fileCount?: number;
  fileSize?: number;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: MediaDetails;
}

interface CacheEntry {
  savedAt: number;
  data: MediaDetails;
}

export interface DetailResult {
  data: MediaDetails;
  fromCache: boolean;
}

function readCache(id: string): CacheEntry | null {
  try {
    const value = localStorage.getItem(
      CACHE_PREFIX + encodeURIComponent(id)
    );

    if (!value) return null;

    const entry = JSON.parse(value) as CacheEntry;

    if (
      !entry.data ||
      entry.data.id !== id ||
      typeof entry.savedAt !== "number"
    ) {
      return null;
    }

    if (Date.now() - entry.savedAt > 7 * 24 * 60 * 60 * 1000) {
      return null;
    }

    return entry;
  } catch {
    return null;
  }
}

function saveCache(id: string, data: MediaDetails): void {
  try {
    localStorage.setItem(
      CACHE_PREFIX + encodeURIComponent(id),
      JSON.stringify({
        savedAt: Date.now(),
        data,
      } satisfies CacheEntry)
    );
  } catch {
    // Storage may be full.
  }
}

export async function getMediaDetails(
  id: string,
  options?: {
    signal?: AbortSignal;
    forceRefresh?: boolean;
  }
): Promise<DetailResult> {
  if (!id.trim()) {
    throw new Error("Invalid media ID.");
  }

  const cached = readCache(id);

  if (!navigator.onLine) {
    if (cached) {
      return {
        data: cached.data,
        fromCache: true,
      };
    }

    throw new Error("You are offline. No saved details found.");
  }

  if (
    cached &&
    !options?.forceRefresh &&
    Date.now() - cached.savedAt < 5 * 60 * 1000
  ) {
    return {
      data: cached.data,
      fromCache: true,
    };
  }

  const response = await fetch(
    `${API_BASE}/api/telegram/media/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: options?.signal,
    }
  );

  const result = (await response.json()) as ApiResponse;

  if (!response.ok || !result.success || !result.data) {
    throw new Error(
      result.message || "Unable to load media details."
    );
  }

  saveCache(id, result.data);

  return {
    data: result.data,
    fromCache: false,
  };
}
