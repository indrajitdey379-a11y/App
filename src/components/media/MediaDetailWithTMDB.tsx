File: "src/components/media/MediaDetailWithTMDB.tsx"

"use client";

import { useEffect, useState } from "react";

import MediaDetailView from "@/components/media/MediaDetailView";
import TMDBMediaInfo from "@/components/media/TMDBMediaInfo";
import TMDBCastCrew from "@/components/media/TMDBCastCrew";

interface DetailResponse {
  success: boolean;
  message?: string;
  data?: {
    id: string;
    title: string;
    type: "movie" | "series";
    year?: number | null;
  };
}

export default function MediaDetailWithTMDB({
  id,
}: {
  id: string;
}) {
  const [media, setMedia] = useState<DetailResponse["data"]>(
    undefined
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMedia() {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/telegram/media/${encodeURIComponent(id)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const result =
          (await response.json()) as DetailResponse;

        if (response.ok && result.success && result.data) {
          setMedia(result.data);
        } else {
          setMedia(undefined);
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          console.error(
            "[ChitroBari] Media detail lookup failed:",
            error
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMedia();

    return () => {
      controller.abort();
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090910] px-4 py-16 text-center text-gray-400">
        Loading movie details...
      </div>
    );
  }

  if (!media) {
    return (
      <div className="min-h-screen bg-[#090910] px-4 py-16 text-center">
        <p className="text-sm font-semibold text-gray-400">
          Movie details are currently unavailable.
        </p>

        <MediaDetailView id={id} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#090910]">
      {/* 1. TMDB POSTER AND MOVIE INFORMATION */}
      <div className="px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <TMDBMediaInfo
            title={media.title}
            type={media.type}
            year={media.year}
            showCastCrew={false}
          />
        </div>
      </div>

      {/* 2. QUALITY LINKS AND DOWNLOAD INFORMATION */}
      <MediaDetailView id={id} />

      {/* 3. CAST AND CREW BELOW QUALITY LINKS */}
      <div className="px-4 pb-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <TMDBCastCrew
            title={media.title}
            type={media.type}
            year={media.year}
          />
        </div>
      </div>
    </main>
  );
}
