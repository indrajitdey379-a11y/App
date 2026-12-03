
"use client";

import { useEffect, useState } from "react";
import MediaDetailView from "@/components/media/MediaDetailView";
import TMDBMediaInfo from "@/components/media/TMDBMediaInfo";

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
  const [media, setMedia] = useState<DetailResponse["data"]>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMedia() {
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

        if (result.success && result.data) {
          setMedia(result.data);
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          console.error("Media detail lookup failed:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMedia();

    return () => controller.abort();
  }, [id]);

  return (
    <>
      {!loading && media && (
        <div className="min-h-screen bg-[#090910] px-4 pt-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <TMDBMediaInfo
              title={media.title}
              type={media.type}
              year={media.year}
            />
          </div>
        </div>
      )}

      <MediaDetailView id={id} />
    </>
  );
}
