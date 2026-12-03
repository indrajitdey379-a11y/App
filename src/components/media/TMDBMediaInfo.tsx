
"use client";

import { useEffect, useState } from "react";
import { Calendar, Star, Film, Clapperboard } from "lucide-react";

interface TMDBMediaInfoProps {
  title: string;
  type: "movie" | "series";
  year?: number | null;
}

interface TMDBData {
  tmdbId: number;
  title: string;
  poster: string | null;
  backdrop: string | null;
  description: string;
  releaseYear: number | null;
  rating: number | null;
}

interface TMDBResponse {
  success: boolean;
  found?: boolean;
  data?: TMDBData | null;
  message?: string;
}

export default function TMDBMediaInfo({
  title,
  type,
  year,
}: TMDBMediaInfoProps) {
  const [data, setData] = useState<TMDBData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTMDB() {
      setLoading(true);
      setData(null);

      try {
        const params = new URLSearchParams({
          q: title,
          type,
        });

        if (year) {
          params.set("year", String(year));
        }

        const response = await fetch(
          `/api/tmdb/poster?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("TMDB request failed");
        }

        const result =
          (await response.json()) as TMDBResponse;

        if (result.success && result.found && result.data) {
          setData(result.data);
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          console.error("TMDB media info:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (title.trim().length >= 2) {
      loadTMDB();
    } else {
      setLoading(false);
    }

    return () => controller.abort();
  }, [title, type, year]);

  if (loading) {
    return (
      <div className="mb-8 h-64 animate-pulse rounded-3xl bg-white/5 sm:h-80" />
    );
  }

  if (!data) {
    return null;
  }

  const Icon = type === "series" ? Clapperboard : Film;

  return (
    <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-[#151522]">
      {data.backdrop && (
        <img
          src={data.backdrop}
          alt={`${data.title} backdrop`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-r from-[#090910] via-[#090910]/90 to-[#090910]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#090910] via-transparent to-black/20" />

      <div className="relative grid gap-6 p-5 sm:grid-cols-[170px_1fr] sm:items-end sm:p-8">
        {data.poster ? (
          <img
            src={data.poster}
            alt={`${data.title} poster`}
            loading="lazy"
            className="mx-auto w-36 rounded-xl border border-white/15 shadow-2xl sm:mx-0 sm:w-full"
          />
        ) : (
          <div className="mx-auto flex aspect-[2/3] w-36 items-center justify-center rounded-xl bg-white/5 text-gray-500 sm:mx-0 sm:w-full">
            <Icon size={42} />
          </div>
        )}

        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
            <Icon size={13} />
            TMDB Information
          </span>

          <h2 className="mt-4 break-words text-2xl font-black text-white sm:text-4xl">
            {data.title}
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-300">
            {data.releaseYear && (
              <span className="flex items-center gap-2">
                <Calendar size={15} />
                {data.releaseYear}
              </span>
            )}

            {typeof data.rating === "number" && (
              <span className="flex items-center gap-2 text-yellow-400">
                <Star size={15} fill="currentColor" />
                {data.rating.toFixed(1)} / 10
              </span>
            )}
          </div>

          {data.description && (
            <div className="mt-5">
              <h3 className="mb-2 text-sm font-bold text-white">
                Overview
              </h3>

              <p className="max-w-3xl text-sm leading-7 text-gray-300">
                {data.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
