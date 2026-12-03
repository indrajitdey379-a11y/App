
"use client";

import { useEffect, useState } from "react";
import type { Media } from "@/types/media";

interface IndexedFile {
  id: string;
  title: string;
  originalFileName: string;
  type: "movie" | "series" | "unknown";
  year: number | null;
  season: number | null;
  episode: number | null;
  episodeTitle: string | null;
  quality: string | null;
  resolution: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;
  language: string | null;
  fileSize: number;
  hasCover?: boolean;
}

interface SearchResponse {
  success: boolean;
  data?: IndexedFile[];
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

interface UseMediaOptions {
  type?: "movie" | "series";
  query?: string;
  page?: number;
  limit?: number;
}

function cleanTitle(value: string): string {
  return value
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/@\w+/g, "")
    .replace(/\[[^\]]*]/g, " ")
    .replace(/\([^)]*@[^)]*\)/g, " ")
    .replace(/\b(?:uploaded|upload|downloaded)\b/gi, " ")
    .replace(/[._]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s\-|:]+|[\s\-|:]+$/g, "")
    .trim();
}

function normalizeTitle(value: string): string {
  return cleanTitle(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function groupIndexedFiles(files: IndexedFile[]): Media[] {
  const groups = new Map<string, {
    media: Media;
    qualities: Set<string>;
    fileIds: string[];
  }>();

  for (const file of files) {
    const title = cleanTitle(file.title || "");

    if (!title || file.type === "unknown") {
      continue;
    }

    const normalized = normalizeTitle(title);
    if (!normalized) continue;

    const type = file.type;
    const year = file.year || undefined;

    const key = `${type}:${normalized}:${year || "unknown"}`;

    const existing = groups.get(key);

    if (existing) {
      if (file.quality) {
        existing.qualities.add(file.quality);
      }
      existing.fileIds.push(file.id);
      continue;
    }

    const media: Media = {
      _id: file.id,
      title,
      slug: normalized.replace(/\s+/g, "-"),
      type,
      releaseYear: year,
      quality: file.quality || undefined,
      poster: undefined,
      description: undefined,
      rating: undefined,
      genres: [],
      languages: file.language ? [file.language] : [],
    };

    groups.set(key, {
      media,
      qualities: new Set(file.quality ? [file.quality] : []),
      fileIds: [file.id],
    });
  }

  return Array.from(groups.values()).map((group) => ({
    ...group.media,
    quality: Array.from(group.qualities)
      .sort((a, b) => {
        const first = Number.parseInt(a, 10) || 0;
        const second = Number.parseInt(b, 10) || 0;
        return second - first;
      })
      .join(" / ") || undefined,
  }));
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

        if (query.trim()) {
          params.set("q", query.trim());
        }

        params.set("page", String(page));
        params.set("limit", "50");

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

        const grouped = groupIndexedFiles(result.data || []);

        const filtered = type
          ? grouped.filter((item) => item.type === type)
          : grouped;

        const start = 0;
        const visible = filtered.slice(start, limit);

        setMedia(visible);
        setTotal(filtered.length);
        setTotalPages(Math.ceil(filtered.length / limit));
        setHasNextPage(filtered.length > limit);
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
    loading,
    error,
    total,
    totalPages,
    hasNextPage,
  };
}
