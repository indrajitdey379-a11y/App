
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  Film,
  HardDrive,
  Languages,
  Loader2,
  MonitorPlay,
  Package,
  Play,
  RefreshCw,
  ShieldCheck,
  Tv,
  Video,
  XCircle,
} from "lucide-react";

interface Props {
  id: string;
}

interface Variant {
  id: string;
  fileName?: string;
  quality?: string | null;
  resolution?: string | null;
  source?: string | null;
  codec?: string | null;
  audio?: string | null;
  language?: string | null;
  fileSize?: number;
}

interface Episode {
  episodeNumber: number;
  title?: string;
  variants: Variant[];
}

interface Season {
  seasonNumber: number;
  episodes: Episode[];
}

interface SeasonPack {
  seasonNumber: number;
  title?: string;
  variants: Variant[];
}

interface MediaData {
  id: string;
  catalogId?: string;
  tmdbId?: number | null;
  title: string;
  type: "movie" | "series";
  year?: number | null;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  qualities?: string[];
  sources?: string[];
  languages?: string[];
  variants?: Variant[];
  seasons?: Season[];
  seasonPacks?: SeasonPack[];
  totalSeasons?: number;
  totalEpisodes?: number;
  fileCount?: number;
  fileSize?: number;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: MediaData;
}

/* =========================================
   FILE SIZE
========================================= */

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

/* =========================================
   QUALITY DETECTION
========================================= */

function getQuality(variant: Variant): string {
  const score = getQualityScore(variant);

  if (score > 0) return `${score}p`;

  return variant.quality || variant.resolution || "Original Quality";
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

/* =========================================
   SOURCE PRIORITY
========================================= */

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

/* =========================================
   REMOVE DUPLICATE QUALITY FILES

   - One file per recognised resolution.
   - Prefer filenames without @.
   - Prefer better source.
   - Prefer larger file when source is equal.
   - If recognised qualities exist, hide unknown.
   - If no recognised quality exists, show one
     Original Quality entry.
========================================= */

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

    const currentRank = getVariantRank(current);
    const nextRank = getVariantRank(variant);

    let shouldReplace = false;

    if (currentRank.hasAt && !nextRank.hasAt) {
      shouldReplace = true;
    } else if (currentRank.hasAt === nextRank.hasAt) {
      if (nextRank.sourceScore > currentRank.sourceScore) {
        shouldReplace = true;
      } else if (
        nextRank.sourceScore === currentRank.sourceScore &&
        nextRank.fileSize > currentRank.fileSize
      ) {
        shouldReplace = true;
      } else if (
        nextRank.sourceScore === currentRank.sourceScore &&
        nextRank.fileSize === currentRank.fileSize &&
        nextRank.fileNameLength < currentRank.fileNameLength
      ) {
        shouldReplace = true;
      }
    }

    if (shouldReplace) {
      known.set(score, variant);
    }
  }

  if (known.size > 0) {
    return [...known.values()].sort(
      (a, b) => getQualityScore(a) - getQualityScore(b)
    );
  }

  if (unknown.length === 0) return [];

  const best = unknown.reduce((current, next) => {
    const a = getVariantRank(current);
    const b = getVariantRank(next);

    if (a.hasAt !== b.hasAt) {
      return b.hasAt ? current : next;
    }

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

/* =========================================
   WATCH URL
========================================= */

function getWatchUrl(
  variant: Variant,
  title: string,
  quality: string
): string {
  const params = new URLSearchParams({
    title,
    quality,
  });

  return `/watch/${encodeURIComponent(variant.id)}?${params.toString()}`;
}

/* =========================================
   SOURCE LABEL
========================================= */

function getSourceLabel(variant: Variant): string | null {
  const direct = String(variant.source || "").trim();

  if (direct) {
    return direct.toUpperCase().replace(/[._-]+/g, "-");
  }

  const fileName = String(variant.fileName || "").toUpperCase();

  const match = fileName.match(
    /\b(WEB[- .]?DL|WEB[- .]?RIP|BLU[- .]?RAY|BD[- .]?RIP|HDRIP|HD[- .]?RIP|HDTV|DVDRIP|HDCAM|HDTS|CAM|REMUX)\b/
  );

  if (!match) return null;

  return match[1].replace(/[ .]+/g, "-");
}

/* =========================================
   LANGUAGE LABEL
========================================= */

function getLanguageLabel(variant: Variant): string | null {
  const direct = String(variant.language || "").trim();

  if (direct) return direct;

  const fileName = String(variant.fileName || "");

  const match = fileName.match(
    /\b(Hindi|Bengali|Bangla|English|Tamil|Telugu|Malayalam|Kannada|Marathi|Punjabi|Gujarati|Japanese|Korean|Chinese|Spanish|French|Arabic|Dual Audio|Multi Audio)\b/i
  );

  if (!match) return null;

  const value = match[1].toLowerCase();

  if (value === "bangla") return "Bengali";

  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/* =========================================
   QUALITY EMOJI
========================================= */

function getQualityEmoji(variant: Variant): string {
  const score = getQualityScore(variant);

  if (score >= 2160) return "💎";
  if (score >= 1080) return "🔥";
  if (score >= 720) return "📺";

  return "🎬";
}

/* =========================================
   QUALITY LINK

   - Existing list layout preserved.
   - Larger resolution text.
   - CSS animation connected through
     cb-quality-link.
   - Only highest recognised quality
     receives BEST QUALITY.
   - No NEXT BEST QUALITY label.
========================================= */

function QualityCard({
  variant,
  title,
  index,
  total,
}: {
  variant: Variant;
  title: string;
  index: number;
  total: number;
}) {
  const quality = getQuality(variant);
  const available = Boolean(variant.id);
  const qualityScore = getQualityScore(variant);

  const isBest =
    available &&
    qualityScore > 0 &&
    index === total - 1;

  const details = [
    getSourceLabel(variant),
    getLanguageLabel(variant),
    variant.fileSize ? formatSize(variant.fileSize) : null,
  ].filter(Boolean);

  return (
    <div className="border-b border-[#303030]/70 py-2.5 text-left last:border-b-0">
      {available ? (
        <Link
          href={getWatchUrl(variant, title, quality)}
          className="cb-quality-link group flex w-full flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl px-2.5 py-3 text-xl font-extrabold tracking-wide text-[#2563eb] no-underline sm:text-2xl"
        >
          <span className="shrink-0 transition-transform duration-300 group-hover:scale-110">
            {getQualityEmoji(variant)}
          </span>

          <span className="shrink-0">
            {quality}
          </span>

          {details.length > 0 && (
            <span className="text-sm font-semibold tracking-normal text-[#93c5fd] sm:text-base">
              · {details.join(" · ")}
            </span>
          )}

          {isBest && (
            <span className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-1 text-[9px] font-black tracking-wider text-emerald-400">
              <CheckCircle2 size={11} />
              BEST QUALITY
            </span>
          )}
        </Link>
      ) : (
        <span className="text-sm font-semibold text-gray-500">
          {quality}
        </span>
      )}
    </div>
  );
}

/* =========================================
   SECTION
========================================= */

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
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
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

/* =========================================
   EMPTY STATE
========================================= */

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

/* =========================================
   EPISODE BLOCK
========================================= */

function EpisodeBlock({
  season,
  seriesTitle,
}: {
  season: Season;
  seriesTitle: string;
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
        className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-white/[0.03] sm:p-5"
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
          {episodes.length > 0 ? (
            episodes.map((episode) => {
              const episodeVariants = sortVariants(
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
                        {episodeVariants.length} Quality Options
                      </p>
                    </div>
                  </div>

                  {episodeVariants.length > 0 ? (
                    <div>
                      {episodeVariants.map((variant, index) => (
                        <QualityCard
                          key={`${variant.id}-${index}`}
                          variant={variant}
                          title={episodeTitle}
                          index={index}
                          total={episodeVariants.length}
                        />
                      ))}
                    </div>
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

/* =========================================
   SEASON PACK BLOCK
========================================= */

function SeasonPackBlock({
  pack,
  seriesTitle,
}: {
  pack: SeasonPack;
  seriesTitle: string;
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

      {variants.length > 0 ? (
        <div>
          {variants.map((variant, index) => (
            <QualityCard
              key={`${variant.id}-${index}`}
              variant={variant}
              title={`${seriesTitle} - Season ${pack.seasonNumber} Complete`}
              index={index}
              total={variants.length}
            />
          ))}
        </div>
      ) : (
        <EmptyState message="No season pack files available." />
      )}
    </div>
  );
}

/* =========================================
   MAIN COMPONENT
========================================= */

export default function MediaDetailView({ id }: Props) {
  const [media, setMedia] = useState<MediaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =======================================
     LOAD MEDIA
  ======================================= */

  async function loadMedia(signal?: AbortSignal) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/telegram/media/${encodeURIComponent(id)}`,
        {
          method: "GET",
          cache: "no-store",
          signal,
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to load media details."
        );
      }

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

  /* =======================================
     LOADING SCREEN
  ======================================= */

  if (loading) {
    return (
      <div className="min-h-[300px] bg-[#090910] px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-center gap-3">
            <Loader2
              className="animate-spin text-red-400"
              size={23}
            />

            <p className="text-sm font-semibold text-gray-400">
              Loading available files...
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

  /* =======================================
     ERROR SCREEN
  ======================================= */

  if (error || !media) {
    return (
      <div className="min-h-[250px] bg-[#090910] px-4 py-12 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-6 text-center">
          <XCircle
            size={34}
            className="mx-auto text-red-400"
          />

          <h2 className="mt-4 text-lg font-black">
            Unable to Load Files
          </h2>

          <p className="mt-2 text-xs leading-6 text-gray-400">
            {error || "Media details are unavailable."}
          </p>

          <button
            type="button"
            onClick={() => void loadMedia()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-black text-white transition hover:bg-red-500"
          >
            <RefreshCw size={14} />
            TRY AGAIN
          </button>
        </div>
      </div>
    );
  }

  /* =======================================
     PREPARE MEDIA DATA
  ======================================= */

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

  /* =======================================
     PAGE
  ======================================= */

  return (
    <main className="min-h-screen bg-[#090910] px-4 pb-16 pt-5 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">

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
                {isSeries
                  ? "Episodes & Downloads"
                  : "Available Downloads"}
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
            {movieVariants.length > 0 ? (
              <div>
                {movieVariants.map((variant, index) => (
                  <QualityCard
                    key={`${variant.id}-${index}`}
                    variant={variant}
                    title={`${media.title}${media.year ? ` (${media.year})` : ""}`}
                    index={index}
                    total={movieVariants.length}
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
            {seasons.length > 0 ? (
              <div className="space-y-4">
                {seasons.map((season) => (
                  <EpisodeBlock
                    key={season.seasonNumber}
                    season={season}
                    seriesTitle={media.title}
                  />
                ))}
              </div>
            ) : (
              <EmptyState message="No episode information is currently available." />
            )}
          </Section>
        )}

        {/* CATALOGUE LANGUAGES */}

        {Array.isArray(media.languages) &&
          media.languages.length > 0 && (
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
                Choose a quality above to open its dedicated Watch Page.
                You can then select Stream or Download. Temporary links
                are generated when requested and remain valid for the
                configured validity period.
              </p>
            </div>
          </div>
        </div>

        {/* FOOTER */}

        <div className="mt-10 border-t border-white/10 pt-7 text-center">
          <p className="text-sm font-bold tracking-[0.18em] text-[#75b9f3]">
            THANKS FOR VISITING
          </p>

          <p className="mt-2 text-[9px] font-black tracking-[0.3em] text-gray-600">
            CHITROBARI ENTERTAINMENT
          </p>
        </div>
      </div>
    </main>
  );
}
