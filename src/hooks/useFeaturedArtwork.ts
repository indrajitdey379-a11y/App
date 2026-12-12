
"use client";

import { useEffect, useState } from "react";
import type { Media } from "@/types/media";

interface ArtworkResponse {
  success?: boolean;
  found?: boolean;
  data?: {
    poster?: string | null;
    backdrop?: string | null;
    description?: string;
    rating?: number | null;
    releaseYear?: number | null;
  } | null;
}

export function useFeaturedArtwork(
  item: Media | undefined
): Media | undefined {
  const [featured, setFeatured] = useState<Media | undefined>(
    undefined
  );

  const id = item?._id || item?.slug || "";
  const title = item?.title || "";
  const type = item?.type || "movie";
  const year = item?.releaseYear;

  useEffect(() => {
    const controller = new AbortController();

    if (!item || !title.trim()) {
      setFeatured(undefined);
      return () => controller.abort();
    }

    setFeatured(item);

    async function loadArtwork() {
      try {
        const params = new URLSearchParams({
          q: title,
          type,
        });

        if (year && year > 0) {
          params.set("year", String(year));
        }

        const response = await fetch(
          `/api/tmdb/poster?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) return;

        const result =
          (await response.json()) as ArtworkResponse;

        if (
          !result.success ||
          !result.found ||
          !result.data
        ) {
          return;
        }

        if (controller.signal.aborted) return;

        setFeatured({
          ...item,
          poster: result.data.poster || item.poster,
          backdrop: result.data.backdrop || item.backdrop,
          description:
            result.data.description || item.description,
          rating:
            result.data.rating ?? item.rating,
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          console.error(
            "[ChitroBari] Featured artwork error:",
            error
          );
        }
      }
    }

    loadArtwork();

    return () => controller.abort();
  }, [id, title, type, year]);

  return featured;
}
