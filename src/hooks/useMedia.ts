
"use client";

import { useEffect, useState } from "react";
import type { Media } from "@/types/media";

interface CatalogItem {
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
}

interface SearchResponse {
  success: boolean;
  message?: string;
  data?: CatalogItem[];

  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

interface UseMediaOptions {
  type?: "movie" | "series";
  query?: string;
  page?: number;
  limit?: number;
}

interface UseMediaResult {
  media: Media[];
  items: Media[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

function isCatalogItem(value: unknown): value is CatalogItem {
  if (!value || typeof value !== "object") return false;

  const item = value as Record<string, unknown>;

  return (
    typeof item.id === "string" &&
    typeof item.catalogId === "string" &&
    typeof item.title === "string" &&
    (item.type === "movie" || item.type === "series")
  );
}

function safeNumber(value: unknown, fallback = 0): number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  )
    ? value
    : fallback;
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0
  );
}

export function useMedia(
  options: UseMediaOptions = {}
): UseMediaResult {
  const {
    type,
    query = "",
    page = 1,
    limit = 20,
  } = options;

  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMedia() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        const cleanQuery = query.trim();

        if (cleanQuery) params.set("q", cleanQuery);
        if (type) params.set("type", type);

        const safePage = Math.max(
          1,
          Math.floor(safeNumber(page, 1))
        );

        const safeLimit = Math.min(
          50,
          Math.max(1, Math.floor(safeNumber(limit, 20)))
        );

        params.set("page", String(safePage));
        params.set("limit", String(safeLimit));

        const response = await fetch(
          `/api/telegram/search?${params.toString()}`,
          {
            method: "GET",
            headers: { Accept: "application/json" },
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const result = await response.json().catch(() => null)
          as SearchResponse | null;

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message ||
            `Unable to load catalogue (${response.status}).`
          );
        }

        const rawItems = Array.isArray(result.data)
          ? result.data
          : [];

        const validItems = rawItems.filter(isCatalogItem);

        const mappedMedia: Media[] = validItems.map((item) => {
          const languages = cleanStringArray(item.languages);
          const qualities = cleanStringArray(item.qualities);
          const sources = cleanStringArray(item.sources);

          return {
            // Keep sample file ID for the existing detail API.
            _id: item.id,
            slug: item.id,

            // Stable catalogue group identity.
            catalogId: item.catalogId,
            tmdbId: item.tmdbId,

            title: item.title,
            type: item.type,

            releaseYear:
              typeof item.year === "number" && item.year > 0
                ? item.year
                : undefined,

            overview: item.overview || "",
            description: item.overview || "",

            poster: item.poster || undefined,
            backdrop: item.backdrop || undefined,
            hasCover: item.hasCover === true,

            originalFileName: item.originalFileName || undefined,
            tmdbQuery: item.tmdbQuery || item.title,

            quality: item.quality || qualities[0] || undefined,
            qualities,

            print: item.print || undefined,
            source: item.source || sources[0] || undefined,
            sources,

            codec: item.codec || undefined,
            audio: item.audio || undefined,
            resolution: item.resolution || undefined,

            languages:
              languages.length > 0
                ? languages
                : item.language
                  ? [item.language]
                  : [],

            episodes:
              item.type === "series"
                ? cleanStringArray(item.episodes)
                : [],

            seasons: Array.isArray(item.seasons)
              ? item.seasons.filter(
                  (season) =>
                    typeof season === "number" &&
                    Number.isFinite(season)
                )
              : [],

            seasonPackCount: safeNumber(item.seasonPackCount),
            fileCount: safeNumber(item.fileCount),
            fileSize: safeNumber(item.fileSize),

            totalSeasons: safeNumber(item.totalSeasons),
            totalEpisodes: safeNumber(item.totalEpisodes),
          };
        });

        if (controller.signal.aborted) return;

        setMedia(mappedMedia);

        setTotal(safeNumber(result.pagination?.total));
        setTotalPages(safeNumber(result.pagination?.totalPages));

        setHasNextPage(
          result.pagination?.hasNextPage === true
        );

        setHasPreviousPage(
          result.pagination?.hasPreviousPage === true
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        setMedia([]);
        setTotal(0);
        setTotalPages(0);
        setHasNextPage(false);
        setHasPreviousPage(false);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading media."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMedia();

    return () => controller.abort();
  }, [type, query, page, limit]);

  return {
    media,
    items: media,
    loading,
    error,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  };
}
