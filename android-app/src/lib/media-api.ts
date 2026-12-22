
import { getJsonWithCache } from "./offline-cache";

const API_BASE = "https://app-zeta-ebon.vercel.app";

export type MediaItem = {
  id: string;
  catalogId: string;
  tmdbId: number | null;
  title: string;
  originalFileName?: string;
  tmdbQuery?: string;
  type: "movie" | "series";
  year: number | null;
  overview?: string;
  poster?: string | null;
  backdrop?: string | null;
  quality: string | null;
  qualities?: string[];
  print?: string | null;
  source?: string | null;
  sources?: string[];
  codec?: string | null;
  audio?: string | null;
  resolution?: string | null;
  language?: string | null;
  languages?: string[];
  episodes?: string[];
  seasons?: number[];
  seasonPackCount?: number;
  hasCover?: boolean;
  totalSeasons?: number;
  totalEpisodes?: number;
  fileCount?: number;
  fileSize?: number;
};

export type MediaResponse = {
  success: boolean;
  data: MediaItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export async function getMedia(options?: {
  type?: "movie" | "series";
  search?: string;
  page?: number;
  limit?: number;
}) {
  const params = new URLSearchParams();

  if (options?.type) params.set("type", options.type);
  if (options?.search) params.set("q", options.search);

  params.set("page", String(options?.page ?? 1));
  params.set("limit", String(options?.limit ?? 20));

  const query = params.toString();

  return getJsonWithCache<MediaResponse>(
    `media_${query}`,
    `${API_BASE}/api/telegram/search?${query}`,
    5 * 60 * 1000
  );
}
