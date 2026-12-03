
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Clock3,
  Code2,
  Film,
  Globe2,
  HardDrive,
  Info,
  Languages,
  LoaderCircle,
  MonitorPlay,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Star,
  Tv,
  Video,
  Wifi,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface MediaVariant {
  id: string;
  quality: string | null;
  resolution: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;
  language: string | null;
  fileSize: number;
}

interface MovieData {
  id: string;
  title: string;
  type: "movie";
  year: number | null;
  variants: MediaVariant[];
}

interface EpisodeData {
  episodeNumber: number;
  title: string;
  variants: MediaVariant[];
}

interface SeasonData {
  seasonNumber: number;
  episodes: EpisodeData[];
}

interface SeriesData {
  id: string;
  title: string;
  type: "series";
  seasons: SeasonData[];
}

type DetailData = MovieData | SeriesData;

interface DetailResponse {
  success: boolean;
  message?: string;
  data?: DetailData;
}

/* =========================================================
   HELPERS
========================================================= */

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "Size unavailable";
  }

  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let index = 0;

  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index++;
  }

  return `${size.toFixed(index >= 2 ? 2 : 1)} ${units[index]}`;
}

function getQualityLabel(variant: MediaVariant): string {
  if (variant.quality) {
    return variant.quality.toUpperCase();
  }

  if (variant.resolution) {
    return variant.resolution.toUpperCase();
  }

  return "QUALITY N/A";
}

function getQualityNumber(variant: MediaVariant): number {
  const value = variant.quality || variant.resolution || "";
  const match = value.match(/(\d{3,4})/);

  return match ? Number(match[1]) : 0;
}

function sortVariants(variants: MediaVariant[]): MediaVariant[] {
  return [...variants].sort(
    (a, b) => getQualityNumber(b) - getQualityNumber(a)
  );
}

function getTotalVariants(data: DetailData): number {
  if (data.type === "movie") {
    return data.variants.length;
  }

  return data.seasons.reduce(
    (total, season) =>
      total +
      season.episodes.reduce(
        (episodeTotal, episode) =>
          episodeTotal + episode.variants.length,
        0
      ),
    0
  );
}

function getTotalEpisodes(data: SeriesData): number {
  return data.seasons.reduce(
    (total, season) => total + season.episodes.length,
    0
  );
}

/* =========================================================
   SMALL COMPONENTS
========================================================= */

function LoadingScreen() {
  return (
    <main className="min-h-screen bg-[#090910] px-4 py-20 text-white">
      <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-5 text-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-violet-500/20 border-t-violet-500" />
          <Film className="text-violet-400" size={30} />
        </div>

        <div>
          <h2 className="text-xl font-bold">
            Loading Media
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Preparing movie information and available qualities...
          </p>
        </div>

        <div className="h-1.5 w-52 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-violet-500" />
        </div>
      </div>
    </main>
  );
}

function ErrorScreen({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090910] px-4 py-16 text-white">
      <div className="w-full max-w-md rounded-3xl border border-red-500/20 bg-[#15131d] p-7 text-center shadow-2xl shadow-black/30">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
          <Info size={30} />
        </div>

        <h2 className="mt-5 text-xl font-bold">
          Unable to Load Media
        </h2>

        <p className="mt-3 break-words text-sm leading-6 text-gray-400">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-violet-500 active:scale-95"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

        <Link
          href="/"
          className="mt-4 block text-sm text-gray-400 transition hover:text-white"
        >
          Return to Home
        </Link>
      </div>
    </main>
  );
}

function EmptyVariants() {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-7 text-center">
      <Video className="mx-auto text-gray-500" size={32} />

      <h3 className="mt-3 font-semibold text-white">
        No Quality Information
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        No matching video variants were found in the catalogue.
      </p>
    </div>
  );
}

function QualityCard({
  variant,
  index,
}: {
  variant: MediaVariant;
  index: number;
}) {
  return (
    <article
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#151522] p-4 transition duration-300 hover:-translate-y-1 hover:border-violet-500/50 hover:bg-[#1b192b] hover:shadow-xl hover:shadow-violet-950/20"
      style={{
        animationDelay: `${index * 60}ms`,
      }}
    >
      <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-violet-500/10 blur-3xl transition group-hover:bg-violet-500/20" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
            <MonitorPlay size={23} />
          </div>

          <div className="min-w-0">
            <h4 className="text-lg font-black tracking-wide text-white">
              {getQualityLabel(variant)}
            </h4>

            <p className="mt-1 text-xs text-gray-500">
              Video quality
            </p>
          </div>
        </div>

        <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold uppercase text-emerald-400">
          Indexed
        </span>
      </div>

      <div className="relative mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-black/20 p-3">
          <div className="flex items-center gap-2 text-gray-500">
            <HardDrive size={13} />
            <span className="text-[10px] uppercase">
              File Size
            </span>
          </div>

          <p className="mt-1 text-sm font-semibold text-gray-200">
            {formatFileSize(variant.fileSize)}
          </p>
        </div>

        <div className="rounded-xl bg-black/20 p-3">
          <div className="flex items-center gap-2 text-gray-500">
            <Wifi size={13} />
            <span className="text-[10px] uppercase">
              Source
            </span>
          </div>

          <p className="mt-1 truncate text-sm font-semibold text-gray-200">
            {variant.source || "Not specified"}
          </p>
        </div>

        <div className="rounded-xl bg-black/20 p-3">
          <div className="flex items-center gap-2 text-gray-500">
            <Code2 size={13} />
            <span className="text-[10px] uppercase">
              Codec
            </span>
          </div>

          <p className="mt-1 truncate text-sm font-semibold text-gray-200">
            {variant.codec || "Not specified"}
          </p>
        </div>

        <div className="rounded-xl bg-black/20 p-3">
          <div className="flex items-center gap-2 text-gray-500">
            <Languages size={13} />
            <span className="text-[10px] uppercase">
              Audio
            </span>
          </div>

          <p className="mt-1 truncate text-sm font-semibold text-gray-200">
            {variant.language || variant.audio || "Not specified"}
          </p>
        </div>
      </div>

      <div className="relative mt-4 flex flex-wrap gap-2">
        {variant.resolution && (
          <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-semibold text-gray-400">
            {variant.resolution}
          </span>
        )}

        {variant.audio && (
          <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-semibold text-gray-400">
            {variant.audio}
          </span>
        )}

        {variant.language && (
          <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-semibold text-gray-400">
            {variant.language}
          </span>
        )}
      </div>

      <div className="relative mt-4 flex items-center gap-2 border-t border-white/5 pt-3 text-xs text-gray-500">
        <ShieldCheck size={14} className="text-emerald-400" />
        Catalogue entry available
      </div>
    </article>
  );
}

/* =========================================================
   MAIN DETAIL VIEW
========================================================= */

export default function MediaDetailView({
  id,
}: {
  id: string;
}) {
  const [data, setData] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<number | null>(
    null
  );
  const [expandedEpisodes, setExpandedEpisodes] = useState<
    Set<string>
  >(new Set());

  const loadDetails = useCallback(async () => {
    if (!id || !id.trim()) {
      setError("Media ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/telegram/media/${encodeURIComponent(id)}`,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result: DetailResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Media details could not be loaded."
        );
      }

      setData(result.data);

      if (result.data.type === "series") {
        const firstSeason = result.data.seasons[0]?.seasonNumber;

        setSelectedSeason(firstSeason ?? null);
      } else {
        setSelectedSeason(null);
      }

      setExpandedEpisodes(new Set());
    } catch (err) {
      setData(null);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading media."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const totalVariants = useMemo(
    () => (data ? getTotalVariants(data) : 0),
    [data]
  );

  const activeSeason = useMemo(() => {
    if (!data || data.type !== "series") {
      return null;
    }

    return (
      data.seasons.find(
        (season) => season.seasonNumber === selectedSeason
      ) || null
    );
  }, [data, selectedSeason]);

  function toggleEpisode(key: string) {
    setExpandedEpisodes((previous) => {
      const next = new Set(previous);

      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      return next;
    });
  }

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !data) {
    return (
      <ErrorScreen
        message={error || "Media not found."}
        onRetry={loadDetails}
      />
    );
  }

  const isSeries = data.type === "series";

  return (
    <main className="min-h-screen overflow-hidden bg-[#090910] text-white">
      {/* BACKGROUND EFFECTS */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/10 blur-[120px]" />
        <div className="absolute -right-40 top-96 h-96 w-96 rounded-full bg-indigo-600/10 blur-[120px]" />
      </div>

      {/* TOP NAVIGATION */}

      <header className="relative z-10 border-b border-white/5 bg-[#090910]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-black tracking-tight"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600">
              <Clapperboard size={19} />
            </span>

            <span>
              Chitro<span className="text-violet-400">Bari</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-300 transition hover:border-violet-500/50 hover:text-white sm:px-4 sm:text-sm"
          >
            <ArrowLeft size={15} />
            <span>Back Home</span>
          </Link>
        </div>
      </header>

      {/* MAIN CONTENT */}

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* MEDIA HERO */}

        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#211a35] via-[#151421] to-[#101018] p-6 shadow-2xl shadow-black/30 sm:p-9 lg:p-12">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl" />

          <div className="relative grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-violet-300">
                  {isSeries ? (
                    <Tv size={13} />
                  ) : (
                    <Film size={13} />
                  )}

                  {isSeries ? "TV Series" : "Movie"}
                </span>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                  <CheckCircle2 size={12} />
                  Catalogue Found
                </span>
              </div>

              <h1 className="mt-6 max-w-4xl break-words text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-6xl">
                {data.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-gray-400">
                {!isSeries && data.year && (
                  <span className="flex items-center gap-2">
                    <Calendar size={15} />
                    {data.year}
                  </span>
                )}

                {isSeries && (
                  <span className="flex items-center gap-2">
                    <Tv size={15} />
                    {data.seasons.length} Seasons
                  </span>
                )}

                {isSeries && (
                  <span className="flex items-center gap-2">
                    <Clapperboard size={15} />
                    {getTotalEpisodes(data)} Episodes
                  </span>
                )}

                <span className="flex items-center gap-2">
                  <Video size={15} />
                  {totalVariants} Quality Variants
                </span>
              </div>

              <p className="mt-6 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
                {isSeries
                  ? "Explore the available seasons, episodes and video quality information in one place."
                  : "Explore the available video quality options and technical information for this title."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:min-w-[230px] lg:grid-cols-1">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4 backdrop-blur-lg">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Video size={15} />
                  Available Variants
                </div>

                <p className="mt-2 text-3xl font-black text-white">
                  {totalVariants}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-4 backdrop-blur-lg">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <ShieldCheck size={15} />
                  Database
                </div>

                <p className="mt-2 text-lg font-bold text-emerald-400">
                  Connected
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CONTENT HEADING */}

        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
                <MonitorPlay size={15} />
                Media Library
              </div>

              <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                {isSeries
                  ? "Seasons & Episodes"
                  : "Available Qualities"}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {isSeries
                  ? "Choose a season to view its episodes and quality information."
                  : "All matching video versions are grouped below."}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-gray-400">
              {totalVariants} entries found
            </div>
          </div>

          {/* MOVIE QUALITY LIST */}

          {!isSeries && (
            <div>
              {data.variants.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {sortVariants(data.variants).map(
                    (variant, index) => (
                      <QualityCard
                        key={variant.id}
                        variant={variant}
                        index={index}
                      />
                    )
                  )}
                </div>
              ) : (
                <EmptyVariants />
              )}
            </div>
          )}

          {/* SERIES SEASON LIST */}

          {isSeries && (
            <div>
              {data.seasons.length === 0 ? (
                <EmptyVariants />
              ) : (
                <>
                  <div className="mb-6 flex flex-wrap gap-2">
                    {data.seasons.map((season) => {
                      const active =
                        selectedSeason === season.seasonNumber;

                      return (
                        <button
                          key={season.seasonNumber}
                          type="button"
                          onClick={() =>
                            setSelectedSeason(season.seasonNumber)
                          }
                          className={`rounded-xl border px-4 py-3 text-sm font-bold transition duration-200 active:scale-95 ${
                            active
                              ? "border-violet-500 bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                              : "border-white/10 bg-white/5 text-gray-400 hover:border-violet-500/40 hover:text-white"
                          }`}
                        >
                          Season {season.seasonNumber}
                        </button>
                      );
                    })}
                  </div>

                  {activeSeason && (
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11111b]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-white/[0.03] p-4 sm:p-5">
                        <div>
                          <h3 className="text-lg font-bold">
                            Season {activeSeason.seasonNumber}
                          </h3>

                          <p className="mt-1 text-xs text-gray-500">
                            {activeSeason.episodes.length} Episodes
                          </p>
                        </div>

                        <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-300">
                          {activeSeason.episodes.reduce(
                            (total, episode) =>
                              total + episode.variants.length,
                            0
                          )}{" "}
                          Variants
                        </span>
                      </div>

                      <div className="divide-y divide-white/5">
                        {activeSeason.episodes.map((episode) => {
                          const episodeKey =
                            `${activeSeason.seasonNumber}-${episode.episodeNumber}`;

                          const expanded =
                            expandedEpisodes.has(episodeKey);

                          return (
                            <div key={episodeKey}>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleEpisode(episodeKey)
                                }
                                className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-white/[0.03] sm:p-5"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-black text-violet-300">
                                    {String(
                                      episode.episodeNumber
                                    ).padStart(2, "0")}
                                  </div>

                                  <div className="min-w-0">
                                    <h4 className="truncate text-sm font-bold text-white sm:text-base">
                                      {episode.title}
                                    </h4>

                                    <p className="mt-1 text-xs text-gray-500">
                                      Episode{" "}
                                      {episode.episodeNumber}
                                      {" · "}
                                      {episode.variants.length}{" "}
                                      Quality Options
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-3">
                                  <span className="hidden rounded-lg bg-white/5 px-2 py-1 text-[10px] font-bold text-gray-400 sm:block">
                                    {episode.variants.length} FILES
                                  </span>

                                  {expanded ? (
                                    <ChevronUp
                                      size={19}
                                      className="text-violet-300"
                                    />
                                  ) : (
                                    <ChevronDown
                                      size={19}
                                      className="text-gray-500"
                                    />
                                  )}
                                </div>
                              </button>

                              {expanded && (
                                <div className="animate-in fade-in slide-in-from-top-2 border-t border-white/5 bg-black/10 p-4 sm:p-5">
                                  {episode.variants.length > 0 ? (
                                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                      {sortVariants(
                                        episode.variants
                                      ).map((variant, index) => (
                                        <QualityCard
                                          key={variant.id}
                                          variant={variant}
                                          index={index}
                                        />
                                      ))}
                                    </div>
                                  ) : (
                                    <EmptyVariants />
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>

        {/* INFORMATION FOOTER */}

        <section className="mt-10 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-300">
              <Info size={19} />
            </div>

            <div>
              <h3 className="font-bold text-white">
                About this catalogue
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                The information on this page is collected from the
                connected media index. Quality, codec, language and
                file-size information may be incomplete when the
                original file record does not contain those details.
              </p>

              <p className="mt-3 text-xs leading-5 text-gray-600">
                This page displays catalogue information only.
                Playback and file delivery require a separately
                configured service and appropriate distribution
                permissions.
              </p>
            </div>
          </div>
        </section>

        {/* BOTTOM NAVIGATION */}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <span className="text-xs text-gray-600">
            ChitroBari Media Catalogue
          </span>
        </div>
      </div>
    </main>
  );
}
