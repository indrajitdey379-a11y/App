
"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Star,
  Film,
  Clapperboard,
  Image as ImageIcon,
  ExternalLink,
  Clock3,
  Play,
  Tv,
  Info,
} from "lucide-react";

interface Props {
  title: string;
  type: "movie" | "series";
  year?: number | null;
}

interface SearchData {
  tmdbId: number;
  title: string;
  poster: string | null;
  backdrop: string | null;
  description: string;
  releaseYear: number | null;
  rating: number | null;
}

interface DetailsData {
  tmdbId: number;
  title: string;
  originalTitle: string | null;
  overview: string;
  tagline: string;
  poster: string | null;
  backdrop: string | null;
  backdrops: {
    url: string;
    width: number;
    height: number;
  }[];
  releaseDate: string | null;
  releaseYear: number | null;
  lastAirDate: string | null;
  status: string | null;
  runtime: number | null;
  rating: number | null;
  voteCount: number;
  genres: string[];
  trailer: {
    name: string;
    key: string;
    url: string;
    embedUrl: string;
  } | null;
}

interface SearchResponse {
  success: boolean;
  found?: boolean;
  data?: SearchData | null;
  message?: string;
}

interface DetailsResponse {
  success: boolean;
  data?: DetailsData;
  message?: string;
}

function NotAvailable({ label }: { label: string }) {
  return (
    <div className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 bg-white/[0.025] p-4 text-center">
      <ImageIcon size={23} className="text-slate-600" />
      <span className="text-xs font-semibold text-slate-500">
        {label}: Not Available
      </span>
    </div>
  );
}

function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0c1821] p-4 sm:p-6">
      <div className="mb-4">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">
          {eyebrow}
        </p>
        <h3 className="mt-1 text-lg font-extrabold text-white sm:text-xl">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

function formatDate(date: string | null) {
  if (!date) return "Not Available";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function TMDBMediaInfo({
  title,
  type,
  year,
}: Props) {
  const [data, setData] = useState<DetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setFailed(false);
      setData(null);

      try {
        const searchParams = new URLSearchParams({
          q: title,
          type,
        });

        if (year) {
          searchParams.set("year", String(year));
        }

        const searchResponse = await fetch(
          `/api/tmdb/poster?${searchParams.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const searchResult =
          (await searchResponse.json()) as SearchResponse;

        if (
          !searchResponse.ok ||
          !searchResult.success ||
          !searchResult.found ||
          !searchResult.data?.tmdbId
        ) {
          throw new Error("TMDB title not found.");
        }

        const detailsParams = new URLSearchParams({
          id: String(searchResult.data.tmdbId),
          type,
        });

        const detailsResponse = await fetch(
          `/api/tmdb/details?${detailsParams.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const detailsResult =
          (await detailsResponse.json()) as DetailsResponse;

        if (
          !detailsResponse.ok ||
          !detailsResult.success ||
          !detailsResult.data
        ) {
          throw new Error(
            detailsResult.message || "TMDB details unavailable."
          );
        }

        setData(detailsResult.data);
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
      load();
    } else {
      setLoading(false);
      setFailed(true);
    }

    return () => controller.abort();
  }, [title, type, year]);

  const Icon = type === "series" ? Clapperboard : Film;

  if (loading) {
    return (
      <section className="mb-7 rounded-2xl border border-white/[0.08] bg-[#0c1821] p-5">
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
      <section className="mb-7 rounded-2xl border border-white/[0.08] bg-[#0c1821] p-5">
        <div className="flex items-center gap-3">
          <Icon size={23} className="text-slate-400" />
          <div>
            <h2 className="font-bold text-white">
              TMDB Information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {failed
                ? "TMDB information could not be found."
                : "Information unavailable."}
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
      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b1720]">
        {data.backdrop && (
          <img
            src={data.backdrop}
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35"
          />
        )}

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071018] via-[#071018]/95 to-[#071018]/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071018] via-transparent to-[#071018]/30" />

        <div className="grid gap-5 p-4 sm:grid-cols-[180px_1fr] sm:items-end sm:gap-7 sm:p-7">
          <div className="mx-auto w-36 sm:mx-0 sm:w-full">
            {data.poster ? (
              <img
                src={data.poster}
                alt={`${data.title} poster`}
                loading="lazy"
                className="aspect-[2/3] w-full rounded-xl border border-white/15 object-cover shadow-2xl"
              />
            ) : (
              <div className="flex aspect-[2/3] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/15 bg-black/30 text-slate-500">
                <Icon size={38} />
                <span className="text-xs font-bold">
                  Not Available
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-200">
              <Icon size={13} />
              TMDB {type === "series" ? "Series" : "Movie"}
            </div>

            <h2 className="mt-4 break-words text-2xl font-black leading-tight text-white sm:text-4xl">
              {data.title}
            </h2>

            {data.tagline && (
              <p className="mt-2 text-sm italic text-slate-300">
                {data.tagline}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs font-semibold text-slate-200">
                <CalendarDays size={14} className="text-emerald-300" />
                {data.releaseYear || "Year N/A"}
              </span>

              <span className="inline-flex items-center gap-2 rounded-lg border border-yellow-400/20 bg-yellow-400/10 px-3 py-2 text-xs font-bold text-yellow-300">
                <Star size={14} fill="currentColor" />
                {typeof data.rating === "number"
                  ? `${data.rating.toFixed(1)} / 10`
                  : "Rating N/A"}
              </span>

              {data.runtime ? (
                <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-slate-200">
                  <Clock3 size={14} />
                  {data.runtime} min
                </span>
              ) : null}

              {data.status && (
                <span className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-slate-200">
                  {data.status}
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {data.genres.length ? (
                data.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] px-3 py-1.5 text-xs font-semibold text-emerald-100"
                  >
                    {genre}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">
                  Genre: Not Available
                </span>
              )}
            </div>

            <a
              href={`https://www.themoviedb.org/${type === "series" ? "tv" : "movie"}/${data.tmdbId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              View on TMDB <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </section>

      {/* Release Information */}
      <Section eyebrow="Release Information" title="Release Details">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-white/[0.035] p-4">
            <p className="text-xs text-slate-500">Release Date</p>
            <p className="mt-2 text-sm font-bold text-white">
              {formatDate(data.releaseDate)}
            </p>
          </div>

          {type === "series" && (
            <div className="rounded-xl bg-white/[0.035] p-4">
              <p className="text-xs text-slate-500">Last Air Date</p>
              <p className="mt-2 text-sm font-bold text-white">
                {formatDate(data.lastAirDate)}
              </p>
            </div>
          )}

          <div className="rounded-xl bg-white/[0.035] p-4">
            <p className="text-xs text-slate-500">Original Title</p>
            <p className="mt-2 break-words text-sm font-bold text-white">
              {data.originalTitle || "Not Available"}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.035] p-4">
            <p className="text-xs text-slate-500">TMDB Votes</p>
            <p className="mt-2 text-sm font-bold text-white">
              {data.voteCount.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </Section>

      {/* Description */}
      <Section eyebrow="Story & Overview" title="About This Title">
        {data.overview ? (
          <p className="text-sm leading-7 text-slate-300 sm:text-[15px]">
            {data.overview}
          </p>
        ) : (
          <NotAvailable label="Description" />
        )}
      </Section>

      {/* Actual Screenshots */}
      <Section eyebrow="Visual Gallery" title="ScreenShots">
        <NotAvailable label="Actual screenshots" />
        <p className="mt-3 text-[11px] leading-5 text-slate-500">
          TMDB backdrop images are displayed separately below.
          They are not labelled as actual movie screenshots.
        </p>
      </Section>

      {/* Backdrop Gallery */}
      <Section eyebrow="TMDB Artwork" title="Backdrop Gallery">
        {data.backdrops.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.backdrops.map((image, index) => (
              <a
                key={`${image.url}-${index}`}
                href={image.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-xl border border-white/10 bg-black"
              >
                <img
                  src={image.url}
                  alt={`${data.title} backdrop ${index + 1}`}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </a>
            ))}
          </div>
        ) : (
          <NotAvailable label="Backdrop gallery" />
        )}
      </Section>

      {/* YouTube Trailer */}
      <Section eyebrow="Watch Preview" title="Official Trailer">
        {data.trailer ? (
          <div className="space-y-3">
            <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-black">
              <iframe
                src={data.trailer.embedUrl}
                title={data.trailer.name || "YouTube Trailer"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <a
              href={data.trailer.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-500"
            >
              <Play size={15} fill="currentColor" />
              Watch on YouTube
              <ExternalLink size={13} />
            </a>
          </div>
        ) : (
          <NotAvailable label="YouTube trailer" />
        )}
      </Section>

      <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
        <Info size={17} className="mt-0.5 shrink-0 text-emerald-300" />
        <p className="text-[11px] leading-5 text-slate-500">
          Movie and series information, ratings and artwork are
          provided by TMDB. Trailer availability depends on
          YouTube and TMDB records.
        </p>
      </div>
    </div>
  );
}
