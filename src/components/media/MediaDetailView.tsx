
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  Clapperboard,
  Film,
  HardDrive,
  RefreshCw,
  Tv,
  Video,
} from "lucide-react";

import ChitroBariLoader from "@/components/common/ChitroBariLoader";

interface MediaVariant {
  id: string;
  fileName?: string | null;
  quality: string | null;
  resolution: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;
  language: string | null;
  fileSize: number;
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

interface SeasonPack {
  seasonNumber: number;
  title: string;
  variants: MediaVariant[];
}

interface MovieData {
  id: string;
  title: string;
  type: "movie";
  year: number | null;
  variants: MediaVariant[];
}

interface SeriesData {
  id: string;
  title: string;
  type: "series";
  seasons: SeasonData[];
  seasonPacks?: SeasonPack[];
}

type DetailData = MovieData | SeriesData;

interface DetailResponse {
  success: boolean;
  message?: string;
  data?: DetailData;
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "Size N/A";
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

/* Remove @username from displayed filename only.
   Original MongoDB filename is never modified. */
function cleanFileName(value?: string | null): string {
  if (!value) return "";

  return value
    .replace(/@[a-zA-Z0-9_]{3,}/g, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s._-]+|[\s._-]+$/g, "")
    .trim();
}

/* Detect actual video quality without mistaking release years for quality. */
function qualityNumber(variant: MediaVariant): number {
  const quality = (variant.quality || "").toLowerCase().trim();
  const resolution = (variant.resolution || "").toLowerCase().trim();
  const fileName = (variant.fileName || "").toLowerCase();

  const explicitQuality = `${quality} ${resolution}`;

  // Explicit quality labels.
  if (/\b2160\s*p?\b|\b4k\b/.test(explicitQuality)) return 2160;
  if (/\b1440\s*p?\b|\b2k\b/.test(explicitQuality)) return 1440;
  if (/\b1080\s*p?\b/.test(explicitQuality)) return 1080;
  if (/\b720\s*p?\b/.test(explicitQuality)) return 720;
  if (/\b576\s*p?\b/.test(explicitQuality)) return 576;
  if (/\b540\s*p?\b/.test(explicitQuality)) return 540;
  if (/\b480\s*p?\b/.test(explicitQuality)) return 480;
  if (/\b360\s*p?\b/.test(explicitQuality)) return 360;

  // Resolution formats such as 1920x1080.
  const resolutionMatch = resolution.match(
    /\b\d{3,4}\s*x\s*(2160|1440|1080|720|576|540|480|360)\b/
  );

  if (resolutionMatch) {
    return Number(resolutionMatch[1]);
  }

  // Only accept explicit quality tokens in filenames.
  const fileMatch = fileName.match(
    /(?:^|[\s._()[\]-])(2160|1440|1080|720|576|540|480|360)\s*p(?:$|[\s._()[\]-])/i
  );

  if (fileMatch) {
    return Number(fileMatch[1]);
  }

  // Never treat release years such as 2024 or 2025 as video quality.
  return 0;
}

function qualityLabel(variant: MediaVariant): string {
  const value =
    variant.quality?.trim() ||
    variant.resolution?.trim() ||
    "";

  const number = qualityNumber(variant);

  if (number > 0) {
    return `${number}P`;
  }

  return value.toUpperCase() || "QUALITY NOT AVAILABLE";
}

/* Prefer clean, descriptive filenames.
   If equally good, prefer the larger file.
   File size is only a tie-breaker, not proof of better quality. */
function variantScore(variant: MediaVariant): number {
  const original = variant.fileName || "";
  const cleaned = cleanFileName(original);

  let score = 0;

  if (cleaned) score += 100;
  if (!/@[a-zA-Z0-9_]{3,}/.test(original)) score += 100;

  if (cleaned.length >= 20) score += 30;
  if (variant.source) score += 10;
  if (variant.codec) score += 10;
  if (variant.language) score += 10;

  score += Math.min(
    20,
    Math.floor(Math.log2(Math.max(1, variant.fileSize)) / 2)
  );

  return score;
}

/* One best file per quality.
   Display order: 480p -> 720p -> 1080p -> 2160p. */
function sortVariants(
  variants: MediaVariant[]
): MediaVariant[] {
  const groups = new Map<string, MediaVariant[]>();

  for (const variant of variants || []) {
    const number = qualityNumber(variant);
    const key = number > 0 ? String(number) : "unknown";

    const current = groups.get(key) || [];
    current.push(variant);
    groups.set(key, current);
  }

  const selected: MediaVariant[] = [];

  for (const group of groups.values()) {
    const ranked = [...group].sort((a, b) => {
      return variantScore(b) - variantScore(a);
    });

    if (ranked.length > 0) {
      selected.push(ranked[0]);
    }
  }

  return selected.sort((a, b) => {
    const qa = qualityNumber(a);
    const qb = qualityNumber(b);

    if (qa === 0) return 1;
    if (qb === 0) return -1;

    return qa - qb;
  });
}

/* Combine separate backend entries belonging to the same season.
   Keep only one best file for each quality in that season. */
function groupSeasonPacks(
  packs: SeasonPack[]
): SeasonPack[] {
  const grouped = new Map<number, SeasonPack>();

  for (const pack of packs || []) {
    const seasonNumber = Number(pack.seasonNumber) || 0;
    const existing = grouped.get(seasonNumber);

    if (existing) {
      existing.variants.push(...(pack.variants || []));
    } else {
      grouped.set(seasonNumber, {
        seasonNumber,
        title:
          pack.title ||
          `Season ${seasonNumber} Complete`,
        variants: [...(pack.variants || [])],
      });
    }
  }

  return Array.from(grouped.values())
    .map((pack) => ({
      ...pack,
      variants: sortVariants(pack.variants),
    }))
    .sort((a, b) => a.seasonNumber - b.seasonNumber);
}

function EmptyFiles({ message }: { message: string }) {
  return (
    <div className="border-y border-[#303030] py-7 text-center">
      <Video className="mx-auto text-[#777777]" size={27} />
      <p className="mt-3 text-sm font-semibold text-[#aaaaaa]">
        {message}
      </p>
    </div>
  );
}

function QualityLinkRow({
  variant,
}: {
  variant: MediaVariant;
}) {
  const size = formatFileSize(variant.fileSize);

  const details = [
    variant.source,
    variant.codec,
    variant.audio,
    variant.language,
  ].filter(Boolean);

  const fileName = cleanFileName(variant.fileName);

  return (
    <div className="border-b border-[#303030] px-2 py-5 text-center">
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span className="text-[21px] font-bold leading-8 text-[#1688f8] sm:text-[25px]">
          {qualityLabel(variant)}
        </span>

        <span className="text-[20px] text-[#f5c542]">
          ⚡
        </span>

        <span className="text-[20px] font-bold leading-8 text-[#1688f8] sm:text-[25px]">
          [{size}]
        </span>
      </div>

      {details.length > 0 && (
        <p className="mt-2 break-words text-xs font-semibold leading-6 text-[#1688f8] sm:text-sm">
          {details.join(" | ").toUpperCase()}
        </p>
      )}

      {fileName && (
        <p className="mt-2 break-words text-[11px] leading-5 text-[#999999]">
          {fileName}
        </p>
      )}
    </div>
  );
}

function EpisodeBlock({
  episode,
}: {
  episode: EpisodeData;
}) {
  const variants = sortVariants(episode.variants || []);

  return (
    <article className="border-b border-[#303030] py-4">
      <div className="mb-2 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[#ff2929]">
          Episode {String(episode.episodeNumber).padStart(2, "0")}
        </p>

        <h3 className="mt-1 break-words text-base font-bold text-white sm:text-lg">
          {episode.title || `Episode ${episode.episodeNumber}`}
        </h3>
      </div>

      {variants.length > 0 ? (
        <div>
          {variants.map((variant, index) => (
            <QualityLinkRow
              key={variant.id || `${episode.episodeNumber}-${index}`}
              variant={variant}
            />
          ))}
        </div>
      ) : (
        <p className="py-4 text-center text-sm text-[#999999]">
          No quality available for this episode.
        </p>
      )}
    </article>
  );
}

function SeasonPackBlock({
  pack,
}: {
  pack: SeasonPack;
}) {
  const variants = sortVariants(pack.variants || []);

  if (variants.length === 0) return null;

  return (
    <article className="mb-4 border border-[#303030] bg-[#080808]">
      <div className="border-b border-[#303030] py-4 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[#ff2929]">
          Combined Season Pack
        </p>

        <h3 className="mt-1 text-base font-extrabold text-white">
          {pack.title || `Season ${pack.seasonNumber} Complete`}
        </h3>
      </div>

      {variants.map((variant, index) => (
        <QualityLinkRow
          key={variant.id || `pack-${pack.seasonNumber}-${index}`}
          variant={variant}
        />
      ))}
    </article>
  );
}

function LoadingScreen() {
  return (
    <main className="min-h-[45vh] bg-black text-white">
      <ChitroBariLoader fullScreen />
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
    <main className="flex min-h-[45vh] items-center justify-center bg-black px-4 py-10 text-white">
      <div className="w-full max-w-md border border-[#333333] bg-[#080808] p-6 text-center">
        <AlertCircle
          size={30}
          className="mx-auto text-[#ff2929]"
        />

        <h2 className="mt-4 text-xl font-extrabold">
          Unable to Load Files
        </h2>

        <p className="mt-2 break-words text-sm leading-6 text-[#aaaaaa]">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 bg-[#d71920] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#f02028]"
        >
          <RefreshCw size={15} />
          Try Again
        </button>

        <Link
          href="/home"
          className="mt-4 block text-sm text-[#aaaaaa] hover:text-white"
        >
          Return to Home
        </Link>
      </div>
    </main>
  );
}

export default function MediaDetailView({
  id,
}: {
  id: string;
}) {
  const [data, setData] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSeason, setSelectedSeason] = useState<number | null>(
    null
  );

  const loadDetails = useCallback(async () => {
    if (!id?.trim()) {
      setError("Media ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/telegram/media/${encodeURIComponent(id)}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const result = (await response.json()) as DetailResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Media details could not be loaded."
        );
      }

      setData(result.data);

      if (result.data.type === "series") {
        setSelectedSeason(
          result.data.seasons?.[0]?.seasonNumber ?? null
        );
      } else {
        setSelectedSeason(null);
      }
    } catch (err) {
      setData(null);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load media details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !data) {
    return (
      <ErrorScreen
        message={error || "Media not found."}
        onRetry={() => void loadDetails()}
      />
    );
  }

  const isSeries = data.type === "series";

  const seasons = isSeries ? data.seasons || [] : [];

  const seasonPacks = isSeries
    ? groupSeasonPacks(data.seasonPacks || [])
    : [];

  const activeSeason = isSeries
    ? seasons.find(
        (season) => season.seasonNumber === selectedSeason
      ) || null
    : null;

  const episodeCount = isSeries
    ? seasons.reduce(
        (total, season) => total + (season.episodes || []).length,
        0
      )
    : 0;

  const movieVariants = !isSeries
    ? sortVariants(data.variants || [])
    : [];

  const totalFiles = isSeries
    ? seasonPacks.reduce(
        (total, pack) => total + pack.variants.length,
        0
      ) +
      seasons.reduce(
        (total, season) =>
          total +
          season.episodes.reduce(
            (episodeTotal, episode) =>
              episodeTotal +
              sortVariants(episode.variants || []).length,
            0
          ),
        0
      )
    : movieVariants.length;

  return (
    <main className="relative bg-black px-3 pb-8 pt-2 text-white sm:px-6">
      <div className="mx-auto w-full max-w-5xl">
        <section className="border-y border-[#303030] py-5 text-center">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 border border-[#333333] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#dddddd]">
              {isSeries ? (
                <Tv size={13} />
              ) : (
                <Film size={13} />
              )}
              {isSeries ? "Web Series" : "Movie"}
            </span>

            <span className="inline-flex items-center gap-2 border border-[#333333] px-3 py-1.5 text-[11px] font-bold text-[#dddddd]">
              <HardDrive size={13} />
              {totalFiles} Files
            </span>
          </div>

          <h1 className="break-words text-xl font-extrabold leading-snug text-white sm:text-3xl">
            {data.title}
            {!isSeries && data.year ? ` (${data.year})` : ""}
          </h1>

          {isSeries && (
            <p className="mt-3 text-xs font-semibold text-[#aaaaaa]">
              {seasons.length} Seasons&nbsp; | &nbsp;
              {episodeCount} Episodes
            </p>
          )}
        </section>

        {!isSeries && (
          <section className="mt-5">
            <h2 className="py-3 text-center text-2xl font-black italic tracking-wide text-[#ff2929] sm:text-3xl">
              : DOWNLOAD LINKS :
            </h2>

            {movieVariants.length > 0 ? (
              <div className="border-t border-[#303030]">
                {movieVariants.map((variant, index) => (
                  <QualityLinkRow
                    key={variant.id || `movie-${index}`}
                    variant={variant}
                  />
                ))}
              </div>
            ) : (
              <EmptyFiles message="No quality files available." />
            )}
          </section>
        )}

        {isSeries && (
          <section className="mt-5">
            <div className="border-y border-[#303030] py-4 text-center">
              <div className="flex items-center justify-center gap-2">
                <Clapperboard
                  size={19}
                  className="text-[#ff2929]"
                />
                <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                  SERIES DOWNLOAD LINKS
                </h2>
              </div>

              <p className="mt-2 text-xs text-[#999999]">
                Select a season to view its episodes and available qualities.
              </p>
            </div>

            {seasonPacks.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-3 text-center text-lg font-extrabold text-[#ff2929]">
                  COMBINED SEASON PACKS
                </h3>

                {seasonPacks.map((pack) => (
                  <SeasonPackBlock
                    key={pack.seasonNumber}
                    pack={pack}
                  />
                ))}
              </div>
            )}

            {seasons.length === 0 ? (
              seasonPacks.length === 0 ? (
                <EmptyFiles message="No seasons, episodes or combined packs available." />
              ) : null
            ) : (
              <>
                <div className="mt-4 flex gap-2 overflow-x-auto border-b border-[#303030] pb-4">
                  {seasons.map((season) => {
                    const active =
                      selectedSeason === season.seasonNumber;

                    return (
                      <button
                        key={season.seasonNumber}
                        type="button"
                        onClick={() =>
                          setSelectedSeason(season.seasonNumber)
                        }
                        aria-pressed={active}
                        className={`inline-flex shrink-0 items-center gap-2 border px-4 py-3 text-sm font-bold transition ${
                          active
                            ? "border-[#ff2929] bg-[#d71920] text-white"
                            : "border-[#444444] bg-[#101010] text-[#cccccc] hover:border-[#ff2929]"
                        }`}
                      >
                        Season {season.seasonNumber}
                        <ChevronDown size={14} />
                      </button>
                    );
                  })}
                </div>

                {activeSeason ? (
                  <div className="mt-3">
                    <h3 className="border-b border-[#303030] py-4 text-center text-lg font-extrabold text-[#ff2929]">
                      SEASON {activeSeason.seasonNumber}
                    </h3>

                    {activeSeason.episodes.length > 0 ? (
                      <div>
                        {activeSeason.episodes.map((episode) => (
                          <EpisodeBlock
                            key={episode.episodeNumber}
                            episode={episode}
                          />
                        ))}
                      </div>
                    ) : (
                      <EmptyFiles message="No episodes available in this season." />
                    )}
                  </div>
                ) : (
                  <EmptyFiles message="Select a season to view episodes." />
                )}
              </>
            )}
          </section>
        )}

        <div className="mt-7 border-t border-[#303030] pt-5">
          <p className="text-center text-xs leading-6 text-[#888888]">
            {isSeries
              ? "Choose a season, episode or combined pack to view available qualities."
              : "Available qualities are displayed from lowest to highest."}
            <br />
            Stream and Download options will be added separately.
          </p>

          <Link
            href="/home"
            className="mx-auto mt-5 inline-flex items-center gap-2 border border-[#444444] px-4 py-3 text-xs font-bold text-[#cccccc] transition hover:border-[#ff2929] hover:text-white"
          >
            <ArrowLeft size={14} />
            Back to Library
          </Link>
        </div>
      </div>
    </main>
  );
}
