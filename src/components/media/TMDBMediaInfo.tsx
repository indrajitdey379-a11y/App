
"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Star,
  Film,
  Clapperboard,
  Tags,
  Image as ImageIcon,
  Info,
  ExternalLink,
} from "lucide-react";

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

function NotAvailable({
  label,
}: {
  label: string;
}) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 bg-white/[0.025] px-4 py-5 text-center">
      <ImageIcon size={24} className="text-slate-600" />
      <span className="text-xs font-semibold text-slate-500">
        {label}: Not Available
      </span>
    </div>
  );
}

function SectionTitle({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="mb-4">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">
        {eyebrow}
      </p>
      <h3 className="mt-1 text-lg font-extrabold text-white sm:text-xl">
        {title}
      </h3>
    </div>
  );
}

export default function TMDBMediaInfo({
  title,
  type,
  year,
}: TMDBMediaInfoProps) {
  const [data, setData] = useState<TMDBData | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTMDB() {
      setLoading(true);
      setFailed(false);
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

        const result =
          (await response.json()) as TMDBResponse;

        if (!response.ok) {
          throw new Error(
            result.message || "TMDB request failed."
          );
        }

        if (result.success && result.found && result.data) {
          setData(result.data);
        } else {
          setFailed(true);
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          console.error("[ChitroBari TMDB]", error);
          setFailed(true);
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
      setFailed(true);
    }

    return () => controller.abort();
  }, [title, type, year]);

  const Icon = type === "series" ? Clapperboard : Film;
  const genreMap =
    type === "series" ? SERIES_GENRES : MOVIE_GENRES;

  const genres = (data?.genreIds || [])
    .map((id) => genreMap[id])
    .filter((genre): genre is string => Boolean(genre));

  if (loading) {
    return (
      <section className="mb-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1821] p-5">
        <div className="animate-pulse">
          <div className="h-5 w-36 rounded bg-white/10" />
          <div className="mt-5 grid grid-cols-[110px_1fr] gap-4 sm:grid-cols-[170px_1fr]">
            <div className="aspect-[2/3] rounded-xl bg-white/10" />
            <div className="space-y-3 pt-2">
              <div className="h-7 w-4/5 rounded bg-white/10" />
              <div className="h-4 w-2/3 rounded bg-white/10" />
              <div className="h-4 w-full rounded bg-white/10" />
              <div className="h-4 w-5/6 rounded bg-white/10" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="mb-7 rounded-2xl border border-white/[0.08] bg-[#0c1821] p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.05] text-slate-400">
            <Icon size={22} />
          </div>
          <div>
            <h2 className="font-bold text-white">
              TMDB Information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {failed
                ? "Movie or series information is not available."
                : "No information found."}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <NotAvailable label="TMDB details" />
        </div>
      </section>
    );
  }

  return (
    <div className="mb-8 space-y-6">
      {/* TMDB Hero */}
      <section className="relative isolate overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b1720]">
        {data.backdrop && (
          <img
            src={data.backdrop}
            alt={`${data.title} backdrop`}
            className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35"
          />
        )}

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071018] via-[#071018]/95 to-[#071018]/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071018] via-transparent to-[#071018]/30" />

        <div className="grid gap-5 p-4 sm:grid-cols-[180px_1fr] sm:items-end sm:gap-7 sm:p-7">
          {/* Poster */}
          <div className="mx-auto w-36 sm:mx-0 sm:w-full">
            {data.poster ? (
              <img
                src={data.poster}
                alt={`${data.title} poster`}
                loading="lazy"
                className="aspect-[2/3] w-full rounded-xl border border-white/15 object-cover shadow-2xl"
              />
            ) : (
              <div className="flex aspect-[2/3] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/15 bg-black/30 text-slate-500">
                <Icon size={38} />
                <span className="text-xs font-bold">
                  Not Available
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-200">
              <Icon size={13} />
              TMDB {type === "series" ? "Series" : "Movie"}
            </div>

            <h2 className="mt-4 break-words text-2xl font-black leading-tight text-white sm:text-4xl">
              {data.title}
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {data.releaseYear && (
                <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs font-semibold text-slate-200">
                  <CalendarDays
                    size={14}
                    className="text-emerald-300"
                  />
                  {data.releaseYear}
                </span>
              )}

              {typeof data.rating === "number" && (
                <span className="inline-flex items-center gap-2 rounded-lg border border-yellow-400/20 bg-yellow-400/10 px-3 py-2 text-xs font-bold text-yellow-300">
                  <Star size={14} fill="currentColor" />
                  {data.rating.toFixed(1)} / 10
                </span>
              )}

              <a
                href={`https://www.themoviedb.org/${type === "series" ? "tv" : "movie"}/${data.tmdbId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-emerald-300/30 hover:text-white"
              >
                TMDB Page
                <ExternalLink size={13} />
              </a>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
                <Tags
                  size={15}
                  className="text-emerald-300"
                />
                Genres
              </div>

              {genres.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] px-3 py-1.5 text-xs font-semibold text-emerald-100"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Not Available
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0c1821] p-4 sm:p-6">
        <SectionTitle
          eyebrow="Movie / Series Information"
          title="About This Title"
        />

        {data.description ? (
          <p className="text-sm leading-7 text-slate-300 sm:text-[15px]">
            {data.description}
          </p>
        ) : (
          <NotAvailable label="Description" />
        )}
      </section>

      {/* Screenshots */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0c1821] p-4 sm:p-6">
        <SectionTitle
          eyebrow="Visual Gallery"
          title="ScreenShots"
        />

        <NotAvailable label="Screenshots" />
        <p className="mt-3 text-[11px] leading-5 text-slate-500">
          Actual movie screenshots will appear here when a
          screenshot source is available.
        </p>
      </section>

      {/* Backdrop */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0c1821] p-4 sm:p-6">
        <SectionTitle
          eyebrow="TMDB Artwork"
          title="Backdrop Gallery"
        />

        {data.backdrop ? (
          <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
            <img
              src={data.backdrop}
              alt={`${data.title} backdrop artwork`}
              loading="lazy"
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        ) : (
          <NotAvailable label="Backdrop gallery" />
        )}
      </section>

      {/* TMDB reference */}
      <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
        <Info
          size={17}
          className="mt-0.5 shrink-0 text-emerald-300"
        />
        <p className="text-[11px] leading-5 text-slate-500">
          Movie and series metadata and artwork are provided
          through TMDB. Artwork availability depends on the
          information available for each title.
        </p>
      </div>
    </div>
  );
}
