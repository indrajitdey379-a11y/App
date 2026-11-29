
"use client";

import { useEffect, useState } from "react";
import type { Media } from "@/types/media";

interface UseMediaOptions {
  type?: "movie" | "series";
  query?: string;
  page?: number;
  limit?: number;
}

interface MediaResponse {
  success: boolean;
  data?: Media[];
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export function useMedia(options: UseMediaOptions = {}) {
  const {
    type,
    query = "",
    page = 1,
    limit = 12,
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

        if (type) params.set("type", type);
        if (query.trim()) params.set("q", query.trim());

        params.set("page", String(page));
        params.set("limit", String(limit));

        const response = await fetch(
          `/api/media?${params.toString()}`,
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const result: MediaResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load media."
          );
        }

        setMedia(result.data || []);
        setTotal(result.pagination?.total || 0);
        setTotalPages(result.pagination?.totalPages || 0);
        setHasNextPage(
          result.pagination?.hasNextPage || false
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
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
    loading,
    error,
    total,
    totalPages,
    hasNextPage,
  };
}
