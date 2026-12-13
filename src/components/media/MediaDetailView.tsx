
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

function qualityNumber(variant: MediaVariant): number {
  const value = variant.quality || variant.resolution || "";
  const match = value.match(/(\d{3,4})/);
  return match ? Number(match[1]) : 0;
}

function sortVariants(variants: MediaVariant[]) {
  return [...variants].sort(
    (a, b) => qualityNumber(b) - qualityNumber(a)
  );
}

function qualityLabel(variant: MediaVariant): string {
  return (
    variant.quality?.trim().toUpperCase() ||
    variant.resolution?.trim().toUpperCase() ||
    "QUALITY NOT AVAILABLE"
  );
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

/*
 * A quality row is intentionally displayed as a link-style item.
 * It does not start streaming or downloading yet.
 * The next-page quality route will be connected later.
 */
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

  return (
    <div className="border-b border-[#303030] px-2 py-5 text-center">
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span className="text-[21px] font-bold leading-8 text-[#1688f8] sm:text-[25px]">
          {qualityLabel(variant)}
        </span>

        <span className="text-[20px] text-[#f5c542]">⚡</span>

        <span className="text-[20px] font-bold leading-8 text-[#1688f8] sm:text-[25px]">
          [{size}]
        </span>
      </div>

      {details.length > 0 && (
        <p className="mt-2 break-words text-xs font-semibold leading-6 text-[#1688f8] sm:text-sm">
          {details.join(" | ")}
        </p>
      )}

      {variant.fileName && (
        <p className="mt-2 break-all text-[11px] leading-5 text-[#999999]">
          {variant.fileName}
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
  const variants = sortVariants(episode.variants);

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
          {variants.map((variant) => (
            <QualityLinkRow
              key={variant.id}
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
          result.data.seasons[0]?.seasonNumber ?? null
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
  const seasons = isSeries ? data.seasons : [];

  const activeSeason = isSeries
    ? seasons.find(
        (season) => season.seasonNumber === selectedSeason
      ) || null
    : null;

  const episodeCount = isSeries
    ? seasons.reduce(
        (total, season) => total + season.episodes.length,
        0
      )
    : 0;

  const totalFiles = isSeries
    ? seasons.reduce(
        (total, season) =>
          total +
          season.episodes.reduce(
            (episodeTotal, episode) =>
              episodeTotal + episode.variants.length,
            0
          ),
        0
      )
    : data.variants.length;

  return (
    <main className="relative bg-black px-3 pb-8 pt-2 text-white sm:px-6">
      <div className="mx-auto w-full max-w-5xl">
        {/* File title and summary */}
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

        {/* Movie download links */}
        {!isSeries && (
          <section className="mt-5">
            <h2 className="py-3 text-center text-2xl font-black italic tracking-wide text-[#ff2929] sm:text-3xl">
              : DOWNLOAD LINKS :
            </h2>

            {data.variants.length > 0 ? (
              <div className="border-t border-[#303030]">
                {sortVariants(data.variants).map((variant) => (
                  <QualityLinkRow
                    key={variant.id}
                    variant={variant}
                  />
                ))}
              </div>
            ) : (
              <EmptyFiles message="No quality files available." />
            )}
          </section>
        )}

        {/* Series: seasons and episodes are displayed separately */}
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

            {seasons.length === 0 ? (
              <EmptyFiles message="No seasons or episodes available." />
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

        {/* Footer note and navigation */}
        <div className="mt-7 border-t border-[#303030] pt-5">
          <p className="text-center text-xs leading-6 text-[#888888]">
            {isSeries
              ? "Choose a season and episode to view the available file qualities."
              : "Choose a quality from the available file list."}
            <br />
            Stream and Download options will be added on the next page.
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
