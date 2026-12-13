
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Star,
  Calendar,
  Film,
  ArrowUpRight,
  Sparkles,
  Layers,
  MonitorPlay,
  HardDrive,
  Bookmark,
  Check,
  Loader2,
  Plus,
  CircleCheck,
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

type WatchlistState =
  | "idle"
  | "saving"
  | "added"
  | "error";

const posterCache = new Map<
  string,
  Promise<TMDBPosterData | null>
>();

function normalizeTitle(title: string) {
  return title
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function getTMDBPoster(
  title: string,
  type: "movie" | "series",
  year?: number
): Promise<TMDBPosterData | null> {
  const key = `${type}:${normalizeTitle(title)}:${year || ""}`;

  const cached = posterCache.get(key);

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
        {
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
          signal: AbortSignal.timeout(14000),
        }
      );

      if (!response.ok) return null;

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
        "[ChitroBari TMDB]",
        title,
        error
      );

      return null;
    }
  })();

  posterCache.set(key, request);

  request.then((data) => {
    if (!data || (!data.poster && !data.backdrop)) {
      if (posterCache.get(key) === request) {
        posterCache.delete(key);
      }
    }
  });

  return request;
}

function MetadataRow({
  icon,
  label,
  children,
  color,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  color: string;
}) {
  return (
    <div className="cb-meta-row flex min-w-0 items-start gap-2">
      <span className={`mt-0.5 shrink-0 ${color}`}>
        {icon}
      </span>

      <span className="w-[57px] shrink-0 text-[9px] font-extrabold uppercase tracking-[0.12em] text-gray-500 sm:w-[64px] sm:text-[10px]">
        {label}
      </span>

      <span
        className={`min-w-0 flex-1 break-words text-[10px] font-bold leading-relaxed sm:text-[11px] ${color}`}
      >
        {children}
      </span>
    </div>
  );
}

export default function MovieCard({
  media,
}: MovieCardProps) {
  const isSeries = media.type === "series";

  const basePath = isSeries
    ? "/series"
    : "/movies";

  const identifier = media._id || media.slug;

  const [poster, setPoster] = useState(
    media.poster || media.thumbnail || ""
  );

  const [imageFailed, setImageFailed] =
    useState(false);

  const [logoFailed, setLogoFailed] =
    useState(false);

  const [posterLoading, setPosterLoading] =
    useState(
      !media.poster && !media.thumbnail
    );

  const [year, setYear] = useState(
    media.releaseYear
  );

  const [rating, setRating] = useState(
    media.rating
  );

  // WATCHLIST STATE
  const [watchlistState, setWatchlistState] =
    useState<WatchlistState>("idle");

  const [watchlistMessage, setWatchlistMessage] =
    useState("");

  // LOAD POSTER
  useEffect(() => {
    let active = true;

    setImageFailed(false);
    setLogoFailed(false);

    const existingPoster =
      media.poster || media.thumbnail;

    if (existingPoster) {
      setPoster(existingPoster);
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

        setYear((current) =>
          current || data.releaseYear || undefined
        );

        setRating((current) =>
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
    media.thumbnail,
    media.releaseYear,
  ]);

  // ADD TO WATCHLIST
  async function addToWatchlist() {
    if (!identifier) return;

    if (
      watchlistState === "saving" ||
      watchlistState === "added"
    ) {
      return;
    }

    setWatchlistState("saving");
    setWatchlistMessage("");

    try {
      const response = await fetch(
        "/api/library",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            kind: "watchlist",
            mediaId: identifier,
            title: media.title,
            poster:
              poster ||
              media.poster ||
              media.thumbnail ||
              "",
            mediaType: media.type,
            releaseYear:
              year || media.releaseYear,
            rating: rating,
          }),
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        throw new Error(
          "Please login first."
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
            "Unable to add to Watchlist."
        );
      }

      setWatchlistState("added");

      setWatchlistMessage(
        "Successfully added to your Watchlist!"
      );

    } catch (error) {
      setWatchlistState("error");

      setWatchlistMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    }
  }

  // MEDIA INFORMATION
  const qualities = media.qualities?.length
    ? media.qualities
    : media.quality
      ? media.quality
          .split(/\s*[,/]\s*/)
          .filter(Boolean)
      : [];

  const episodes =
    isSeries && media.episodes?.length
      ? media.episodes
      : [];

  const printText =
    media.print ||
    media.source ||
    media.codec ||
    "";

  const cardContent = (
    <>
      {/* POSTER + CINEMATIC FIRE FRAME */}
      <div className="cb-poster-frame relative">
        <div
          className="cb-fire-frame"
          aria-hidden="true"
        />

        <div className="cb-poster-inner relative aspect-[2/3] overflow-hidden rounded-[10px] bg-[#100d19]">

          {poster && !imageFailed ? (
            <img
              src={poster}
              alt={`${media.title} poster`}
              loading="lazy"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="cb-poster-image h-full w-full object-cover"
            />
          ) : (
            <div className="cb-no-thumbnail absolute inset-0 flex flex-col items-center justify-center overflow-hidden">

              <div className="cb-placeholder-orb cb-orb-a" />
              <div className="cb-placeholder-orb cb-orb-b" />

              {/* CHITROBARI FALLBACK LOGO */}
              <div className="cb-fallback-logo relative z-10 flex w-[88%] items-center justify-center rounded-xl border border-violet-300/20 bg-black/45 px-3 py-4 shadow-2xl shadow-violet-950/40">

                {!logoFailed ? (
                  <img
                    src="/chitrobari-logo.png"
                    alt="ChitroBari"
                    onError={() => setLogoFailed(true)}
                    className="h-auto max-h-16 w-full object-contain sm:max-h-20"
                  />
                ) : (
                  <div className="text-center">
                    <Film
                      size={30}
                      className="mx-auto mb-2 text-violet-300"
                    />

                    <span className="cb-brand-fallback text-lg font-black tracking-[0.16em] text-white">
                      CHITRO
                      <span className="text-violet-400">
                        BARI
                      </span>
                    </span>
                  </div>
                )}

              </div>

              <span className="cb-unavailable-label relative z-10 mt-5 rounded-full border border-red-400/20 bg-red-950/40 px-3 py-1.5 text-center text-[9px] font-black tracking-[0.18em] text-red-300 sm:text-[10px]">
                {posterLoading
                  ? "SEARCHING THUMBNAIL"
                  : "THUMBNAIL NOT AVAILABLE"}
              </span>

              {posterLoading && (
                <div className="cb-loading-line mt-3 h-1 w-24 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-1/2 rounded-full bg-violet-400" />
                </div>
              )}

            </div>
          )}

          {/* IMAGE SHADE */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/15" />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/[0.04] via-transparent to-red-500/[0.06]" />

          {/* QUALITY BADGE */}
          {qualities.length > 0 && (
            <span className="cb-quality-badge absolute left-2 top-2 z-20 max-w-[82%] truncate rounded-md px-2 py-1 text-[9px] font-black tracking-[0.08em] sm:text-[10px]">
              {qualities.join(" / ")}
            </span>
          )}

          {/* TYPE BADGE */}
          <span className="absolute bottom-2 right-2 z-20 rounded-md border border-white/15 bg-black/75 px-2 py-1 text-[9px] font-black tracking-[0.16em] text-white backdrop-blur-md">
            {isSeries ? "WEB SERIES" : "MOVIE"}
          </span>

          {/* HOVER ACTION */}
          <div className="absolute inset-x-0 bottom-0 z-20 flex translate-y-3 justify-center p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="cb-view-button inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-black tracking-wider text-white sm:text-xs">
              <Sparkles size={13} />
              VIEW DETAILS
              <ArrowUpRight size={14} />
            </span>
          </div>

        </div>
      </div>

      {/* MOVIE DETAILS */}
      <div className="cb-card-details space-y-2.5 p-2.5 sm:p-3">

        <h3 className="cb-title-font line-clamp-2 min-h-9 break-words text-[13px] font-black leading-5 text-white transition-colors duration-300 group-hover:text-violet-300 sm:min-h-10 sm:text-sm">
          {media.title}
        </h3>

        <div className="flex min-w-0 items-center justify-between gap-2">

          <span className="cb-year-font flex min-w-0 items-center gap-1.5 text-[10px] font-extrabold tracking-wide sm:text-xs">
            <Calendar size={12} className="shrink-0" />
            {year || "YEAR N/A"}
          </span>

          {typeof rating === "number" && (
            <span className="flex shrink-0 items-center gap-1 text-[10px] font-black text-amber-300 sm:text-xs">
              <Star
                size={12}
                fill="currentColor"
              />
              {rating.toFixed(1)}
            </span>
          )}

        </div>

        {/* METADATA PANEL */}
        <div className="cb-metadata-panel space-y-2.5 rounded-lg p-2.5">

          {printText && (
            <MetadataRow
              icon={<Layers size={12} />}
              label="PRINT"
              color="cb-print-color"
            >
              {printText}
            </MetadataRow>
          )}

          {isSeries && episodes.length > 0 && (
            <MetadataRow
              icon={<MonitorPlay size={12} />}
              label="EPISODES"
              color="cb-episode-color"
            >
              {episodes.join(", ")}
            </MetadataRow>
          )}

          {qualities.length > 0 && (
            <MetadataRow
              icon={<MonitorPlay size={12} />}
              label="QUALITY"
              color="cb-quality-color"
            >
              {qualities.join(", ")}
            </MetadataRow>
          )}

          {typeof media.fileCount === "number" &&
            media.fileCount > 0 && (
              <MetadataRow
                icon={<HardDrive size={12} />}
                label="FILES"
                color="cb-files-color"
              >
                {media.fileCount}
              </MetadataRow>
            )}

        </div>
      </div>
    </>
  );

  const cardClass =
    "group cb-cinematic-card mx-auto block w-full min-w-0 overflow-visible rounded-xl border border-white/[0.08] bg-[#11101a] transition-all duration-300 hover:-translate-y-1 active:scale-[0.99]";

  // CARD WITHOUT IDENTIFIER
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
    <article className="relative min-w-0">

      {/* CLICKABLE MOVIE CARD */}
      <Link
        href={`${basePath}/${encodeURIComponent(identifier)}`}
        className={cardClass}
        aria-label={`View details for ${media.title}`}
      >
        {cardContent}
      </Link>

      {/* PREMIUM WATCHLIST BUTTON */}
      <div className="relative px-2.5 pb-3 pt-2 sm:px-3">

        <button
          type="button"
          onClick={addToWatchlist}
          disabled={
            watchlistState === "saving" ||
            watchlistState === "added"
          }
          aria-label={
            watchlistState === "added"
              ? "Added to Watchlist"
              : "Add to Watchlist"
          }
          aria-live="polite"
          className={`
            cb-watchlist-button
            group/watchlist relative flex
            min-h-[43px] w-full
            items-center justify-center gap-2
            overflow-hidden rounded-xl
            border px-2.5 py-3
            text-[9px] font-black
            tracking-[0.10em] text-white
            transition-all duration-300
            active:scale-[0.96]
            disabled:cursor-not-allowed
            sm:min-h-[47px]
            sm:text-[10px]
            ${
              watchlistState === "added"
                ? "cb-watchlist-added border-green-400/40 bg-gradient-to-r from-green-950/80 via-emerald-900/50 to-green-950/80 text-green-300"
                : watchlistState === "error"
                  ? "border-red-400/50 bg-gradient-to-r from-red-950 to-red-900/60 text-red-200"
                  : "border-orange-400/30 bg-gradient-to-r from-[#21121b] via-[#301521] to-[#17111e] shadow-[0_3px_15px_rgba(249,115,22,0.09)] hover:border-orange-400/70 hover:shadow-[0_0_19px_rgba(249,115,22,0.20)]"
            }
          `}
        >

          {/* OUTER GLOW */}
          <span
            aria-hidden="true"
            className={`
              pointer-events-none absolute -inset-px
              rounded-xl opacity-0 blur-md
              transition-opacity duration-300
              group-hover/watchlist:opacity-100
              ${
                watchlistState === "added"
                  ? "bg-green-400/10"
                  : "bg-orange-500/10"
              }
            `}
          />

          {/* MOVING SHINE */}
          {watchlistState === "idle" && (
            <span
              aria-hidden="true"
              className="cb-watchlist-shine pointer-events-none absolute inset-0"
            />
          )}

          {/* TOP HIGHLIGHT */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />

          {/* ICON */}
          <span className="relative z-10 flex shrink-0 items-center justify-center">

            {watchlistState === "saving" ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : watchlistState === "added" ? (
              <CircleCheck
                size={17}
                strokeWidth={2.5}
                className="cb-check-icon text-green-300"
              />
            ) : watchlistState === "error" ? (
              <Bookmark size={16} />
            ) : (
              <Bookmark
                size={16}
                strokeWidth={2.2}
                className="cb-bookmark-icon transition-transform duration-300 group-hover/watchlist:scale-110 group-hover/watchlist:-rotate-6"
              />
            )}

          </span>

          {/* BUTTON TEXT */}
          <span className="relative z-10 whitespace-nowrap">

            {watchlistState === "saving"
              ? "ADDING TO WATCHLIST..."
              : watchlistState === "added"
                ? "ADDED TO WATCHLIST"
                : watchlistState === "error"
                  ? "TRY AGAIN"
                  : "ADD TO WATCHLIST"}

          </span>

          {/* RIGHT ICON */}
          <span className="relative z-10 flex shrink-0 items-center">

            {watchlistState === "added" ? (
              <Check
                size={15}
                strokeWidth={3}
                className="text-green-300"
              />
            ) : watchlistState === "idle" ? (
              <Plus
                size={14}
                className="transition-transform duration-300 group-hover/watchlist:rotate-90"
              />
            ) : null}

          </span>

        </button>

        {/* STATUS MESSAGE */}
        {watchlistMessage && (
          <p
            role="status"
            aria-live="polite"
            className={`
              mt-2 text-center
              text-[9px] font-bold
              tracking-wide
              ${
                watchlistState === "error"
                  ? "text-red-400"
                  : "text-green-400"
              }
            `}
          >
            {watchlistMessage}
          </p>
        )}

      </div>

      {/* PREMIUM WATCHLIST ANIMATIONS */}
      <style jsx>{`
        @keyframes cbWatchlistShine {
          0% {
            transform: translateX(-130%);
            opacity: 0;
          }

          25% {
            opacity: 1;
          }

          100% {
            transform: translateX(130%);
            opacity: 0;
          }
        }

        .cb-watchlist-shine {
          background: linear-gradient(
            110deg,
            transparent 25%,
            rgba(255, 255, 255, 0.02) 40%,
            rgba(255, 255, 255, 0.13) 50%,
            rgba(255, 255, 255, 0.02) 60%,
            transparent 75%
          );

          transform: translateX(-130%);
          animation: cbWatchlistShine 3.5s ease-in-out infinite;
        }

        @keyframes cbWatchlistSuccess {
          0% {
            transform: scale(0.96);
            box-shadow: 0 0 0 rgba(34, 197, 94, 0);
          }

          45% {
            transform: scale(1.025);
            box-shadow:
              0 0 12px rgba(34, 197, 94, 0.20),
              0 0 25px rgba(34, 197, 94, 0.12);
          }

          75% {
            transform: scale(0.99);
          }

          100% {
            transform: scale(1);
            box-shadow:
              0 0 15px rgba(34, 197, 94, 0.13);
          }
        }

        .cb-watchlist-added {
          animation: cbWatchlistSuccess 550ms ease-out;
        }

        @keyframes cbCheckPop {
          0% {
            transform: scale(0.4) rotate(-25deg);
            opacity: 0;
          }

          65% {
            transform: scale(1.2) rotate(5deg);
            opacity: 1;
          }

          100% {
            transform: scale(1) rotate(0);
          }
        }

        .cb-check-icon {
          animation: cbCheckPop 400ms ease-out;
        }

        .cb-watchlist-button:focus-visible {
          outline: 2px solid rgba(251, 146, 60, 0.9);
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-watchlist-shine {
            animation: none;
          }

          .cb-watchlist-added,
          .cb-check-icon {
            animation: none;
          }
        }
      `}</style>

    </article>
  );
}
