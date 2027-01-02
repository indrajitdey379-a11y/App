
import {
  Film,
  Tv,
  CalendarDays,
  ImageOff,
  Sparkles,
} from "lucide-react";

import type { MediaDetails } from "../../lib/android-detail-api";

interface Props {
  media: MediaDetails;
}

function getImageUrl(path?: string | null, size = "w500") {
  if (!path) return null;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `https://image.tmdb.org/t/p/${size}${path.startsWith("/") ? path : `/${path}`}`;
}

export default function MediaMetadataHeader({ media }: Props) {
  const isSeries = media.type === "series";
  const poster = getImageUrl(media.posterPath, "w500");
  const backdrop = getImageUrl(media.backdropPath, "w1280");

  return (
    <section className="cb-metadata-header mb-7 overflow-hidden rounded-2xl border border-cyan-200/20 bg-gradient-to-b from-[#0a3d53] via-[#062b40] to-[#031d30]">
      {backdrop ? (
        <div className="cb-metadata-backdrop relative h-40 overflow-hidden sm:h-56">
          <img
            src={backdrop}
            alt={`${media.title} backdrop`}
            className="h-full w-full object-cover"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#031d30] via-[#031d30]/55 to-[#031d30]/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031d30]/35 via-transparent to-[#031d30]/35" />

          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/50 to-transparent" />
        </div>
      ) : null}

      <div
        className={`relative flex flex-col gap-5 p-4 sm:flex-row sm:items-start sm:p-6 ${
          backdrop ? "-mt-16" : ""
        }`}
      >
        <div className="cb-metadata-poster relative z-10 mx-auto w-32 shrink-0 overflow-hidden rounded-xl border border-cyan-200/30 bg-[#06283b] sm:mx-0 sm:w-40">
          {poster ? (
            <img
              src={poster}
              alt={`${media.title} poster`}
              className="aspect-[2/3] w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex aspect-[2/3] flex-col items-center justify-center gap-2 text-cyan-100/40">
              <ImageOff size={30} />
              <span className="text-[10px]">Poster unavailable</span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 border border-white/10" />
        </div>

        <div className="min-w-0 flex-1 pt-1 text-center sm:pt-16 sm:text-left">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="cb-media-type inline-flex items-center gap-1.5 rounded-full border border-cyan-200/25 bg-cyan-300/10 px-3 py-1.5 text-[9px] font-black tracking-wider text-cyan-200">
              {isSeries ? <Tv size={12} /> : <Film size={12} />}
              {isSeries ? "WEB SERIES" : "MOVIE"}
            </span>

            {media.year ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-100/15 bg-[#062b40]/90 px-3 py-1.5 text-[10px] font-bold text-cyan-50/80">
                <CalendarDays size={12} />
                {media.year}
              </span>
            ) : null}
          </div>

          <h1 className="break-words text-2xl font-black leading-tight text-white sm:text-3xl">
            {media.title}
          </h1>

          {media.tmdbId ? (
            <p className="mt-2 text-[10px] font-bold tracking-[0.18em] text-cyan-100/40">
              TMDB ID: {media.tmdbId}
            </p>
          ) : null}

          {media.overview?.trim() ? (
            <div className="cb-overview-panel mt-4 rounded-xl border border-cyan-200/10 bg-[#031e30]/65 p-3 sm:p-4">
              <h2 className="mb-2 flex items-center justify-center gap-2 text-[10px] font-black tracking-[0.2em] text-cyan-300 sm:justify-start">
                <Sparkles size={12} />
                OVERVIEW
              </h2>

              <p className="text-left text-xs leading-6 text-cyan-50/75 sm:text-sm">
                {media.overview}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-xs text-cyan-100/40">
              Description is not available.
            </p>
          )}
        </div>
      </div>

      <style>{`
        .cb-metadata-header {
          box-shadow:
            0 7px 0 rgba(0, 12, 22, .5),
            0 15px 28px rgba(0, 0, 0, .28),
            inset 0 1px 0 rgba(255,255,255,.12);
        }

        .cb-metadata-poster {
          box-shadow:
            0 7px 0 rgba(0, 12, 22, .55),
            0 13px 22px rgba(0, 0, 0, .35),
            inset 0 1px 0 rgba(255,255,255,.16);
          transition: transform .3s ease, box-shadow .3s ease;
        }

        .cb-metadata-poster:hover {
          transform: translateY(-3px);
          box-shadow:
            0 9px 0 rgba(0, 12, 22, .5),
            0 18px 26px rgba(0, 0, 0, .38),
            0 0 15px rgba(34, 211, 238, .12);
        }

        .cb-media-type {
          box-shadow:
            0 3px 0 rgba(0, 12, 22, .4),
            inset 0 1px 0 rgba(255,255,255,.12);
        }

        .cb-overview-panel {
          box-shadow:
            inset 0 2px 5px rgba(0, 0, 0, .2),
            0 3px 8px rgba(0, 0, 0, .12);
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-metadata-poster {
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}
