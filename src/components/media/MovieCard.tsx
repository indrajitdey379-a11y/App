
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Star,
  Calendar,
  Film,
  Clapperboard,
  ArrowUpRight,
  Sparkles,
  Layers,
  MonitorPlay,
  HardDrive,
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
  message?: string;
}

const posterCache = new Map<
  string,
  Promise<TMDBPosterData | null>
>();

function normalizeCacheTitle(title: string): string {
  return title
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/\s+/g, " ");
}

function getTMDBPoster(
  title: string,
  type: "movie" | "series",
  year?: number
): Promise<TMDBPosterData | null> {
  const cacheKey = [
    type,
    normalizeCacheTitle(title),
    year || "",
  ].join(":");

  const cached = posterCache.get(cacheKey);

  if (cached) {
    return cached;
  }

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
        {
          method: "GET",

          headers: {
            Accept: "application/json",
          },

          signal: AbortSignal.timeout(14000),
          cache: "no-store",
        }
      );

      if (!response.ok) {
        return null;
      }

      const result =
        (await response.json()) as TMDBApiResponse;

      if (
        !result.success ||
        !result.found ||
        !result.data
      ) {
        return null;
      }

      return result.data;
    } catch (error) {
      console.error(
        "[ChitroBari Poster Request]",
        title,
        error
      );

      return null;
    }
  })();

  posterCache.set(cacheKey, request);

  request
    .then((data) => {
      if (!data || (!data.poster && !data.backdrop)) {
        if (posterCache.get(cacheKey) === request) {
          posterCache.delete(cacheKey);
        }
      }
    })
    .catch(() => {
      if (posterCache.get(cacheKey) === request) {
        posterCache.delete(cacheKey);
      }
    });

  return request;
}

function MetadataRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <span className="mt-0.5 shrink-0 text-violet-300/80">
        {icon}
      </span>

      <span className="w-[58px] shrink-0 text-[10px] font-medium text-gray-500 sm:w-[64px] sm:text-[11px]">
        {label}
      </span>

      <span className="min-w-0 flex-1 break-words text-[10px] font-semibold leading-relaxed text-gray-200 sm:text-[11px]">
        {children}
      </span>
    </div>
  );
}

export default function MovieCard({
  media,
}: MovieCardProps) {
  const isSeries = media.type === "series";

  const basePath = isSeries ? "/series" : "/movies";
  const identifier = media._id;

  const [poster, setPoster] = useState(
    media.poster || ""
  );

  const [imageFailed, setImageFailed] = useState(false);

  const [year, setYear] = useState(media.releaseYear);
  const [rating, setRating] = useState(media.rating);

  const [posterLoading, setPosterLoading] = useState(
    !media.poster
  );

  useEffect(() => {
    let active = true;

    setImageFailed(false);

    if (media.poster) {
      setPoster(media.poster);
      setPosterLoading(false);

      return () => {
        active = false;
      };
    }

    setPoster("");
    setPosterLoading(true);

    getTMDBPoster(
      media.title,
      media.type,
      media.releaseYear
    ).then((data) => {
      if (!active) return;

      if (data) {
        setPoster(data.poster || "");

        setYear(
          (current) =>
            current || data.releaseYear || undefined
        );

        setRating(
          (current) =>
            current ?? data.rating ?? undefined
        );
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

  const qualities =
    media.qualities?.length
      ? media.qualities
      : media.quality
        ? media.quality.split(/\s*[,/]\s*/)
        : [];

  const episodes =
    isSeries && media.episodes?.length
      ? media.episodes
      : [];

  const cardContent = (
    <>
      {/* POSTER AREA */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#191927]">

        {poster && !imageFailed ? (
          <img
            src={poster}
            alt={`${media.title} poster`}
            loading="lazy"
            decoding="async"
            onError={() => {
              setImageFailed(true);
            }}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-[#29243d] via-[#171725] to-[#0c0c14]">

            <div className="absolute -left-10 top-10 h-32 w-32 rounded-full bg-violet-600/20 blur-3xl" />

            <div className="absolute -bottom-10 right-0 h-32 w-32 rounded-full bg-fuchsia-600/15 blur-3xl" />

            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-white/5 text-violet-300 shadow-lg shadow-violet-950/30">

              {isSeries ? (
                <Clapperboard size={32} />
              ) : (
                <Film size={32} />
              )}

            </div>

            <span className="relative px-2 text-center text-[10px] font-semibold tracking-wide text-gray-400 sm:text-xs">
              {posterLoading
                ? "LOADING POSTER"
                : "POSTER UNAVAILABLE"}
            </span>

            {posterLoading && (
              <span className="relative h-1 w-20 overflow-hidden rounded-full bg-white/10">
                <span className="absolute inset-y-0 left-0 w-1/2 animate-[cbPosterLoading_1.3s_ease-in-out_infinite] rounded-full bg-violet-400" />
              </span>
            )}

          </div>
        )}

        {/* POSTER OVERLAY */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/0 via-transparent to-fuchsia-500/0 transition-all duration-500 group-hover:from-violet-500/10 group-hover:to-fuchsia-500/10" />

        {/* QUALITY BADGE */}
        {qualities.length > 0 && (
          <span className="absolute left-2 top-2 z-10 max-w-[75%] truncate rounded-md border border-violet-300/20 bg-violet-600/90 px-2 py-1 text-[9px] font-bold text-white shadow-lg backdrop-blur sm:text-[10px]">
            {qualities.join(" / ")}
          </span>
        )}

        {/* TYPE BADGE */}
        <span className="absolute bottom-2 right-2 z-10 rounded-md border border-white/10 bg-black/75 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur sm:text-[10px]">
          {isSeries ? "SERIES" : "MOVIE"}
        </span>

        {/* HOVER BUTTON */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex translate-y-3 justify-center p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-violet-600 px-3 py-2 text-[10px] font-bold text-white shadow-lg shadow-violet-950/40 sm:text-xs">
            <Sparkles size={13} />
            View Details
            <ArrowUpRight size={14} />
          </span>
        </div>

      </div>

      {/* CARD DETAILS */}
      <div className="space-y-2.5 p-2.5 sm:p-3">

        {/* TITLE */}
        <h3 className="line-clamp-2 min-h-9 break-words text-xs font-bold leading-5 text-white transition-colors duration-300 group-hover:text-violet-300 sm:min-h-10 sm:text-sm">
          {media.title}
        </h3>

        {/* YEAR AND RATING */}
        <div className="flex min-w-0 items-center justify-between gap-2 text-[10px] text-gray-400 sm:text-xs">

          {year ? (
            <span className="flex min-w-0 items-center gap-1">
              <Calendar size={12} className="shrink-0" />
              <span>{year}</span>
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              Year N/A
            </span>
          )}

          {typeof rating === "number" && (
            <span className="flex shrink-0 items-center gap-1 text-yellow-400">
              <Star size={12} fill="currentColor" />
              {rating.toFixed(1)}
            </span>
          )}

        </div>

        {/* METADATA PANEL */}
        <div className="space-y-2 rounded-lg border border-violet-400/10 bg-gradient-to-br from-[#211b32] to-[#171722] p-2.5">

          {/* PRINT */}
          {media.print && (
            <MetadataRow
              icon={<Layers size={12} />}
              label="Print"
            >
              <span className="text-violet-300">
                {media.print}
              </span>
            </MetadataRow>
          )}

          {/* SERIES EPISODES */}
          {isSeries && episodes.length > 0 && (
            <MetadataRow
              icon={<MonitorPlay size={12} />}
              label="Episodes"
            >
              {episodes.join(", ")}
            </MetadataRow>
          )}

          {/* QUALITY */}
          {qualities.length > 0 && (
            <MetadataRow
              icon={<MonitorPlay size={12} />}
              label="Quality"
            >
              {qualities.join(", ")}
            </MetadataRow>
          )}

          {/* FILE COUNT */}
          {typeof media.fileCount === "number" &&
            media.fileCount > 0 && (
              <MetadataRow
                icon={<HardDrive size={12} />}
                label="Files"
              >
                {media.fileCount}
              </MetadataRow>
            )}

        </div>

      </div>
    </>
  );

  const cardClass =
    "group mx-auto block w-full min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#14141f] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-xl hover:shadow-violet-950/30 active:scale-[0.99]";

  if (!identifier) {
    return (
      <article
        className={`${cardClass} cursor-not-allowed opacity-80`}
      >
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
