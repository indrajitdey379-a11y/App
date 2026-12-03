
"use client";

import { useEffect, useState } from "react";
import type { Media } from "@/types/media";

interface CatalogItem {
  id: string;
  title: string;
  type: "movie" | "series";
  year: number | null;
  quality: string | null;
  language: string | null;
  hasCover: boolean;
  totalSeasons?: number;
  totalEpisodes?: number;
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

export function useMedia(options: UseMediaOptions = {}) {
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

  useEffect(() => {
    const controller = new AbortController();

    async function loadMedia() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        const cleanQuery = query.trim();

        if (cleanQuery) {
          params.set("q", cleanQuery);
        }

        if (type) {
          params.set("type", type);
        }

        params.set("page", String(page));
        params.set("limit", String(limit));

        const response = await fetch(
          `/api/telegram/search?${params.toString()}`,
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const result: SearchResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load media."
          );
        }

        const mappedMedia: Media[] = (result.data || []).map(
          (item) => ({
            _id: item.id,
            title: item.title,
            slug: item.id,
            type: item.type,
            releaseYear: item.year || undefined,
            quality: item.quality || undefined,
            poster: undefined,
            description: undefined,
            rating: undefined,
            genres: [],
            languages: item.language ? [item.language] : [],
            totalSeasons: item.totalSeasons,
            totalEpisodes: item.totalEpisodes,
          })
        );

        setMedia(mappedMedia);
        setTotal(result.pagination?.total ?? 0);
        setTotalPages(result.pagination?.totalPages ?? 0);
        setHasNextPage(
          result.pagination?.hasNextPage ?? false
        );
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        setMedia([]);
        setTotal(0);
        setTotalPages(0);
        setHasNextPage(false);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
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
  };
}
