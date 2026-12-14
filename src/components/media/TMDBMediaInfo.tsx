
"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Award,
  CalendarDays,
  Check,
  Clock3,
  Clapperboard,
  ExternalLink,
  Film,
  Globe2,
  Image as ImageIcon,
  Info,
  Languages,
  Link2,
  Play,
  Share2,
  Star,
  Tv,
  Users,
  Video,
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

interface CastMember {
  id: number;
  name: string;
  originalName?: string;
  character: string;
  department?: string;
  profile: string | null;
}

interface CrewMember {
  id: number;
  name: string;
  job: string;
  department?: string;
  profile: string | null;
}

interface SimilarItem {
  id: number;
  title: string;
  releaseYear: number | null;
  poster: string | null;
  backdrop: string | null;
  rating: number | null;
  overview: string;
}

interface SpokenLanguage {
  code: string;
  name: string;
  nativeName: string;
}

interface ProductionCountry {
  code: string;
  name: string;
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

  cast?: CastMember[];
  crew?: CrewMember[];
  similar?: SimilarItem[];
  spokenLanguages?: SpokenLanguage[];
  originalLanguage?: string | null;
  productionCountries?: ProductionCountry[];
  audioSubtitleNote?: string;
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
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center">
      <ImageIcon size={27} className="mx-auto text-gray-600" />
      <p className="mt-3 text-xs font-semibold text-gray-500">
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
    <div className="border-b border-white/[0.07] py-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold leading-6 text-gray-200">
        {value || "Not Available"}
      </p>
    </div>
  );
}

function Section({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-black text-white sm:text-xl">
            {title}
          </h3>

          {subtitle && (
            <p className="mt-1 text-[10px] font-medium text-gray-500 sm:text-xs">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
}

function PersonCard({
  name,
  role,
  image,
}: {
  name: string;
  role: string;
  image: string | null;
}) {
  return (
    <div className="group min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#121522] transition duration-300 hover:-translate-y-1 hover:border-red-500/30">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#1b2030]">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-600">
            <Users size={34} />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />
      </div>

      <div className="p-3">
        <h4 className="truncate text-xs font-black text-white sm:text-sm">
          {name}
        </h4>

        <p className="mt-1 line-clamp-2 min-h-7 text-[10px] leading-4 text-gray-500">
          {role || "Not Available"}
        </p>
      </div>
    </div>
  );
}

function SimilarCard({
  item,
  type,
}: {
  item: SimilarItem;
  type: "movie" | "series";
}) {
  const tmdbType = type === "series" ? "tv" : "movie";

  const tmdbUrl =
    `https://www.themoviedb.org/${tmdbType}/${item.id}`;

  return (
    <a
      href={tmdbUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#121522] transition duration-300 hover:-translate-y-1 hover:border-red-500/40"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-[#1b2030]">
        {item.poster ? (
          <img
            src={item.poster}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-600">
            <Film size={32} />
          </div>
        )}

        {item.rating !== null && (
          <div className="absolute left-2 top-2 flex items-center gap-1 rounded-lg border border-white/10 bg-black/75 px-2 py-1 text-[10px] font-black text-yellow-400 backdrop-blur">
            <Star size={11} fill="currentColor" />
            {item.rating.toFixed(1)}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      <div className="p-3">
        <h4 className="line-clamp-2 min-h-9 text-xs font-black leading-5 text-white sm:text-sm">
          {item.title}
        </h4>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[10px] text-gray-500">
            {item.releaseYear || "Year N/A"}
          </span>

          <ExternalLink
            size={12}
            className="shrink-0 text-gray-500 transition group-hover:text-red-400"
          />
        </div>
      </div>
    </a>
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
  const [shareCopied, setShareCopied] = useState(false);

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

  async function handleShare() {
    const shareData = {
      title: data?.title || title,
      text: `Watch ${data?.title || title} on ChitroBari`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          shareData.url
        );

        setShareCopied(true);
        window.setTimeout(
          () => setShareCopied(false),
          2500
        );

        return;
      }

      const temporaryInput =
        document.createElement("textarea");

      temporaryInput.value = shareData.url;
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";

      document.body.appendChild(temporaryInput);
      temporaryInput.select();

      const copied =
        document.execCommand("copy");

      document.body.removeChild(temporaryInput);

      if (copied) {
        setShareCopied(true);
        window.setTimeout(
          () => setShareCopied(false),
          2500
        );
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        return;
      }

      console.error(
        "[ChitroBari Share]",
        error
      );
    }
  }

  const isSeries = type === "series";
  const MediaIcon = isSeries ? Tv : Film;

  if (loading) {
    return (
      <section className="mb-8 rounded-3xl border border-white/10 bg-[#10131d] p-5">
        <div className="animate-pulse">
          <div className="mx-auto h-7 w-48 rounded bg-white/10" />

          <div className="mx-auto mt-6 max-w-md">
            <div className="aspect-[2/3] rounded-2xl bg-white/10" />
          </div>

          <div className="mx-auto mt-5 h-8 w-3/4 rounded bg-white/10" />

          <div className="mx-auto mt-4 h-4 w-1/2 rounded bg-white/10" />

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-20 rounded-xl bg-white/10"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="mb-8 rounded-3xl border border-white/10 bg-[#10131d] p-6">
        <div className="flex items-center justify-center gap-3">
          <MediaIcon size={25} className="text-red-400" />

          <div>
            <h2 className="font-black text-white">
              TMDB Information
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {failed
                ? "TMDB title could not be matched."
                : "Information unavailable."}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <NotAvailable label="TMDB information" />
        </div>
      </section>
    );
  }

  const cast = Array.isArray(data.cast) ? data.cast : [];
  const crew = Array.isArray(data.crew) ? data.crew : [];
  const similar = Array.isArray(data.similar)
    ? data.similar
    : [];

  const spokenLanguages = Array.isArray(
    data.spokenLanguages
  )
    ? data.spokenLanguages
    : [];

  const countries = Array.isArray(
    data.productionCountries
  )
    ? data.productionCountries
    : [];

  const genres = Array.isArray(data.genres)
    ? data.genres
    : [];

  const backdrops = Array.isArray(data.backdrops)
    ? data.backdrops
    : [];

  const tmdbType = isSeries ? "tv" : "movie";

  const tmdbUrl =
    `https://www.themoviedb.org/${tmdbType}/${data.tmdbId}`;

  const originalLanguageName =
    spokenLanguages.find(
      (language) =>
        language.code === data.originalLanguage
    )?.name || data.originalLanguage || "Not Available";

  return (
    <div className="mb-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#090c14] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">

      {/* HERO POSTER */}
      <section className="relative">
        {data.backdrop && (
          <div
            className="pointer-events-none absolute inset-x-0 -top-8 h-[360px] bg-cover bg-center opacity-20 blur-2xl"
            style={{
              backgroundImage: `url("${data.backdrop}")`,
            }}
          />
        )}

        <div className="relative">
          <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-[10px] font-black tracking-wider text-red-300">
              <MediaIcon size={13} />
              {isSeries ? "TV SERIES" : "MOVIE"}
            </span>

            <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] font-bold tracking-wider text-gray-300">
              TMDB INFORMATION
            </span>
          </div>

          <div className="mx-auto max-w-[340px]">
            {data.poster ? (
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#171b28] p-1 shadow-2xl shadow-red-950/20">
                <img
                  src={data.poster}
                  alt={`${data.title} poster`}
                  loading="eager"
                  className="aspect-[2/3] w-full rounded-xl object-cover"
                />

                <div className="absolute inset-1 rounded-xl ring-1 ring-inset ring-white/10" />
              </div>
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.03]">
                <ImageIcon
                  size={45}
                  className="text-gray-600"
                />
              </div>
            )}
          </div>

          <div className="mx-auto mt-7 max-w-3xl text-center">
            <h2 className="bg-gradient-to-r from-white via-red-100 to-red-400 bg-clip-text text-3xl font-black leading-tight text-transparent sm:text-4xl lg:text-5xl">
              {data.title}
            </h2>

            {data.releaseYear && (
              <p className="mt-3 text-sm font-bold tracking-[0.25em] text-gray-400">
                {data.releaseYear}
              </p>
            )}

            {data.tagline && (
              <p className="mt-4 text-sm italic leading-6 text-gray-400">
                “{data.tagline}”
              </p>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-3 text-xs font-black text-yellow-400">
                <Star size={15} fill="currentColor" />
                {data.rating !== null
                  ? `${data.rating.toFixed(1)} / 10`
                  : "Rating N/A"}
              </span>

              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-gray-200">
                <CalendarDays
                  size={14}
                  className="text-red-400"
                />
                {data.releaseYear || "Year N/A"}
              </span>

              {data.runtime ? (
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-gray-200">
                  <Clock3
                    size={14}
                    className="text-red-400"
                  />
                  {data.runtime} min
                </span>
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-red-500/20 bg-red-500/[0.07] px-3 py-1.5 text-[10px] font-bold text-red-200"
                >
                  {genre}
                </span>
              ))}
            </div>

            {/* SHARE AND TMDB BUTTONS */}
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-black text-white transition hover:border-red-500/40 hover:bg-red-500/10"
              >
                {shareCopied ? (
                  <Check size={15} className="text-emerald-400" />
                ) : (
                  <Share2 size={15} />
                )}

                {shareCopied ? "LINK COPIED" : "SHARE MOVIE"}
              </button>

              <a
                href={tmdbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-black text-white transition hover:bg-red-500"
              >
                VIEW ON TMDB
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK STATS */}
      <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
          <Star size={18} className="text-yellow-400" />

          <p className="mt-3 text-xl font-black text-white">
            {data.rating !== null
              ? data.rating.toFixed(1)
              : "N/A"}
          </p>

          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            TMDB Rating
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
          <Users size={18} className="text-red-400" />

          <p className="mt-3 text-xl font-black text-white">
            {Number(data.voteCount || 0).toLocaleString("en-IN")}
          </p>

          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            Total Votes
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
          <Clock3 size={18} className="text-red-400" />

          <p className="mt-3 text-xl font-black text-white">
            {data.runtime ? `${data.runtime}m` : "N/A"}
          </p>

          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            Runtime
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
          <Award size={18} className="text-emerald-400" />

          <p className="mt-3 truncate text-lg font-black text-white">
            {data.status || "N/A"}
          </p>

          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
            Status
          </p>
        </div>
      </div>

      {/* MOVIE INFORMATION */}
      {!isSeries && (
        <Section
          title="Movie Information"
          subtitle="Complete movie details"
          icon={<Film size={21} />}
        >
          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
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
              value={Number(data.voteCount || 0).toLocaleString("en-IN")}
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
          subtitle="TV series details"
          icon={<Tv size={21} />}
        >
          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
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
              value={Number(data.voteCount || 0).toLocaleString("en-IN")}
            />
          </div>
        </Section>
      )}

      {/* STORY */}
      <Section
        title={isSeries ? "Series Story" : "Movie Story"}
        subtitle="Official overview from TMDB"
        icon={<Clapperboard size={21} />}
      >
        {data.overview ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <p className="whitespace-pre-line text-sm leading-7 text-gray-300 sm:text-[15px]">
              {data.overview}
            </p>
          </div>
        ) : (
          <NotAvailable label="Description" />
        )}
      </Section>

      {/* FEATURE 1: CAST AND CREW */}
      <Section
        title="Cast & Crew"
        subtitle="Actors, actresses and people behind this production"
        icon={<Users size={21} />}
      >
        {cast.length > 0 || crew.length > 0 ? (
          <div className="space-y-7">
            {cast.length > 0 && (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-sm font-black text-white">
                    Main Cast
                  </h4>

                  <span className="text-[10px] font-bold text-gray-500">
                    {cast.length} PEOPLE
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {cast.map((person) => (
                    <PersonCard
                      key={person.id}
                      name={person.name}
                      role={person.character || "Actor"}
                      image={person.profile}
                    />
                  ))}
                </div>
              </div>
            )}

            {crew.length > 0 && (
              <div>
                <h4 className="mb-4 text-sm font-black text-white">
                  Behind The Scenes
                </h4>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {crew.map((person) => (
                    <PersonCard
                      key={`${person.id}-${person.job}`}
                      name={person.name}
                      role={person.job}
                      image={person.profile}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <NotAvailable label="Cast and crew" />
        )}
      </Section>

      {/* FEATURE 2: SIMILAR MOVIES */}
      <Section
        title="You May Also Like"
        subtitle="Similar movies and series selected from TMDB"
        icon={<Film size={21} />}
      >
        {similar.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {similar.map((item) => (
              <SimilarCard
                key={item.id}
                item={item}
                type={type}
              />
            ))}
          </div>
        ) : (
          <NotAvailable label="Similar titles" />
        )}
      </Section>

      {/* FEATURE 4: AUDIO AND LANGUAGE INFORMATION */}
      <Section
        title="Audio & Language Information"
        subtitle="Language information registered with TMDB"
        icon={<Languages size={21} />}
      >
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <Globe2 size={19} />
            </div>

            <div className="min-w-0">
              <h4 className="text-sm font-black text-white">
                Original Language
              </h4>

              <p className="mt-1 text-xs text-gray-400">
                {originalLanguageName}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-5">
            <h4 className="mb-3 text-xs font-black text-white">
              Spoken Languages
            </h4>

            {spokenLanguages.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {spokenLanguages.map((language) => (
                  <span
                    key={language.code}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-bold text-gray-300"
                  >
                    {language.name}
                    {language.nativeName &&
                    language.nativeName !== language.name
                      ? ` (${language.nativeName})`
                      : ""}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                Spoken language information unavailable.
              </p>
            )}
          </div>

          {countries.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-5">
              <h4 className="mb-3 text-xs font-black text-white">
                Production Countries
              </h4>

              <div className="flex flex-wrap gap-2">
                {countries.map((country) => (
                  <span
                    key={country.code}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-bold text-gray-300"
                  >
                    {country.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4">
            <div className="flex items-start gap-2">
              <Info
                size={16}
                className="mt-0.5 shrink-0 text-amber-400"
              />

              <div>
                <p className="text-xs font-black text-amber-300">
                  Audio & Subtitle Availability
                </p>

                <p className="mt-2 text-[11px] leading-6 text-gray-400">
                  TMDB spoken-language information does not
                  confirm the actual audio tracks or subtitle
                  files inside a ChitroBari video. Actual audio
                  and subtitle availability will only be shown
                  when the file catalogue provides that data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* BACKDROP GALLERY */}
      <Section
        title="Backdrop Gallery"
        subtitle={`${backdrops.length} promotional images from TMDB`}
        icon={<ImageIcon size={21} />}
      >
        {backdrops.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {backdrops.slice(0, 15).map((image, index) => (
              <a
                key={`${image.url}-${index}`}
                href={image.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#111522]"
              >
                <img
                  src={image.url}
                  alt={`${data.title} backdrop ${index + 1}`}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.025]"
                />

                <p className="border-t border-white/10 px-4 py-3 text-[10px] font-bold text-gray-400">
                  BACKDROP {index + 1}
                </p>
              </a>
            ))}
          </div>
        ) : (
          <NotAvailable label="TMDB backdrops" />
        )}
      </Section>

      {/* OFFICIAL TRAILER */}
      <Section
        title="Official Trailer"
        subtitle="Watch the trailer directly on this page"
        icon={<Play size={21} />}
      >
        {data.trailer ? (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
            <div className="aspect-video">
              <iframe
                src={data.trailer.embedUrl}
                title={data.trailer.name || "Official Trailer"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex min-w-0 items-center gap-2">
                <Video size={16} className="shrink-0 text-red-400" />

                <p className="truncate text-xs font-bold text-gray-300">
                  {data.trailer.name}
                </p>
              </div>

              <a
                href={data.trailer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-[10px] font-black text-white transition hover:bg-red-500"
              >
                WATCH ON YOUTUBE
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        ) : (
          <NotAvailable label="Official trailer" />
        )}
      </Section>

      {/* TMDB FOOTER */}
      <div className="mt-10 rounded-2xl border border-white/10 bg-gradient-to-r from-[#171b29] to-[#10131d] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
            <Info size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-black text-white">
              About This Information
            </h4>

            <p className="mt-2 text-[11px] leading-6 text-gray-400">
              Movie and series metadata, ratings, cast, crew,
              recommendations and artwork are provided by TMDB.
              Similar titles open their corresponding TMDB pages.
              Actual ChitroBari file availability is shown
              separately in the download section.
            </p>

            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-[10px] font-black text-red-400 hover:text-red-300"
            >
              THE MOVIE DATABASE
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-[9px] font-black tracking-[0.3em] text-gray-700">
        <Link2 size={12} />
        CHITROBARI ENTERTAINMENT
      </div>
    </div>
  );
}
