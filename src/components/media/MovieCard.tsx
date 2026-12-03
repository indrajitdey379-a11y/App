
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Star,
  Calendar,
  Film,
  Clapperboard,
  ArrowUpRight,
} from "lucide-react";

import type { Media } from "@/types/media";

interface MovieCardProps {
  media: Media;
}

interface TMDBPosterData {
  poster: string | null;
  backdrop: string | null;
  releaseYear: number | null;
  rating: number | null;
}

interface TMDBApiResponse {
  success: boolean;
  found?: boolean;
  data?: TMDBPosterData | null;
}

// একই নামের জন্য বারবার TMDB request আটকায়।
const posterCache = new Map<
  string,
  Promise<TMDBPosterData | null>
>();

function getTMDBPoster(
  title: string,
  type: "movie" | "series",
  year?: number
): Promise<TMDBPosterData | null> {
  const cacheKey = `${type}:${title}:${year || ""}`;

  const cached = posterCache.get(cacheKey);

  if (cached) return cached;

  const request = (async () => {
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
        { method: "GET" }
      );

      if (!response.ok) return null;

      const result =
        (await response.json()) as TMDBApiResponse;

      if (!result.success || !result.found || !result.data) {
        return null;
      }

      return result.data;
    } catch {
      return null;
    }
  })();

  posterCache.set(cacheKey, request);

  return request;
}

export default function MovieCard({ media }: MovieCardProps) {
  const isSeries = media.type === "series";
  const basePath = isSeries ? "/series" : "/movies";
  const identifier = media._id;

  const [poster, setPoster] = useState(media.poster || "");
  const [year, setYear] = useState(media.releaseYear);
  const [rating, setRating] = useState(media.rating);
  const [posterLoading, setPosterLoading] = useState(!media.poster);

  useEffect(() => {
    let active = true;

    if (media.poster) {
      setPoster(media.poster);
      setPosterLoading(false);
      return () => {
        active = false;
      };
    }

    setPosterLoading(true);

    getTMDBPoster(
      media.title,
      media.type,
      media.releaseYear
    ).then((data) => {
      if (!active) return;

      if (data) {
        setPoster(data.poster || "");
        setYear((current) => current || data.releaseYear || undefined);
        setRating((current) => current ?? data.rating ?? undefined);
      }

      setPosterLoading(false);
    });

    return () => {
      active = false;
    };
  }, [
    media.title,
    media.type,
    media.poster,
    media.releaseYear,
  ]);

  const cardContent = (
    <>
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#20202d]">
        {poster ? (
          <img
            src={poster}
            alt={`${media.title} poster`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#242238] to-[#11111b] text-gray-500">
            {isSeries ? (
              <Clapperboard size={36} />
            ) : (
              <Film size={36} />
            )}

            <span className="px-2 text-center text-xs">
              {posterLoading
                ? "Loading Poster..."
                : "Poster Coming Soon"}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

        {media.quality && (
          <span className="absolute left-2 top-2 max-w-[75%] truncate rounded-md border border-violet-300/20 bg-violet-600/90 px-2 py-1 text-[9px] font-bold text-white shadow-lg sm:text-[10px]">
            {media.quality}
          </span>
        )}

        <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-1 text-[9px] font-bold uppercase text-white backdrop-blur sm:text-[10px]">
          {isSeries ? "SERIES" : "MOVIE"}
        </span>

        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 justify-center p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-[10px] font-bold text-white shadow-lg sm:text-xs">
            View Details
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>

      <div className="space-y-2 p-2.5 sm:p-3">
        <h3 className="line-clamp-2 min-h-9 break-words text-xs font-bold leading-5 text-white transition-colors group-hover:text-violet-400 sm:min-h-10 sm:text-sm">
          {media.title}
        </h3>

        <div className="flex min-w-0 items-center justify-between gap-2 text-[10px] text-gray-400 sm:text-xs">
          {year ? (
            <span className="flex min-w-0 items-center gap-1">
              <Calendar size={12} className="shrink-0" />
              <span>{year}</span>
            </span>
          ) : (
            <span>Year N/A</span>
          )}

          {typeof rating === "number" && (
            <span className="flex shrink-0 items-center gap-1 text-yellow-400">
              <Star size={12} fill="currentColor" />
              {rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </>
  );

  const cardClass =
    "group mx-auto block w-full min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#14141f] transition duration-300 hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-xl hover:shadow-violet-950/20 active:scale-[0.99]";

  if (!identifier) {
    return (
      <article className={`${cardClass} cursor-not-allowed opacity-80`}>
        {cardContent}
      </article>
    );
  }

  return (
    <Link
      href={`${basePath}/${encodeURIComponent(identifier)}`}
      className={cardClass}
      aria-label={`View details for ${media.title}`}
    >
      {cardContent}
    </Link>
  );
}
