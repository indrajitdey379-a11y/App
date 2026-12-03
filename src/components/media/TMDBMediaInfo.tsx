
"use client";

import { useEffect, useState } from "react";
import { Calendar, Star, Film, Clapperboard, Tags } from "lucide-react";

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
  genreIds?: number[];
}

interface TMDBResponse {
  success: boolean;
  found?: boolean;
  data?: TMDBData | null;
  message?: string;
}

const MOVIE_GENRES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

const SERIES_GENRES: Record<number, string> = {
  10759: "Action & Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  10762: "Kids",
  9648: "Mystery",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
  37: "Western",
};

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

        const result = (await response.json()) as TMDBResponse;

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
  const genreMap = type === "series" ? SERIES_GENRES : MOVIE_GENRES;
  const genres = (data.genreIds || [])
    .map((id) => genreMap[id])
    .filter((genre): genre is string => Boolean(genre));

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

          {genres.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                <Tags size={15} />
                Genres
              </h3>

              <div className="flex flex-wrap gap-2">
                {genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-violet-400/20 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>
          )}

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
