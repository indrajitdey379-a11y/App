
import { getJsonWithCache } from "./offline-cache";
import { addToWatchHistory } from "./guest-library";

const API_BASE = "https://app-zeta-ebon.vercel.app";
const LEGACY_CACHE_PREFIX = "chitrobari_detail_v1_";
const DETAIL_CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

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

export interface DetailResult {
  data: MediaDetails;
  fromCache: boolean;
}

function createAbortError(): Error {
  const error = new Error("Request was cancelled.");
  error.name = "AbortError";
  return error;
}

function waitForAbort(signal?: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    if (!signal) return;

    if (signal.aborted) {
      reject(createAbortError());
      return;
    }

    signal.addEventListener(
      "abort",
      () => reject(createAbortError()),
      { once: true }
    );
  });
}

function validateMediaDetails(
  value: unknown,
  expectedId: string
): MediaDetails {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid media details received.");
  }

  const data = value as MediaDetails;

  if (
    typeof data.id !== "string" ||
    data.id !== expectedId ||
    typeof data.title !== "string" ||
    (data.type !== "movie" && data.type !== "series")
  ) {
    throw new Error("Media details are incomplete or invalid.");
  }

  return data;
}

function clearLegacyDetailCache(): void {
  try {
    const keys = Object.keys(localStorage);

    for (const key of keys) {
      if (key.startsWith(LEGACY_CACHE_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Local storage cleanup is optional.
  }
}

function saveRecentlyViewed(media: MediaDetails): void {
  try {
    addToWatchHistory({
      id: media.id,
      title: media.title,
      poster: media.posterPath || undefined,
      type: media.type,
      updatedAt: Date.now(),
    });
  } catch {
    // History storage failure must never block media details.
  }
}

export async function getMediaDetails(
  id: string,
  options?: {
    signal?: AbortSignal;
    forceRefresh?: boolean;
  }
): Promise<DetailResult> {
  const mediaId = id.trim();

  if (!mediaId) {
    throw new Error("Invalid media ID.");
  }

  if (options?.signal?.aborted) {
    throw createAbortError();
  }

  clearLegacyDetailCache();

  const url =
    `${API_BASE}/api/telegram/media/${encodeURIComponent(mediaId)}`;

  const maxAge = options?.forceRefresh
    ? 0
    : DETAIL_CACHE_MAX_AGE;

  const request = getJsonWithCache<ApiResponse>(
    `media_details_${mediaId}`,
    url,
    maxAge
  );

  const result = options?.signal
    ? await Promise.race([
        request,
        waitForAbort(options.signal),
      ])
    : await request;

  if (options?.signal?.aborted) {
    throw createAbortError();
  }

  if (!result.data?.success || !result.data.data) {
    throw new Error(
      result.data?.message || "Unable to load media details."
    );
  }

  const media = validateMediaDetails(
    result.data.data,
    mediaId
  );

  // Recently Viewed is stored locally on this device.
  // It does not send guest watch history to the server.
  saveRecentlyViewed(media);

  return {
    data: media,
    fromCache: result.fromCache,
  };
}
