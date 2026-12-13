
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
    <div className="border border-dashed border-[#444444] bg-[#0b0b0b] px-4 py-7 text-center">
      <ImageIcon
        size={25}
        className="mx-auto text-[#777777]"
      />
      <p className="mt-2 text-xs font-semibold text-[#999999]">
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
    <div className="border-b border-[#303030] py-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#888888]">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold leading-6 text-white">
        {value || "Not Available"}
      </p>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-7">
      <h3 className="border-b-2 border-[#333333] pb-3 text-lg font-extrabold uppercase tracking-wide text-[#ff2929] sm:text-xl">
        {title}
      </h3>
      <div className="pt-4">{children}</div>
    </section>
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
      <section className="mb-7 bg-black py-6">
        <div className="animate-pulse">
          <div className="h-7 w-48 bg-[#252525]" />
          <div className="mt-5 grid grid-cols-[110px_1fr] gap-4 sm:grid-cols-[170px_1fr]">
            <div className="aspect-[2/3] bg-[#202020]" />
            <div className="space-y-3 pt-2">
              <div className="h-6 w-4/5 bg-[#252525]" />
              <div className="h-4 w-2/3 bg-[#252525]" />
              <div className="h-4 w-full bg-[#252525]" />
              <div className="h-4 w-5/6 bg-[#252525]" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="mb-7 border-y border-[#333333] bg-black py-6">
        <div className="flex items-center justify-center gap-3">
          <MediaIcon size={24} className="text-[#ff2929]" />
          <div>
            <h2 className="font-extrabold text-white">
              TMDB Information
            </h2>
            <p className="mt-1 text-xs text-[#999999]">
              {failed
                ? "TMDB title could not be matched."
                : "Information unavailable."}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <NotAvailable label="TMDB information" />
        </div>
      </section>
    );
  }

  const tmdbType = isSeries ? "tv" : "movie";
  const tmdbUrl = `https://www.themoviedb.org/${tmdbType}/${data.tmdbId}`;

  return (
    <div className="mb-8 bg-black text-white">
      {/* Main TMDB information */}
      <section className="border-y border-[#333333] py-5">
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-2 border border-[#444444] px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider text-white">
            <MediaIcon size={14} className="text-[#ff2929]" />
            {isSeries ? "TV Series" : "Movie"}
          </span>

          <span className="border border-[#444444] px-3 py-2 text-[11px] font-bold text-[#cccccc]">
            TMDB VERIFIED TITLE
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-[190px_1fr]">
          <div className="mx-auto w-40 sm:mx-0 sm:w-full">
            {data.poster ? (
              <img
                src={data.poster}
                alt={`${data.title} poster`}
                loading="lazy"
                className="aspect-[2/3] w-full border border-[#444444] object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] flex-col items-center justify-center border border-dashed border-[#444444] bg-[#0b0b0b] text-[#888888]">
                <ImageIcon size={35} />
                <span className="mt-3 text-xs font-bold">
                  Poster Not Available
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h2 className="break-words text-center text-2xl font-black leading-tight sm:text-left sm:text-3xl">
              {data.title}
              {data.releaseYear ? ` (${data.releaseYear})` : ""}
            </h2>

            {data.tagline && (
              <p className="mt-3 text-center text-sm italic text-[#bbbbbb] sm:text-left">
                {data.tagline}
              </p>
            )}

            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-2 border border-[#333333] px-3 py-2 text-xs font-bold text-[#dddddd]">
                <Star
                  size={14}
                  className="text-yellow-400"
                  fill="currentColor"
                />
                {typeof data.rating === "number"
                  ? `${data.rating.toFixed(1)} / 10`
                  : "Rating N/A"}
              </span>

              <span className="inline-flex items-center gap-2 border border-[#333333] px-3 py-2 text-xs font-bold text-[#dddddd]">
                <CalendarDays
                  size={14}
                  className="text-[#ff2929]"
                />
                {data.releaseYear || "Year N/A"}
              </span>

              {data.runtime ? (
                <span className="inline-flex items-center gap-2 border border-[#333333] px-3 py-2 text-xs font-bold text-[#dddddd]">
                  <Clock3 size={14} className="text-[#ff2929]" />
                  {data.runtime} min
                </span>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              {data.genres.length > 0 ? (
                data.genres.map((genre) => (
                  <span
                    key={genre}
                    className="border border-[#713030] bg-[#210b0b] px-3 py-1.5 text-xs font-semibold text-[#ffb4b4]"
                  >
                    {genre}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#999999]">
                  Genre: Not Available
                </span>
              )}
            </div>

            <div className="mt-5 text-center sm:text-left">
              <a
                href={tmdbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#d71920] px-4 py-3 text-xs font-extrabold text-white transition hover:bg-[#f02028]"
              >
                VIEW ON TMDB
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Movie information */}
      {!isSeries && (
        <Section title="Movie Information">
          <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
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

      {/* Series information */}
      {isSeries && (
        <Section title="Series Information">
          <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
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

      {/* Description */}
      <Section title={isSeries ? "Series Story" : "Movie Story"}>
        {data.overview ? (
          <p className="whitespace-pre-line text-sm leading-7 text-[#cccccc] sm:text-[15px]">
            {data.overview}
          </p>
        ) : (
          <NotAvailable label="Description" />
        )}
      </Section>

      {/* TMDB Backdrops only - no separate visual gallery */}
      <Section title="TMDB Backdrop Gallery">
        {data.backdrops.length > 0 ? (
          <>
            <p className="mb-4 text-xs text-[#999999]">
              {data.backdrops.length} backdrop images from TMDB
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {data.backdrops.slice(0, 15).map((image, index) => (
                <a
                  key={`${image.url}-${index}`}
                  href={image.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden border border-[#333333] bg-[#101010]"
                >
                  <img
                    src={image.url}
                    alt={`${data.title} backdrop ${index + 1}`}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.025]"
                  />
                  <p className="border-t border-[#303030] px-3 py-2 text-xs font-semibold text-[#aaaaaa]">
                    Backdrop {index + 1}
                  </p>
                </a>
              ))}
            </div>
          </>
        ) : (
          <NotAvailable label="TMDB backdrops" />
        )}
      </Section>

      {/* Trailer */}
      <Section title="Official Trailer">
        {data.trailer ? (
          <div>
            <div className="aspect-video overflow-hidden border border-[#333333] bg-[#080808]">
              <iframe
                src={data.trailer.embedUrl}
                title={data.trailer.name || "Official Trailer"}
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
              className="mt-3 inline-flex items-center gap-2 bg-[#d71920] px-4 py-3 text-xs font-extrabold text-white hover:bg-[#f02028]"
            >
              <Play size={14} fill="currentColor" />
              WATCH TRAILER ON YOUTUBE
              <ExternalLink size={12} />
            </a>
          </div>
        ) : (
          <NotAvailable label="Official trailer" />
        )}
      </Section>

      <div className="mt-7 flex items-start gap-3 border-y border-[#303030] py-4">
        <Info
          size={17}
          className="mt-0.5 shrink-0 text-[#ff2929]"
        />
        <p className="text-[11px] leading-6 text-[#888888]">
          Movie and series metadata, ratings and artwork are
          provided by TMDB. Backdrop images are promotional
          artwork and are not actual movie screenshots.
        </p>
      </div>
    </div>
  );
}
