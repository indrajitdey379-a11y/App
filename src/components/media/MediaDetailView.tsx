
"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  CalendarDays,
  Clock3,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Info,
  Play,
  Star,
  Tv,
  Sparkles,
  Clapperboard,
  Award,
  ChevronRight,
} from "lucide-react";

interface Props {
  title: string;
  type: "movie" | "series";
  year?: number | null;
}

interface Backdrop {
  url: string;
  width: number;
  height: number;
}

interface DetailsData {
  tmdbId: number;
  title: string;
  originalTitle: string | null;
  overview: string;
  tagline: string;
  poster: string | null;
  backdrop: string | null;
  backdrops: Backdrop[];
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
  data?: {
    tmdbId: number;
  } | null;
  message?: string;
}

interface DetailsResponse {
  success: boolean;
  data?: DetailsData;
  message?: string;
}

function formatDate(value: string | null): string {
  if (!value) return "Not Available";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function NotAvailable({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-8 text-center">
      <ImageIcon size={28} className="mx-auto text-gray-500" />
      <p className="mt-3 text-xs font-semibold text-gray-400">
        {label}: Not Available
      </p>
    </div>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-red-500/30">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-500">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-semibold leading-6 text-gray-100">
        {value || "Not Available"}
      </p>
    </div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-9">
      <div className="mb-5 flex items-center gap-3">
        <div className="h-9 w-1 rounded-full bg-gradient-to-b from-red-500 to-orange-400" />
        <div className="min-w-0">
          <h3 className="text-lg font-black uppercase tracking-wide text-white sm:text-xl">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-[11px] text-gray-500">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
}

function HeroBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-2 text-[10px] font-bold text-gray-200 backdrop-blur-md sm:text-xs">
      {children}
    </span>
  );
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

    async function loadTMDB() {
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
            detailsResult.message ||
              "TMDB details are unavailable."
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
      void loadTMDB();
    } else {
      setLoading(false);
      setFailed(true);
    }

    return () => controller.abort();
  }, [title, type, year]);

  const isSeries = type === "series";
  const MediaIcon = isSeries ? Tv : Film;

  if (loading) {
    return (
      <section className="mb-8 rounded-3xl border border-white/10 bg-[#101321] p-5">
        <div className="animate-pulse">
          <div className="mx-auto aspect-[2/3] w-56 rounded-2xl bg-white/10 sm:w-72" />
          <div className="mx-auto mt-6 h-8 w-3/4 rounded bg-white/10" />
          <div className="mx-auto mt-4 h-4 w-1/2 rounded bg-white/10" />
          <div className="mt-8 h-24 rounded-2xl bg-white/5" />
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="mb-8 rounded-3xl border border-white/10 bg-[#101321] p-6 text-center">
        <MediaIcon size={30} className="mx-auto text-red-400" />
        <h2 className="mt-3 text-lg font-extrabold text-white">
          TMDB Information
        </h2>
        <p className="mt-2 text-xs text-gray-400">
          {failed
            ? "TMDB title could not be matched."
            : "Information unavailable."}
        </p>
        <div className="mt-5">
          <NotAvailable label="TMDB information" />
        </div>
      </section>
    );
  }

  const tmdbType = isSeries ? "tv" : "movie";
  const tmdbUrl = `https://www.themoviedb.org/${tmdbType}/${data.tmdbId}`;

  return (
    <div className="mb-10 overflow-hidden text-white">

      {/* LARGE POSTER HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101321] shadow-2xl shadow-black/40">

        {data.backdrop && (
          <div className="pointer-events-none absolute inset-0">
            <img
              src={data.backdrop}
              alt=""
              className="h-full w-full object-cover opacity-20 blur-sm"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#080a12]/50 via-[#080a12]/85 to-[#080a12]" />
          </div>
        )}

        <div className="relative px-4 pb-7 pt-7 sm:px-8 sm:pb-9">

          {/* Verified Label */}
          <div className="mb-6 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-[10px] font-black tracking-[0.2em] text-red-300">
              <Sparkles size={13} />
              CHITROBARI FEATURED
            </span>
          </div>

          {/* BIG POSTER */}
          <div className="relative mx-auto w-full max-w-[290px] sm:max-w-[350px]">

            <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-red-600/30 via-purple-500/20 to-orange-400/20 blur-xl" />

            <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-[#171a25] shadow-2xl shadow-black/60">
              {data.poster ? (
                <img
                  src={data.poster}
                  alt={`${data.title} poster`}
                  loading="eager"
                  className="aspect-[2/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] flex-col items-center justify-center text-gray-500">
                  <ImageIcon size={45} />
                  <span className="mt-3 text-xs font-bold">
                    Poster Not Available
                  </span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent px-4 pb-4 pt-12">
                <div className="flex items-center justify-center gap-2">
                  <span className="rounded-full border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-black tracking-wider text-white backdrop-blur">
                    {isSeries ? "TV SERIES" : "MOVIE"}
                  </span>
                  <span className="rounded-full border border-red-400/40 bg-red-600/70 px-3 py-1.5 text-[10px] font-black tracking-wider text-white">
                    TMDB
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* TITLE BELOW POSTER */}
          <div className="mx-auto mt-8 max-w-3xl text-center">

            <h1 className="break-words bg-gradient-to-r from-white via-red-200 to-orange-300 bg-clip-text text-3xl font-black leading-tight tracking-tight text-transparent sm:text-5xl">
              {data.title}
            </h1>

            {data.releaseYear && (
              <p className="mt-3 text-sm font-black tracking-[0.3em] text-red-400">
                {data.releaseYear}
              </p>
            )}

            {data.tagline && (
              <p className="mx-auto mt-4 max-w-xl text-sm italic leading-6 text-gray-300 sm:text-base">
                “{data.tagline}”
              </p>
            )}

            {/* Rating and details */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <HeroBadge>
                <Star
                  size={14}
                  className="fill-yellow-400 text-yellow-400"
                />
                {typeof data.rating === "number"
                  ? `${data.rating.toFixed(1)} / 10`
                  : "Rating N/A"}
              </HeroBadge>

              <HeroBadge>
                <CalendarDays size={14} className="text-red-400" />
                {data.releaseYear || "Year N/A"}
              </HeroBadge>

              {data.runtime ? (
                <HeroBadge>
                  <Clock3 size={14} className="text-red-400" />
                  {data.runtime} min
                </HeroBadge>
              ) : null}

              <HeroBadge>
                <MediaIcon size={14} className="text-red-400" />
                {isSeries ? "Series" : "Film"}
              </HeroBadge>
            </div>

            {/* Genres */}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {data.genres.length > 0 ? (
                data.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-[11px] font-bold text-red-200"
                  >
                    {genre}
                  </span>
                ))
              ) : (
                <span className="text-xs text-gray-500">
                  Genre: Not Available
                </span>
              )}
            </div>

            {/* TMDB Button */}
            <a
              href={tmdbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-3.5 text-xs font-black tracking-wider text-white shadow-lg shadow-red-950/40 transition hover:-translate-y-0.5 hover:from-red-500 hover:to-orange-500"
            >
              VIEW ON TMDB
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* QUICK INFORMATION */}
      <section className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#111522] p-4 text-center">
          <Star size={19} className="mx-auto fill-yellow-400 text-yellow-400" />
          <p className="mt-2 text-lg font-black text-white">
            {data.rating !== null ? data.rating.toFixed(1) : "N/A"}
          </p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            TMDB Rating
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111522] p-4 text-center">
          <Award size={19} className="mx-auto text-red-400" />
          <p className="mt-2 text-lg font-black text-white">
            {data.voteCount.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            Total Votes
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111522] p-4 text-center">
          <Clock3 size={19} className="mx-auto text-red-400" />
          <p className="mt-2 text-lg font-black text-white">
            {data.runtime ? `${data.runtime}m` : "N/A"}
          </p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            Runtime
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111522] p-4 text-center">
          <CalendarDays size={19} className="mx-auto text-red-400" />
          <p className="mt-2 text-lg font-black text-white">
            {data.releaseYear || "N/A"}
          </p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            Release Year
          </p>
        </div>
      </section>

      {/* MOVIE INFORMATION */}
      {!isSeries && (
        <Section
          title="Movie Information"
          subtitle="Complete movie details"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem
              label="Release Date"
              value={formatDate(data.releaseDate)}
            />
            <InfoItem
              label="Original Title"
              value={data.originalTitle || "Not Available"}
            />
            <InfoItem
              label="TMDB Rating"
              value={
                data.rating !== null
                  ? `${data.rating.toFixed(1)} / 10`
                  : "Not Available"
              }
            />
            <InfoItem
              label="Total Votes"
              value={data.voteCount.toLocaleString("en-IN")}
            />
            <InfoItem
              label="Runtime"
              value={
                data.runtime
                  ? `${data.runtime} minutes`
                  : "Not Available"
              }
            />
            <InfoItem
              label="Status"
              value={data.status || "Not Available"}
            />
          </div>
        </Section>
      )}

      {/* SERIES INFORMATION */}
      {isSeries && (
        <Section
          title="Series Information"
          subtitle="Complete television series details"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem
              label="First Air Date"
              value={formatDate(data.releaseDate)}
            />
            <InfoItem
              label="Last Air Date"
              value={formatDate(data.lastAirDate)}
            />
            <InfoItem
              label="Original Series Name"
              value={data.originalTitle || "Not Available"}
            />
            <InfoItem
              label="Series Status"
              value={data.status || "Not Available"}
            />
            <InfoItem
              label="Episode Runtime"
              value={
                data.runtime
                  ? `${data.runtime} minutes`
                  : "Not Available"
              }
            />
            <InfoItem
              label="TMDB Rating"
              value={
                data.rating !== null
                  ? `${data.rating.toFixed(1)} / 10`
                  : "Not Available"
              }
            />
            <InfoItem
              label="Total Votes"
              value={data.voteCount.toLocaleString("en-IN")}
            />
          </div>
        </Section>
      )}

      {/* STORY */}
      <Section
        title={isSeries ? "Series Story" : "Movie Story"}
        subtitle="Synopsis and overview"
      >
        {data.overview ? (
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#141827] to-[#0c0f18] p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-red-400">
              <Clapperboard size={17} />
              <span className="text-[10px] font-black tracking-[0.2em]">
                STORYLINE
              </span>
            </div>

            <p className="whitespace-pre-line text-sm leading-7 text-gray-300 sm:text-[15px]">
              {data.overview}
            </p>
          </div>
        ) : (
          <NotAvailable label="Description" />
        )}
      </Section>

      {/* BACKDROP GALLERY */}
      <Section
        title="Backdrop Gallery"
        subtitle="Promotional artwork from TMDB"
      >
        {data.backdrops.length > 0 ? (
          <>
            <p className="mb-4 text-xs text-gray-500">
              {data.backdrops.length} backdrop images available
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {data.backdrops.slice(0, 15).map((image, index) => (
                <a
                  key={`${image.url}-${index}`}
                  href={image.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111522] transition hover:border-red-500/40"
                >
                  <div className="overflow-hidden">
                    <img
                      src={image.url}
                      alt={`${data.title} backdrop ${index + 1}`}
                      loading="lazy"
                      className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex items-center justify-between px-4 py-3">
                    <p className="text-xs font-bold text-gray-300">
                      Backdrop {index + 1}
                    </p>
                    <ExternalLink
                      size={14}
                      className="text-gray-500 transition group-hover:text-red-400"
                    />
                  </div>
                </a>
              ))}
            </div>
          </>
        ) : (
          <NotAvailable label="TMDB backdrops" />
        )}
      </Section>

      {/* TRAILER */}
      <Section
        title="Official Trailer"
        subtitle="Watch the official video"
      >
        {data.trailer ? (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111522]">
            <div className="aspect-video bg-black">
              <iframe
                src={data.trailer.embedUrl}
                title={data.trailer.name || "Official Trailer"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <div className="p-4">
              <p className="text-sm font-bold text-white">
                {data.trailer.name || "Official Trailer"}
              </p>

              <a
                href={data.trailer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-black text-white transition hover:bg-red-500"
              >
                <Play size={14} fill="currentColor" />
                WATCH ON YOUTUBE
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        ) : (
          <NotAvailable label="Official trailer" />
        )}
      </Section>

      {/* FOOTER NOTE */}
      <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-start gap-3">
          <Info
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div>
            <h4 className="text-xs font-extrabold text-gray-200">
              ABOUT THIS INFORMATION
            </h4>
            <p className="mt-2 text-[11px] leading-6 text-gray-500">
              Movie and series metadata, ratings and artwork are
              provided by TMDB. Backdrop images are promotional
              artwork and are not actual movie screenshots.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/10 pt-4 text-[9px] font-black tracking-[0.3em] text-gray-600">
          <Sparkles size={12} />
          CHITROBARI ENTERTAINMENT
        </div>
      </div>
    </div>
  );
}
