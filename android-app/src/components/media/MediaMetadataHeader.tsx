import { Film, Tv, CalendarDays, ImageOff } from "lucide-react";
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
    <section className="mb-7 overflow-hidden rounded-2xl border border-white/10 bg-[#111522]">
      {backdrop ? (
        <div className="relative h-40 overflow-hidden sm:h-56">
          <img
            src={backdrop}
            alt={`${media.title} backdrop`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111522] via-black/35 to-black/10" />
        </div>
      ) : null}

      <div className={`relative flex flex-col gap-5 p-4 sm:flex-row sm:items-start sm:p-6 ${backdrop ? "-mt-16" : ""}`}>
        <div className="relative z-10 mx-auto w-32 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#202433] shadow-xl sm:mx-0 sm:w-40">
          {poster ? (
            <img
              src={poster}
              alt={`${media.title} poster`}
              className="aspect-[2/3] w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex aspect-[2/3] flex-col items-center justify-center gap-2 text-gray-500">
              <ImageOff size={30} />
              <span className="text-[10px]">Poster unavailable</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pt-1 text-center sm:pt-16 sm:text-left">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-[9px] font-black tracking-wider text-red-300">
              {isSeries ? <Tv size={12} /> : <Film size={12} />}
              {isSeries ? "WEB SERIES" : "MOVIE"}
            </span>

            {media.year ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-gray-300">
                <CalendarDays size={12} />
                {media.year}
              </span>
            ) : null}
          </div>

          <h1 className="break-words text-2xl font-black leading-tight text-white sm:text-3xl">
            {media.title}
          </h1>

          {media.tmdbId ? (
            <p className="mt-2 text-[10px] font-bold tracking-[0.18em] text-gray-500">
              TMDB ID: {media.tmdbId}
            </p>
          ) : null}

          {media.overview?.trim() ? (
            <div className="mt-4">
              <h2 className="mb-2 text-[10px] font-black tracking-[0.2em] text-red-300">
                OVERVIEW
              </h2>

              <p className="text-left text-xs leading-6 text-gray-300 sm:text-sm">
                {media.overview}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-xs text-gray-500">
              Description is not available.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
