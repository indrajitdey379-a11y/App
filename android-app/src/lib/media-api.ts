
import { getJsonWithCache } from "./offline-cache";

const API_BASE = "https://app-zeta-ebon.vercel.app";

export type MediaItem = {
  _id?: string;
  catalogId?: string;
  tmdbId?: number | null;
  title: string;
  slug?: string;
  type: "movie" | "series";
  poster?: string;
  backdrop?: string;
  thumbnail?: string;
  overview?: string;
  description?: string;
  releaseYear?: number;
  rating?: number;
  genres?: string[];
  languages?: string[];
  quality?: string;
  qualities?: string[];
  resolution?: string;
  totalSeasons?: number;
  totalEpisodes?: number;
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
  params.set("limit", String(options?.limit ?? 12));

  const query = params.toString();

  return getJsonWithCache<MediaResponse>(
    `media_${query}`,
    `${API_BASE}/api/media?${query}`,
    5 * 60 * 1000
  );
}
