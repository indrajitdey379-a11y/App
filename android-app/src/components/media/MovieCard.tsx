
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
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

import type { Media } from "../../types/media";
import {
  addToWatchlist,
  getWatchlist,
} from "../../lib/guest-library";

interface MovieCardProps {
  media: Media;
  onOpen?: (media: Media) => void;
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

type WatchlistState = "idle" | "saving" | "added" | "error";

const API_BASE = "https://app-zeta-ebon.vercel.app";

const posterCache = new Map<string, Promise<TMDBPosterData | null>>();

function normalizeTitle(title: string) {
  return title.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}

async function getTMDBPoster(
  title: string,
  type: "movie" | "series",
  year?: number
): Promise<TMDBPosterData | null> {
  const key = `${type}:${normalizeTitle(title)}:${year || ""}`;

  const cached = posterCache.get(key);
  if (cached) return cached;

  const request = (async () => {
    try {
      const params = new URLSearchParams({ q: title, type });

      if (year) params.set("year", String(year));

      const response = await fetch(
        `${API_BASE}/api/tmdb/poster?${params.toString()}`,
        {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(14000),
        }
      );

      if (!response.ok) return null;

      const result = (await response.json()) as TMDBApiResponse;

      if (!result.success || !result.found || !result.data) {
        return null;
      }

      return result.data;
    } catch {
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
      <span className={`mt-0.5 shrink-0 ${color}`}>{icon}</span>

      <span className="w-[57px] shrink-0 text-[9px] font-extrabold uppercase tracking-[0.12em] text-slate-400 sm:w-[64px] sm:text-[10px]">
        {label}
      </span>

      <span className={`min-w-0 flex-1 break-words text-[10px] font-bold leading-relaxed sm:text-[11px] ${color}`}>
        {children}
      </span>
    </div>
  );
}

export default function MovieCard({ media, onOpen }: MovieCardProps) {
  const isSeries = media.type === "series";
  const identifier = media._id || media.catalogId || media.slug || media.title;

  const posterFrameRef = useRef<HTMLDivElement | null>(null);

  const [shouldLoadPoster, setShouldLoadPoster] = useState(false);

  const [poster, setPoster] = useState(
    media.poster || media.thumbnail || ""
  );
  const [imageFailed, setImageFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const [posterLoading, setPosterLoading] = useState(
    !media.poster && !media.thumbnail
  );

  const [year, setYear] = useState(media.releaseYear);
  const [rating, setRating] = useState(media.rating);

  const [watchlistState, setWatchlistState] =
    useState<WatchlistState>("idle");

  const [watchlistMessage, setWatchlistMessage] = useState("");

  useEffect(() => {
    const existingPoster = media.poster || media.thumbnail;

    if (existingPoster) {
      setShouldLoadPoster(true);
      return;
    }

    const element = posterFrameRef.current;

    if (!element) {
      setShouldLoadPoster(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadPoster(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadPoster(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "250px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [media.poster, media.thumbnail]);

  useEffect(() => {
    let active = true;

    setImageFailed(false);
    setLogoFailed(false);

    const existingPoster = media.poster || media.thumbnail;

    if (existingPoster) {
      setPoster(existingPoster);
      setPosterLoading(false);

      return () => {
        active = false;
      };
    }

    setPoster("");

    if (!shouldLoadPoster) {
      return () => {
        active = false;
      };
    }

    setPosterLoading(true);

    getTMDBPoster(media.title, media.type, media.releaseYear).then((data) => {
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
    media.thumbnail,
    media.releaseYear,
    shouldLoadPoster,
  ]);

  useEffect(() => {
    const exists = getWatchlist().some((item) => item.id === identifier);

    if (exists) setWatchlistState("added");
  }, [identifier]);

  function handleOpen() {
    onOpen?.(media);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpen();
    }
  }

  function handleWatchlist(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();

    if (watchlistState === "saving" || watchlistState === "added") return;

    setWatchlistState("saving");
    setWatchlistMessage("");

    try {
      addToWatchlist({
        id: identifier,
        title: media.title,
        poster: poster || media.poster || media.thumbnail || "",
        type: media.type,
        updatedAt: Date.now(),
      });

      setWatchlistState("added");
      setWatchlistMessage("Successfully added to your Watchlist!");
    } catch {
      setWatchlistState("error");
      setWatchlistMessage("Unable to save on this device. Please try again.");
    }
  }

  const qualities = media.qualities?.length
    ? media.qualities
    : media.quality
      ? media.quality.split(/\s*[,/]\s*/).filter(Boolean)
      : [];

  const episodes = isSeries && media.episodes?.length ? media.episodes : [];

  const printText = media.print || media.source || media.codec || "";

  return (
    <article className="cb-movie-card relative min-w-0">
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        onKeyDown={handleKeyDown}
        aria-label={`View details for ${media.title}`}
        className="group cb-cinematic-card mx-auto block w-full min-w-0 cursor-pointer overflow-visible rounded-xl border border-cyan-200/20 bg-gradient-to-b from-[#0b4055] via-[#062d42] to-[#041e30] transition-all duration-300 hover:-translate-y-1 active:translate-y-[2px] active:scale-[0.99]"
      >
        <div className="cb-poster-frame relative" ref={posterFrameRef}>
          <div className="cb-fire-frame" aria-hidden="true" />

          <div className="cb-poster-inner relative aspect-[2/3] overflow-hidden rounded-[10px] bg-[#062638]">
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

                <div className="cb-fallback-logo relative z-10 flex w-[88%] items-center justify-center rounded-xl border border-cyan-200/20 bg-[#052b40]/85 px-3 py-4 shadow-[0_8px_18px_rgba(0,0,0,.4),inset_0_1px_0_rgba(255,255,255,.12)]">
                  {!logoFailed ? (
                    <img
                      src="/chitrobari-logo.png"
                      alt="ChitroBari"
                      onError={() => setLogoFailed(true)}
                      className="h-auto max-h-16 w-full object-contain sm:max-h-20"
                    />
                  ) : (
                    <div className="text-center">
                      <Film size={30} className="mx-auto mb-2 text-cyan-300" />
                      <span className="cb-brand-fallback text-lg font-black tracking-[0.16em] text-white">
                        CHITRO<span className="text-cyan-300">BARI</span>
                      </span>
                    </div>
                  )}
                </div>

                <span className="cb-unavailable-label relative z-10 mt-5 rounded-full border border-cyan-300/20 bg-[#06394e]/80 px-3 py-1.5 text-center text-[9px] font-black tracking-[0.18em] text-cyan-200 sm:text-[10px]">
                  {posterLoading ? "SEARCHING THUMBNAIL" : "THUMBNAIL NOT AVAILABLE"}
                </span>

                {posterLoading && (
                  <div className="cb-loading-line mt-3 h-1 w-24 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-1/2 rounded-full bg-cyan-300" />
                  </div>
                )}
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#001522]/95 via-transparent to-[#001522]/20" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-400/[0.07] via-transparent to-blue-500/[0.08]" />

            {qualities.length > 0 && (
              <span className="cb-quality-badge absolute left-2 top-2 z-20 max-w-[82%] truncate rounded-md px-2 py-1 text-[9px] font-black tracking-[0.08em] sm:text-[10px]">
                {qualities.join(" / ")}
              </span>
            )}

            <span className="absolute bottom-2 right-2 z-20 rounded-md border border-cyan-100/20 bg-[#031b2b]/90 px-2 py-1 text-[9px] font-black tracking-[0.16em] text-cyan-50 backdrop-blur-md">
              {isSeries ? "WEB SERIES" : "MOVIE"}
            </span>

            <div className="absolute inset-x-0 bottom-0 z-20 flex translate-y-3 justify-center p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <span className="cb-view-button inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-black tracking-wider text-white sm:text-xs">
                <Sparkles size={13} />
                VIEW DETAILS
                <ArrowUpRight size={14} />
              </span>
            </div>
          </div>
        </div>

        <div className="cb-card-details space-y-2.5 p-2.5 sm:p-3">
          <h3 className="cb-title-font line-clamp-2 min-h-9 break-words text-[13px] font-black leading-5 text-white transition-colors duration-300 group-hover:text-cyan-200 sm:min-h-10 sm:text-sm">
            {media.title}
          </h3>

          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="cb-year-font flex min-w-0 items-center gap-1.5 text-[10px] font-extrabold tracking-wide text-cyan-200 sm:text-xs">
              <Calendar size={12} className="shrink-0" />
              {year || "YEAR N/A"}
            </span>

            {typeof rating === "number" && (
              <span className="flex shrink-0 items-center gap-1 text-[10px] font-black text-amber-300 sm:text-xs">
                <Star size={12} fill="currentColor" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>

          <div className="cb-metadata-panel space-y-2.5 rounded-lg p-2.5">
            {printText && (
              <MetadataRow icon={<Layers size={12} />} label="PRINT" color="cb-print-color">
                {printText}
              </MetadataRow>
            )}

            {isSeries && episodes.length > 0 && (
              <MetadataRow icon={<MonitorPlay size={12} />} label="EPISODES" color="cb-episode-color">
                {episodes.join(", ")}
              </MetadataRow>
            )}

            {qualities.length > 0 && (
              <MetadataRow icon={<MonitorPlay size={12} />} label="QUALITY" color="cb-quality-color">
                {qualities.join(", ")}
              </MetadataRow>
            )}

            {typeof media.fileCount === "number" && media.fileCount > 0 && (
              <MetadataRow icon={<HardDrive size={12} />} label="FILES" color="cb-files-color">
                {media.fileCount}
              </MetadataRow>
            )}
          </div>
        </div>
      </div>

      <div className="relative px-2 pb-3 pt-2 sm:px-3">
        <button
          type="button"
          onClick={handleWatchlist}
          disabled={watchlistState === "saving" || watchlistState === "added"}
          aria-label={watchlistState === "added" ? "Added to Watchlist" : "Add to Watchlist"}
          aria-live="polite"
          className={`
            cb-watchlist-button
            group/watchlist relative flex min-h-[56px] w-full
            items-center justify-center gap-2.5 overflow-hidden
            rounded-xl border px-3 py-3 text-[8px] font-extrabold
            tracking-[0.07em] text-white transition-all duration-300
            active:translate-y-[3px] active:scale-[0.97]
            disabled:cursor-not-allowed
            sm:min-h-[60px] sm:text-[10px]
            ${
              watchlistState === "added"
                ? "cb-watchlist-added border-emerald-300/50 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-emerald-200"
                : watchlistState === "error"
                  ? "cb-watchlist-error border-rose-300/50 bg-gradient-to-r from-rose-950 via-rose-900 to-rose-950 text-rose-100"
                  : "border-cyan-300/30 bg-gradient-to-r from-[#07506a] via-[#087b9b] to-[#06445d] text-cyan-50 shadow-[0_6px_0_rgba(0,18,30,.55),0_12px_20px_rgba(0,0,0,.28),inset_0_1px_0_rgba(255,255,255,.2)] hover:border-cyan-200/70 hover:shadow-[0_7px_0_rgba(0,18,30,.5),0_0_20px_rgba(35,220,245,.22)]"
            }
          `}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-1 rounded-xl opacity-0 blur-xl transition-opacity duration-500 group-hover/watchlist:opacity-100 ${
              watchlistState === "added" ? "bg-emerald-400/20" : "bg-cyan-400/20"
            }`}
          />

          {watchlistState === "idle" && (
            <span aria-hidden="true" className="cb-watchlist-shine pointer-events-none absolute inset-0" />
          )}

          <span className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          <span className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-200/30 to-transparent" />

          <span className="relative z-10 flex shrink-0 items-center justify-center">
            {watchlistState === "saving" ? (
              <Loader2 size={18} className="animate-spin" />
            ) : watchlistState === "added" ? (
              <CircleCheck size={20} strokeWidth={2.5} className="cb-check-icon text-emerald-300" />
            ) : (
              <Bookmark size={19} strokeWidth={2.3} className="cb-bookmark-icon" />
            )}
          </span>

          <span className="relative z-10 whitespace-nowrap">
            {watchlistState === "saving"
              ? "ADDING..."
              : watchlistState === "added"
                ? "ADDED TO WATCHLIST"
                : watchlistState === "error"
                  ? "TRY AGAIN"
                  : "ADD TO WATCHLIST"}
          </span>

          <span className="relative z-10 flex shrink-0">
            {watchlistState === "added" ? (
              <Check size={18} strokeWidth={3} className="text-emerald-300" />
            ) : watchlistState === "idle" ? (
              <Plus size={17} className="cb-plus-icon" />
            ) : null}
          </span>
        </button>

        {watchlistMessage && (
          <p
            role="status"
            aria-live="polite"
            className={`mt-2 text-center text-[9px] font-bold tracking-wide ${
              watchlistState === "error" ? "text-rose-300" : "text-emerald-300"
            }`}
          >
            {watchlistMessage}
          </p>
        )}
      </div>

      <style>{`
        .cb-movie-card {
          perspective: 900px;
          isolation: isolate;
        }

        .cb-cinematic-card {
          position: relative;
          transform-style: preserve-3d;
          box-shadow:
            0 7px 0 rgba(0, 12, 22, .65),
            0 15px 25px rgba(0, 0, 0, .32),
            inset 0 1px 0 rgba(255, 255, 255, .12);
        }

        .cb-cinematic-card::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 5;
          border-radius: inherit;
          border: 1px solid rgba(115, 230, 250, .12);
          pointer-events: none;
          transition: border-color .3s ease, box-shadow .3s ease;
        }

        .cb-cinematic-card:hover {
          box-shadow:
            0 9px 0 rgba(0, 12, 22, .6),
            0 19px 32px rgba(0, 0, 0, .38),
            0 0 18px rgba(30, 210, 240, .12),
            inset 0 1px 0 rgba(255, 255, 255, .15);
        }

        .cb-cinematic-card:hover::after {
          border-color: rgba(90, 230, 255, .42);
          box-shadow: inset 0 0 18px rgba(40, 210, 245, .06);
        }

        .cb-cinematic-card:active {
          box-shadow:
            0 2px 0 rgba(0, 12, 22, .7),
            0 5px 12px rgba(0, 0, 0, .3),
            inset 0 2px 5px rgba(0, 0, 0, .2);
        }

        .cb-poster-frame {
          padding: 3px;
          border-radius: 13px 13px 0 0;
          background: linear-gradient(
            135deg,
            rgba(90, 230, 250, .55),
            rgba(8, 80, 110, .25) 45%,
            rgba(80, 210, 235, .35)
          );
        }

        .cb-poster-inner {
          box-shadow:
            inset 0 0 18px rgba(0, 0, 0, .35),
            0 2px 7px rgba(0, 0, 0, .3);
        }

        .cb-poster-image {
          transition: transform .55s cubic-bezier(.2,.7,.2,1), filter .4s ease;
        }

        .cb-cinematic-card:hover .cb-poster-image {
          transform: scale(1.045);
          filter: saturate(1.08);
        }

        .cb-fire-frame {
          position: absolute;
          inset: 0;
          border-radius: 13px 13px 0 0;
          background: linear-gradient(
            110deg,
            transparent 20%,
            rgba(90, 230, 250, .1),
            transparent 80%
          );
          pointer-events: none;
          z-index: 2;
          opacity: .5;
        }

        .cb-quality-badge {
          color: #eaffff;
          border: 1px solid rgba(135, 240, 255, .38);
          background: linear-gradient(
            135deg,
            rgba(4, 80, 110, .95),
            rgba(5, 45, 68, .94)
          );
          box-shadow:
            0 3px 8px rgba(0, 0, 0, .35),
            inset 0 1px 0 rgba(255, 255, 255, .18);
          backdrop-filter: blur(8px);
        }

        .cb-view-button {
          border: 1px solid rgba(160, 245, 255, .45);
          background: linear-gradient(145deg, #12a9c5, #075878);
          box-shadow:
            0 4px 0 #03374d,
            0 8px 15px rgba(0, 0, 0, .35),
            inset 0 1px 0 rgba(255, 255, 255, .25);
        }

        .cb-card-details {
          background: linear-gradient(
            180deg,
            rgba(7, 54, 75, .95),
            rgba(4, 32, 49, .98)
          );
        }

        .cb-metadata-panel {
          border: 1px solid rgba(120, 220, 240, .12);
          background: linear-gradient(
            145deg,
            rgba(3, 35, 52, .9),
            rgba(5, 47, 65, .85)
          );
          box-shadow:
            inset 0 2px 5px rgba(0, 0, 0, .25),
            0 2px 5px rgba(0, 0, 0, .15);
        }

        .cb-print-color {
          color: #7eeaff;
        }

        .cb-episode-color {
          color: #85e8f5;
        }

        .cb-quality-color {
          color: #65dff5;
        }

        .cb-files-color {
          color: #9cc8dc;
        }

        .cb-year-font {
          color: #9ee9f5;
        }

        .cb-no-thumbnail {
          background:
            radial-gradient(circle at 50% 40%, rgba(25, 150, 180, .22), transparent 55%),
            linear-gradient(145deg, #073c52, #031e31);
        }

        .cb-placeholder-orb {
          position: absolute;
          width: 120px;
          height: 120px;
          border-radius: 50%;
          filter: blur(35px);
          opacity: .22;
          pointer-events: none;
        }

        .cb-orb-a {
          top: 10%;
          left: -35px;
          background: #0ed2e9;
        }

        .cb-orb-b {
          right: -40px;
          bottom: 5%;
          background: #087eaa;
        }

        .cb-loading-line > div {
          animation: cbPosterLoading 1.3s ease-in-out infinite;
        }

        @keyframes cbPosterLoading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(220%); }
        }

        @keyframes cbWatchlistShine {
          0% { transform: translateX(-130%); opacity: 0; }
          25% { opacity: 1; }
          100% { transform: translateX(130%); opacity: 0; }
        }

        .cb-watchlist-shine {
          background: linear-gradient(
            110deg,
            transparent 25%,
            rgba(255,255,255,.02) 40%,
            rgba(255,255,255,.24) 50%,
            rgba(255,255,255,.02) 60%,
            transparent 75%
          );
          transform: translateX(-130%);
          animation: none;
        }

        .cb-watchlist-button:hover .cb-watchlist-shine {
          animation: cbWatchlistShine 900ms ease-in-out;
        }

        .cb-bookmark-icon {
          transition: transform 300ms ease;
        }

        .cb-watchlist-button:hover .cb-bookmark-icon {
          transform: scale(1.15) rotate(-12deg);
        }

        .cb-plus-icon {
          transition: transform 350ms ease;
        }

        .cb-watchlist-button:hover .cb-plus-icon {
          transform: rotate(90deg) scale(1.15);
        }

        @keyframes cbWatchlistSuccess {
          0% {
            transform: scale(.94);
            box-shadow: 0 0 0 rgba(34,197,94,0);
          }
          55% {
            transform: scale(1.04);
            box-shadow: 0 0 22px rgba(34,197,94,.30);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 16px rgba(34,197,94,.18);
          }
        }

        .cb-watchlist-added {
          animation: cbWatchlistSuccess 650ms ease-out;
        }

        @keyframes cbCheckPop {
          0% {
            transform: scale(0) rotate(-35deg);
            opacity: 0;
          }
          70% {
            transform: scale(1.25) rotate(8deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0);
          }
        }

        .cb-check-icon {
          animation: cbCheckPop 450ms ease-out;
        }

        @keyframes cbWatchlistError {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }

        .cb-watchlist-error {
          animation: cbWatchlistError 300ms ease-in-out;
        }

        .cb-watchlist-button:focus-visible,
        .cb-cinematic-card:focus-visible {
          outline: 2px solid rgba(75, 225, 245, .9);
          outline-offset: 3px;
        }

        @media (max-width: 380px) {
          .cb-card-details {
            padding: 9px;
          }

          .cb-metadata-panel {
            padding: 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-poster-image,
          .cb-loading-line > div,
          .cb-watchlist-shine,
          .cb-bookmark-icon,
          .cb-watchlist-added,
          .cb-check-icon,
          .cb-watchlist-error {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </article>
  );
}
