
"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Clapperboard,
  Download,
  Film,
  HardDrive,
  Image as ImageIcon,
  Languages,
  Loader2,
  MonitorPlay,
  Package,
  Play,
  RefreshCw,
  ShieldCheck,
  Star,
  Tv,
  Users,
  Video,
  XCircle,
} from "lucide-react";

import {
  getMediaDetails,
  type MediaDetails,
  type Variant,
  type Season,
  type SeasonPack,
} from "../../lib/android-detail-api";

import AndroidTMDBCastCrew from "./AndroidTMDBCastCrew";
import WatchlistButton from "../WatchlistButton";

interface Props {
  id: string;
  onSelectFile: (
    variant: Variant,
    title: string,
    quality: string
  ) => void;
}

const API_BASE = "https://app-zeta-ebon.vercel.app";

interface TMDBData {
  tmdbId: number;
  title: string;
  originalTitle: string | null;
  overview: string;
  tagline: string;
  poster: string | null;
  backdrop: string | null;
  backdrops: { url: string; width: number; height: number }[];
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
  spokenLanguages?: {
    code: string;
    name: string;
    nativeName: string;
  }[];
  originalLanguage?: string | null;
  productionCountries?: {
    code: string;
    name: string;
  }[];
}

interface TMDBSearchResponse {
  success: boolean;
  found?: boolean;
  data?: { tmdbId: number } | null;
  message?: string;
}

interface TMDBDetailsResponse {
  success: boolean;
  data?: TMDBData;
  message?: string;
}

function formatSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "Size unavailable";

  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let index = 0;

  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index++;
  }

  return `${size.toFixed(index >= 2 ? 2 : 1)} ${units[index]}`;
}

function getQualityScore(variant: Variant): number {
  const label =
    `${variant.quality || ""} ${variant.resolution || ""} ${variant.fileName || ""}`.toLowerCase();

  if (/4k|2160/.test(label)) return 2160;
  if (/1440/.test(label)) return 1440;
  if (/1080/.test(label)) return 1080;
  if (/720/.test(label)) return 720;
  if (/576/.test(label)) return 576;
  if (/480/.test(label)) return 480;
  if (/360/.test(label)) return 360;
  if (/240/.test(label)) return 240;

  return 0;
}

function getQuality(variant: Variant): string {
  const score = getQualityScore(variant);
  if (score > 0) return `${score}p`;

  return variant.quality || variant.resolution || "Original Quality";
}

function getSourceScore(variant: Variant): number {
  const source = String(variant.source || "")
    .toUpperCase()
    .replace(/[\s._-]+/g, "-");

  const priorities: Record<string, number> = {
    REMUX: 100,
    "BLU-RAY": 95,
    "BD-RIP": 85,
    "WEB-DL": 80,
    "WEB-RIP": 70,
    "HD-RIP": 60,
    HDRIP: 55,
    HDTV: 50,
    DVDRIP: 30,
    HDCAM: 10,
    HDTS: 5,
    CAM: 0,
  };

  return priorities[source] ?? 20;
}

function getVariantRank(variant: Variant) {
  const fileName = String(variant.fileName || "");

  return {
    hasAt: fileName.includes("@"),
    sourceScore: getSourceScore(variant),
    fileSize: variant.fileSize || 0,
    fileNameLength: fileName.length,
  };
}

function sortVariants(variants: Variant[]): Variant[] {
  const known = new Map<number, Variant>();
  const unknown: Variant[] = [];

  for (const variant of variants) {
    if (!variant.id) continue;

    const score = getQualityScore(variant);

    if (score === 0) {
      unknown.push(variant);
      continue;
    }

    const current = known.get(score);

    if (!current) {
      known.set(score, variant);
      continue;
    }

    const a = getVariantRank(current);
    const b = getVariantRank(variant);

    let replace = false;

    if (a.hasAt && !b.hasAt) {
      replace = true;
    } else if (a.hasAt === b.hasAt) {
      if (b.sourceScore > a.sourceScore) {
        replace = true;
      } else if (
        b.sourceScore === a.sourceScore &&
        b.fileSize > a.fileSize
      ) {
        replace = true;
      } else if (
        b.sourceScore === a.sourceScore &&
        b.fileSize === a.fileSize &&
        b.fileNameLength < a.fileNameLength
      ) {
        replace = true;
      }
    }

    if (replace) known.set(score, variant);
  }

  if (known.size > 0) {
    return [...known.values()].sort(
      (a, b) => getQualityScore(a) - getQualityScore(b)
    );
  }

  if (!unknown.length) return [];

  const best = unknown.reduce((current, next) => {
    const a = getVariantRank(current);
    const b = getVariantRank(next);

    if (a.hasAt !== b.hasAt) return b.hasAt ? current : next;

    if (b.sourceScore !== a.sourceScore) {
      return b.sourceScore > a.sourceScore ? next : current;
    }

    if (b.fileSize !== a.fileSize) {
      return b.fileSize > a.fileSize ? next : current;
    }

    return b.fileNameLength < a.fileNameLength ? next : current;
  });

  return [best];
}

function getSourceLabel(variant: Variant): string | null {
  const direct = String(variant.source || "").trim();

  if (direct) {
    return direct.toUpperCase().replace(/[._-]+/g, "-");
  }

  const name = String(variant.fileName || "").toUpperCase();

  const match = name.match(
    /\b(WEB[- .]?DL|WEB[- .]?RIP|BLU[- .]?RAY|BD[- .]?RIP|HDRIP|HD[- .]?RIP|HDTV|DVDRIP|HDCAM|HDTS|CAM|REMUX)\b/
  );

  return match ? match[1].replace(/[ .]+/g, "-") : null;
}

function getLanguageLabel(variant: Variant): string | null {
  const direct = String(variant.language || "").trim();
  if (direct) return direct;

  const name = String(variant.fileName || "");

  const match = name.match(
    /\b(Hindi|Bengali|Bangla|English|Tamil|Telugu|Malayalam|Kannada|Marathi|Punjabi|Gujarati|Japanese|Korean|Chinese|Spanish|French|Arabic|Dual Audio|Multi Audio)\b/i
  );

  if (!match) return null;

  const value = match[1].toLowerCase();

  if (value === "bangla") return "Bengali";

  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getQualityEmoji(variant: Variant): string {
  const score = getQualityScore(variant);

  if (score >= 2160) return "💎";
  if (score >= 1080) return "🔥";
  if (score >= 720) return "📺";

  return "🎬";
}

function QualityCard({
  variant,
  title,
  index,
  total,
  onSelectFile,
}: {
  variant: Variant;
  title: string;
  index: number;
  total: number;
  onSelectFile: Props["onSelectFile"];
}) {
  const quality = getQuality(variant);
  const available = Boolean(variant.id);
  const score = getQualityScore(variant);

  const isBest =
    available && score > 0 && index === total - 1;

  const details = [
    getSourceLabel(variant),
    getLanguageLabel(variant),
    variant.fileSize ? formatSize(variant.fileSize) : null,
  ].filter(Boolean);

  return (
    <div className="border-b border-[#303030]/70 py-2.5 text-left last:border-b-0">
      {available ? (
        <button
          type="button"
          onClick={() => onSelectFile(variant, title, quality)}
          className="cb-quality-link group flex w-full flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl bg-transparent px-2.5 py-3 text-left text-xl font-extrabold tracking-wide text-cyan-300 sm:text-2xl"
        >
          <span className="shrink-0 transition-transform duration-300 group-active:scale-110">
            {getQualityEmoji(variant)}
          </span>

          <span className="shrink-0">{quality}</span>

          {details.length > 0 && (
            <span className="text-sm font-semibold tracking-normal text-cyan-100/70 sm:text-base">
              · {details.join(" · ")}
            </span>
          )}

          {isBest && (
            <span className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-1 text-[9px] font-black tracking-wider text-emerald-400">
              <CheckCircle2 size={11} />
              BEST QUALITY
            </span>
          )}
        </button>
      ) : (
        <span className="text-sm font-semibold text-gray-500">
          {quality}
        </span>
      )}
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
    <section className="mt-9">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-lg font-black text-white sm:text-xl">
            {title}
          </h2>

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

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-8 text-center">
      <Video size={27} className="mx-auto text-gray-600" />
      <p className="mt-3 text-xs font-semibold text-gray-500">
        {message}
      </p>
    </div>
  );
}

function EpisodeBlock({
  season,
  seriesTitle,
  onSelectFile,
}: {
  season: Season;
  seriesTitle: string;
  onSelectFile: Props["onSelectFile"];
}) {
  const [expanded, setExpanded] = useState(true);

  const episodes = Array.isArray(season.episodes)
    ? season.episodes
    : [];

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111522]">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left sm:p-5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
            <Tv size={19} />
          </div>

          <div>
            <h3 className="font-black text-white">
              Season {season.seasonNumber}
            </h3>

            <p className="mt-1 text-[10px] text-gray-500">
              {episodes.length} Episodes Available
            </p>
          </div>
        </div>

        <ChevronDown
          size={20}
          className={`shrink-0 text-gray-400 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-5 border-t border-white/10 p-4 sm:p-5">
          {episodes.length ? (
            episodes.map((episode) => {
              const variants = sortVariants(
                Array.isArray(episode.variants)
                  ? episode.variants
                  : []
              );

              const episodeTitle =
                `${seriesTitle} - S${String(season.seasonNumber).padStart(2, "0")}E${String(episode.episodeNumber).padStart(2, "0")}`;

              return (
                <div
                  key={`${season.seasonNumber}-${episode.episodeNumber}`}
                  className="border-b border-white/[0.06] pb-5 last:border-0 last:pb-0"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-black text-gray-300">
                      {String(episode.episodeNumber).padStart(2, "0")}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-bold text-gray-100">
                        {episode.title || `Episode ${episode.episodeNumber}`}
                      </h4>

                      <p className="mt-1 text-[10px] text-gray-500">
                        {variants.length} Quality Options
                      </p>
                    </div>
                  </div>

                  {variants.length ? (
                    variants.map((variant, index) => (
                      <QualityCard
                        key={`${variant.id}-${index}`}
                        variant={variant}
                        title={episodeTitle}
                        index={index}
                        total={variants.length}
                        onSelectFile={onSelectFile}
                      />
                    ))
                  ) : (
                    <EmptyState message="No quality options available for this episode." />
                  )}
                </div>
              );
            })
          ) : (
            <EmptyState message="No episodes available in this season." />
          )}
        </div>
      )}
    </div>
  );
}

function SeasonPackBlock({
  pack,
  seriesTitle,
  onSelectFile,
}: {
  pack: SeasonPack;
  seriesTitle: string;
  onSelectFile: Props["onSelectFile"];
}) {
  const variants = sortVariants(
    Array.isArray(pack.variants) ? pack.variants : []
  );

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/[0.06] to-transparent p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
          <Package size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-black text-white">
            {pack.title || `Season ${pack.seasonNumber} Complete`}
          </h3>

          <p className="mt-1 text-[10px] text-gray-500">
            Complete Season Pack
          </p>
        </div>
      </div>

      {variants.length ? (
        variants.map((variant, index) => (
          <QualityCard
            key={`${variant.id}-${index}`}
            variant={variant}
            title={`${seriesTitle} - Season ${pack.seasonNumber} Complete`}
            index={index}
            total={variants.length}
            onSelectFile={onSelectFile}
          />
        ))
      ) : (
        <EmptyState message="No season pack files available." />
      )}
    </div>
  );
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "Not Available";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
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

/* =========================================
   TMDB INFORMATION
========================================= */

function TMDBInformation({
  title,
  type,
  year,
}: {
  title: string;
  type: "movie" | "series";
  year?: number | null;
}) {
  const [data, setData] = useState<TMDBData | null>(null);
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
          `${API_BASE}/api/tmdb/poster?${searchParams.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const searchResult =
          (await searchResponse.json()) as TMDBSearchResponse;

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
          `${API_BASE}/api/tmdb/details?${detailsParams.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const detailsResult =
          (await detailsResponse.json()) as TMDBDetailsResponse;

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
      void load();
    } else {
      setLoading(false);
      setFailed(true);
    }

    return () => controller.abort();
  }, [title, type, year]);

  if (loading) {
    return (
      <section className="mb-8 rounded-3xl border border-white/10 bg-[#10131d] p-5">
        <div className="animate-pulse">
          <div className="mx-auto h-7 w-48 rounded bg-white/10" />

          <div className="mx-auto mt-6 max-w-[300px]">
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

        <p className="mt-5 text-center text-xs text-gray-500">
          Loading TMDB information...
        </p>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="mb-8 rounded-3xl border border-white/10 bg-[#10131d] p-6 text-center">
        <Film size={28} className="mx-auto text-red-400" />

        <h2 className="mt-3 font-black text-white">
          TMDB Information
        </h2>

        <p className="mt-2 text-xs text-gray-500">
          {failed
            ? "TMDB information could not be matched for this title."
            : "Information unavailable."}
        </p>
      </section>
    );
  }

  const isSeries = type === "series";
  const Icon = isSeries ? Tv : Film;

  const languages = Array.isArray(data.spokenLanguages)
    ? data.spokenLanguages
    : [];

  const countries = Array.isArray(data.productionCountries)
    ? data.productionCountries
    : [];

  const genres = Array.isArray(data.genres)
    ? data.genres
    : [];

  const backdrops = Array.isArray(data.backdrops)
    ? data.backdrops
    : [];

  const tmdbUrl =
    `https://www.themoviedb.org/${isSeries ? "tv" : "movie"}/${data.tmdbId}`;

  const originalLanguage =
    languages.find(
      (language) => language.code === data.originalLanguage
    )?.name ||
    data.originalLanguage ||
    "Not Available";

  return (
    <div className="mb-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#090c14] px-4 py-6 text-white sm:px-6 sm:py-8">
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
              <Icon size={13} />
              {isSeries ? "TV SERIES" : "MOVIE"}
            </span>

            <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] font-bold tracking-wider text-gray-300">
              TMDB INFORMATION
            </span>
          </div>

          <div className="mx-auto max-w-[420px]">
            {data.poster ? (
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#171b28] p-1 shadow-2xl shadow-red-950/20">
                <img
                  src={data.poster}
                  alt={`${data.title} poster`}
                  className="aspect-[2/3] w-full rounded-xl object-cover"
                />

                <div className="absolute inset-1 rounded-xl ring-1 ring-inset ring-white/10" />
              </div>
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.03]">
                <ImageIcon size={45} className="text-gray-600" />
              </div>
            )}
          </div>

          <div className="mx-auto mt-7 max-w-3xl text-center">
            <h2 className="bg-gradient-to-r from-white via-red-100 to-red-400 bg-clip-text text-3xl font-black leading-tight text-transparent sm:text-4xl">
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
                <CalendarDays size={14} className="text-red-400" />
                {data.releaseYear || "Year N/A"}
              </span>

              {data.runtime ? (
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-gray-200">
                  <Clock3 size={14} className="text-red-400" />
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

            <a
              href={tmdbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-black text-white transition active:bg-red-500"
            >
              VIEW ON TMDB
            </a>
          </div>
        </div>
      </section>

      {/* QUICK STATS */}
      <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
          <Star size={18} className="text-yellow-400" />

          <p className="mt-3 text-xl font-black text-white">
            {data.rating !== null ? data.rating.toFixed(1) : "N/A"}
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

      {/* MOVIE / SERIES INFORMATION */}
      <Section
        title={isSeries ? "Series Information" : "Movie Information"}
        subtitle="Complete information from TMDB"
        icon={<Icon size={21} />}
      >
        <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
          <InfoItem
            label={isSeries ? "First Air Date" : "Release Date"}
            value={formatDate(data.releaseDate)}
          />

          {isSeries && (
            <InfoItem
              label="Last Air Date"
              value={formatDate(data.lastAirDate)}
            />
          )}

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
            label={isSeries ? "Episode Runtime" : "Runtime"}
            value={data.runtime ? `${data.runtime} minutes` : "Not Available"}
          />

          <InfoItem
            label="Status"
            value={data.status || "Not Available"}
          />
        </div>
      </Section>

      {/* STORY */}
      <Section
        title={isSeries ? "Series Story" : "Movie Story"}
        subtitle="Official overview from TMDB"
        icon={<Clapperboard size={21} />}
      >
        {data.overview ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <p className="whitespace-pre-line text-sm leading-7 text-gray-300">
              {data.overview}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-xs text-gray-500">
            Description not available.
          </div>
        )}
      </Section>

      {/* AUDIO AND LANGUAGE */}
      <Section
        title="Audio & Language Information"
        subtitle="Language information registered with TMDB"
        icon={<Languages size={21} />}
      >
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <h4 className="text-sm font-black text-white">
            Original Language
          </h4>

          <p className="mt-1 text-xs text-gray-400">
            {originalLanguage}
          </p>

          <div className="mt-5 border-t border-white/10 pt-5">
            <h4 className="mb-3 text-xs font-black text-white">
              Spoken Languages
            </h4>

            {languages.length ? (
              <div className="flex flex-wrap gap-2">
                {languages.map((language) => (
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
            <p className="text-xs font-black text-amber-300">
              Audio & Subtitle Availability
            </p>

            <p className="mt-2 text-[11px] leading-6 text-gray-400">
              TMDB language information does not confirm actual audio
              tracks or subtitle files inside a video. Actual availability
              depends on the catalogue file data.
            </p>
          </div>
        </div>
      </Section>

      {/* BACKDROP */}
      <Section
        title="Backdrop Gallery"
        subtitle={`${backdrops.length} promotional images from TMDB`}
        icon={<ImageIcon size={21} />}
      >
        {backdrops.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {backdrops.slice(0, 8).map((image, index) => (
              <div
                key={`${image.url}-${index}`}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#111522]"
              >
                <img
                  src={image.url}
                  alt={`${data.title} backdrop ${index + 1}`}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />

                <p className="border-t border-white/10 px-4 py-3 text-[10px] font-bold text-gray-400">
                  BACKDROP {index + 1}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No TMDB backdrop images available." />
        )}
      </Section>

      {/* TRAILER */}
      <Section
        title="Official Trailer"
        subtitle="Watch the trailer directly on this page"
        icon={<Play size={21} />}
      >
        {data.trailer?.embedUrl ? (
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
          </div>
        ) : (
          <EmptyState message="Official trailer is not available." />
        )}
      </Section>

      <div className="mt-10 rounded-2xl border border-white/10 bg-gradient-to-r from-[#171b29] to-[#10131d] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
            <Film size={19} />
          </div>

          <div>
            <h4 className="text-sm font-black text-white">
              About This Information
            </h4>

            <p className="mt-2 text-[11px] leading-6 text-gray-400">
              Movie and series metadata, ratings, artwork and language
              information are provided by TMDB. Actual ChitroBari file
              availability is shown separately below.
            </p>

            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-[10px] font-black text-red-400"
            >
              THE MOVIE DATABASE
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   MAIN COMPONENT
========================================= */

export default function MediaDetailView({
  id,
  onSelectFile,
}: Props) {
  const [media, setMedia] = useState<MediaDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMedia(signal?: AbortSignal) {
    setLoading(true);
    setError("");

    try {
      const result = await getMediaDetails(id, {
        signal,
        forceRefresh: true,
      });

      setMedia(result.data);
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    void loadMedia(controller.signal);

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[300px] bg-[#090910] px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-center gap-3">
            <Loader2 className="animate-spin text-red-400" size={23} />

            <p className="text-sm font-semibold text-gray-400">
              Loading movie and file details...
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !media) {
    return (
      <div className="min-h-[250px] bg-[#090910] px-4 py-12 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-6 text-center">
          <XCircle size={34} className="mx-auto text-red-400" />

          <h2 className="mt-4 text-lg font-black">
            Unable to Load Files
          </h2>

          <p className="mt-2 text-xs leading-6 text-gray-400">
            {error || "Media details are unavailable."}
          </p>

          <button
            type="button"
            onClick={() => void loadMedia()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-black text-white"
          >
            <RefreshCw size={14} />
            TRY AGAIN
          </button>
        </div>
      </div>
    );
  }

  const isSeries = media.type === "series";

  const movieVariants = sortVariants(
    Array.isArray(media.variants) ? media.variants : []
  );

  const seasons = Array.isArray(media.seasons)
    ? media.seasons
    : [];

  const seasonPacks = Array.isArray(media.seasonPacks)
    ? media.seasonPacks
    : [];

  const totalVariants = isSeries
    ? seasons.reduce(
        (total, season) =>
          total +
          (Array.isArray(season.episodes)
            ? season.episodes.reduce(
                (count, episode) =>
                  count +
                  sortVariants(
                    Array.isArray(episode.variants)
                      ? episode.variants
                      : []
                  ).length,
                0
              )
            : 0),
        seasonPacks.reduce(
          (count, pack) =>
            count +
            sortVariants(
              Array.isArray(pack.variants) ? pack.variants : []
            ).length,
          0
        )
      )
    : movieVariants.length;

  return (
    <main className="cb-app-theme min-h-screen w-full overflow-x-hidden px-4 pb-16 pt-5 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* TMDB DETAILS */}
        <TMDBInformation
          title={media.title}
          type={media.type}
          year={media.year}
        />
        {/* MY WATCHLIST */}
        <div className="my-4">
          <WatchlistButton
            id={media.id}
            title={media.title}
            poster={media.posterPath}
            type={media.type}
          />
        </div>
        
        {/* LIBRARY HEADER */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#171b29] via-[#111522] to-[#0b0e17] p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-red-600/10 blur-[75px]" />

          <div className="relative flex flex-wrap items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
              {isSeries ? <Tv size={23} /> : <Film size={23} />}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-black tracking-[0.25em] text-red-400">
                CHITROBARI LIBRARY
              </p>

              <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">
                {isSeries ? "Episodes & Downloads" : "Available Downloads"}
              </h2>

              <p className="mt-1 text-[11px] text-gray-500">
                Select your preferred quality to continue.
              </p>
            </div>

            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-[9px] font-black text-emerald-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={12} />
                AVAILABLE
              </span>
            </span>
          </div>

          {/* SUMMARY CARDS */}
          <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.07] bg-black/20 p-3">
              <div className="flex items-center gap-2 text-gray-500">
                <Video size={14} />

                <span className="text-[9px] font-bold uppercase tracking-wider">
                  Files
                </span>
              </div>

              <p className="mt-2 text-xl font-black text-white">
                {media.fileCount ?? totalVariants}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/20 p-3">
              <div className="flex items-center gap-2 text-gray-500">
                <MonitorPlay size={14} />

                <span className="text-[9px] font-bold uppercase tracking-wider">
                  Quality Options
                </span>
              </div>

              <p className="mt-2 text-xl font-black text-white">
                {totalVariants}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-white/[0.07] bg-black/20 p-3 sm:col-span-1">
              <div className="flex items-center gap-2 text-gray-500">
                <HardDrive size={14} />

                <span className="text-[9px] font-bold uppercase tracking-wider">
                  Total Size
                </span>
              </div>

              <p className="mt-2 text-xl font-black text-white">
                {formatSize(media.fileSize)}
              </p>
            </div>
          </div>
        </div>

        {/* MOVIE QUALITY OPTIONS */}
        {!isSeries && (
          <Section
            title="Select Video Quality"
            subtitle={`${movieVariants.length} quality options available`}
            icon={<Download size={20} />}
          >
            {movieVariants.length ? (
              <div>
                {movieVariants.map((variant, index) => (
                  <QualityCard
                    key={`${variant.id}-${index}`}
                    variant={variant}
                    title={`${media.title}${media.year ? ` (${media.year})` : ""}`}
                    index={index}
                    total={movieVariants.length}
                    onSelectFile={onSelectFile}
                  />
                ))}
              </div>
            ) : (
              <EmptyState message="No download files are currently available." />
            )}
          </Section>
        )}

        {/* COMPLETE SEASON PACKS */}
        {isSeries && seasonPacks.length > 0 && (
          <Section
            title="Complete Season Packs"
            subtitle="Download an entire season in one file"
            icon={<Package size={20} />}
          >
            <div className="space-y-4">
              {seasonPacks.map((pack, index) => (
                <SeasonPackBlock
                  key={`${pack.seasonNumber}-${index}`}
                  pack={pack}
                  seriesTitle={media.title}
                  onSelectFile={onSelectFile}
                />
              ))}
            </div>
          </Section>
        )}

        {/* SERIES EPISODES */}
        {isSeries && (
          <Section
            title="Browse Episodes"
            subtitle={`${media.totalSeasons ?? seasons.length} seasons • ${media.totalEpisodes ?? 0} total episodes`}
            icon={<Play size={20} />}
          >
            {seasons.length ? (
              <div className="space-y-4">
                {seasons.map((season) => (
                  <EpisodeBlock
                    key={season.seasonNumber}
                    season={season}
                    seriesTitle={media.title}
                    onSelectFile={onSelectFile}
                  />
                ))}
              </div>
            ) : (
              <EmptyState message="No episode information is currently available." />
            )}
          </Section>
        )}

        {/* CATALOGUE LANGUAGES */}
        {Array.isArray(media.languages) && media.languages.length > 0 && (
          <Section
            title="Available Catalogue Languages"
            subtitle="Languages associated with the available files"
            icon={<Languages size={20} />}
          >
            <div className="flex flex-wrap gap-2">
              {media.languages.map((language) => (
                <span
                  key={language}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-bold text-gray-300"
                >
                  {language}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* SECURE LINKS INFORMATION */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-gradient-to-r from-[#121725] to-[#10131c] p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h3 className="text-sm font-black text-white">
                Secure ChitroBari Links
              </h3>

              <p className="mt-2 text-xs leading-6 text-gray-400">
                Choose a quality above to continue. Temporary links are
                generated through ChitroBari when you select Stream or
                Download and remain valid for the configured validity period.
              </p>
            </div>
          </div>
        </div>

        {/* CAST, CREW AND RELATED TITLES */}
        <AndroidTMDBCastCrew
          title={media.title}
          type={media.type}
          year={media.year}
        />

      </div>
    </main>
  );
}
