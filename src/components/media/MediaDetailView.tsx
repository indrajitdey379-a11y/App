
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clapperboard,
  Download,
  Film,
  HardDrive,
  Info,
  Loader2,
  MonitorPlay,
  Play,
  RefreshCw,
  ShieldCheck,
  Tv,
  Video,
  AlertCircle,
} from "lucide-react";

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

interface DeliveryResponse {
  success: boolean;
  message?: string;
  data?: {
    ticketId: string;
    mediaId: string;
    mode: "stream" | "download";
    deliveryUrl: string;
    expiresAt: string;
  };
}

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
    variant.quality?.toUpperCase() ||
    variant.resolution?.toUpperCase() ||
    "QUALITY N/A"
  );
}

function totalVariants(data: DetailData): number {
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

function LoadingScreen() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#071018] px-4 text-white">
      <div className="text-center">
        <Loader2
          size={38}
          className="mx-auto animate-spin text-emerald-400"
        />
        <h2 className="mt-4 text-lg font-bold">
          Loading Details
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Preparing your media information...
        </p>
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
    <main className="flex min-h-[75vh] items-center justify-center bg-[#071018] px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-2xl border border-red-400/20 bg-[#101b24] p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-red-400/10 text-red-400">
          <AlertCircle size={27} />
        </div>

        <h2 className="mt-4 text-xl font-extrabold">
          Unable to Load Media
        </h2>

        <p className="mt-2 break-words text-sm leading-6 text-slate-400">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-[#06130f] hover:bg-emerald-400"
        >
          <RefreshCw size={15} />
          Try Again
        </button>

        <Link
          href="/home"
          className="mt-4 block text-sm text-slate-400 hover:text-white"
        >
          Return to Home
        </Link>
      </div>
    </main>
  );
}

/* Stream and Download */

function DeliveryActions({
  mediaId,
}: {
  mediaId: string;
}) {
  const [busy, setBusy] = useState<
    "stream" | "download" | null
  >(null);

  const [error, setError] = useState("");

  async function startDelivery(
    mode: "stream" | "download"
  ) {
    if (busy || !mediaId) return;

    setError("");

    // Open a tab immediately from the user's click.
    const popup = window.open("about:blank", "_blank");

    if (!popup) {
      setError("Allow pop-ups in your browser and try again.");
      return;
    }

    try {
      popup.document.title = "CHITROBARI";
      popup.document.body.innerHTML =
        "<p style='font-family:Arial;padding:24px;background:#071018;color:white'>Preparing media...</p>";
    } catch {
      // The popup may restrict document access.
    }

    setBusy(mode);

    try {
      const response = await fetch("/api/telegram/delivery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          mediaId,
          mode,
        }),
        cache: "no-store",
      });

      const result =
        (await response.json()) as DeliveryResponse;

      if (
        !response.ok ||
        !result.success ||
        !result.data?.deliveryUrl
      ) {
        throw new Error(
          result.message || "Unable to prepare this media."
        );
      }

      const ticket = result.data;

      if (
        ticket.mediaId !== mediaId ||
        ticket.mode !== mode
      ) {
        throw new Error("Invalid delivery ticket.");
      }

      const expiry = Date.parse(ticket.expiresAt);

      if (!Number.isFinite(expiry) || expiry <= Date.now()) {
        throw new Error("The delivery ticket has expired.");
      }

      const target = new URL(ticket.deliveryUrl);

      if (
        target.protocol !== "https:" &&
        target.protocol !== "http:"
      ) {
        throw new Error("Invalid delivery URL.");
      }

      if (popup.closed) {
        throw new Error(
          "The delivery tab was closed. Please try again."
        );
      }

      popup.location.href = target.toString();
    } catch (err) {
      if (popup && !popup.closed) {
        popup.close();
      }

      setError(
        err instanceof Error
          ? err.message
          : "Delivery request failed."
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-3">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => startDelivery("stream")}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2.5 text-xs font-extrabold text-[#06130f] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy === "stream" ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Play size={15} fill="currentColor" />
          )}
          {busy === "stream" ? "Preparing..." : "Stream"}
        </button>

        <button
          type="button"
          disabled={busy !== null}
          onClick={() => startDelivery("download")}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-emerald-300/20 bg-emerald-300/[0.07] px-3 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-300/[0.14] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy === "download" ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Download size={15} />
          )}
          {busy === "download" ? "Preparing..." : "Download"}
        </button>
      </div>

      {error && (
        <p className="mt-2 break-words text-xs leading-5 text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/* One quality option */

function QualityCard({
  variant,
}: {
  variant: MediaVariant;
}) {
  return (
    <article className="min-w-0 rounded-xl border border-white/[0.08] bg-[#101d26] p-3 transition hover:border-emerald-300/25">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
            <MonitorPlay size={18} />
          </div>

          <div className="min-w-0">
            <h4 className="truncate text-sm font-extrabold text-white">
              {qualityLabel(variant)}
            </h4>
            <p className="text-[10px] text-slate-500">
              Available quality
            </p>
          </div>
        </div>

        <ShieldCheck
          size={16}
          className="shrink-0 text-emerald-400"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-black/20 p-2">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <HardDrive size={11} />
            File Size
          </div>
          <p className="mt-1 truncate text-xs font-semibold text-slate-200">
            {formatFileSize(variant.fileSize)}
          </p>
        </div>

        <div className="rounded-lg bg-black/20 p-2">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Video size={11} />
            Print
          </div>
          <p className="mt-1 truncate text-xs font-semibold text-slate-200">
            {variant.source || "Not specified"}
          </p>
        </div>

        <div className="rounded-lg bg-black/20 p-2">
          <p className="text-[10px] text-slate-500">Codec</p>
          <p className="mt-1 truncate text-xs font-semibold text-slate-200">
            {variant.codec || "N/A"}
          </p>
        </div>

        <div className="rounded-lg bg-black/20 p-2">
          <p className="text-[10px] text-slate-500">Language</p>
          <p className="mt-1 truncate text-xs font-semibold text-slate-200">
            {variant.language || variant.audio || "N/A"}
          </p>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {variant.resolution && (
          <span className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] text-slate-400">
            {variant.resolution}
          </span>
        )}

        {variant.audio && (
          <span className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] text-slate-400">
            {variant.audio}
          </span>
        )}
      </div>

      <DeliveryActions mediaId={variant.id} />
    </article>
  );
}

function EmptyVariants() {
  return (
    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-6 text-center">
      <Video size={28} className="mx-auto text-slate-500" />
      <p className="mt-3 text-sm font-semibold text-slate-300">
        No quality information found
      </p>
      <p className="mt-1 text-xs text-slate-500">
        No matching video file is available in this group.
      </p>
    </div>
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

  const [selectedSeason, setSelectedSeason] = useState<
    number | null
  >(null);

  const loadDetails = useCallback(async () => {
    if (!id || !id.trim()) {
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

      const result =
        (await response.json()) as DetailResponse;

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
    loadDetails();
  }, [loadDetails]);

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

  const seasons = isSeries ? data.seasons : [];

  const activeSeason =
    isSeries
      ? seasons.find(
          (season) => season.seasonNumber === selectedSeason
        ) || null
      : null;

  const episodeCount = isSeries
    ? seasons.reduce(
        (count, season) => count + season.episodes.length,
        0
      )
    : 0;

  const variantsCount = totalVariants(data);

  return (
    <main className="min-h-screen bg-[#071018] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-10 h-80 w-80 rounded-full bg-emerald-500/[0.07] blur-[120px]" />
        <div className="absolute -right-40 top-80 h-80 w-80 rounded-full bg-cyan-500/[0.06] blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/[0.07] bg-[#08131b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/home"
            className="flex items-center gap-2 text-base font-black"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-[#06130f]">
              <Clapperboard size={19} />
            </span>
            <span>
              CHITRO<span className="text-emerald-400">BARI</span>
            </span>
          </Link>

          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-bold text-slate-300 hover:border-emerald-300/30 hover:text-white"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
        {/* Title Panel */}
        <section className="overflow-hidden rounded-2xl border border-emerald-300/10 bg-gradient-to-br from-[#123039] via-[#10212a] to-[#0c1821] p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">
              {isSeries ? <Tv size={12} /> : <Film size={12} />}
              {isSeries ? "Web Series" : "Movie"}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[10px] font-bold text-slate-300">
              <ShieldCheck size={12} />
              Catalogue
            </span>
          </div>

          <h1 className="mt-4 break-words text-2xl font-black leading-tight sm:text-4xl">
            {data.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
            {!isSeries && data.year && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={14} />
                {data.year}
              </span>
            )}

            {isSeries && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Tv size={14} />
                  {seasons.length} Seasons
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Clapperboard size={14} />
                  {episodeCount} Episodes
                </span>
              </>
            )}

            <span className="inline-flex items-center gap-1.5">
              <Video size={14} />
              {variantsCount} Quality Files
            </span>
          </div>

          <p className="mt-4 max-w-2xl text-xs leading-6 text-slate-400 sm:text-sm">
            {isSeries
              ? "Choose a season and episode, then select the available quality."
              : "Select your preferred quality to stream or download."}
          </p>
        </section>

        {/* Movie qualities */}
        {!isSeries && (
          <section className="mt-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.18em] text-emerald-400">
                  AVAILABLE PRINTS
                </p>
                <h2 className="mt-1 text-lg font-extrabold">
                  Select Quality
                </h2>
              </div>

              <span className="rounded-lg bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-200">
                {data.variants.length} Options
              </span>
            </div>

            {data.variants.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sortVariants(data.variants).map((variant) => (
                  <QualityCard
                    key={variant.id}
                    variant={variant}
                  />
                ))}
              </div>
            ) : (
              <EmptyVariants />
            )}
          </section>
        )}

        {/* Series */}
        {isSeries && (
          <section className="mt-7">
            <div className="mb-4">
              <p className="text-[10px] font-extrabold tracking-[0.18em] text-emerald-400">
                SERIES LIBRARY
              </p>
              <h2 className="mt-1 text-lg font-extrabold">
                Seasons & Episodes
              </h2>
            </div>

            {seasons.length === 0 ? (
              <EmptyVariants />
            ) : (
              <>
                <div className="flex gap-2 overflow-x-auto pb-3">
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
                        className={`shrink-0 rounded-lg border px-4 py-2.5 text-xs font-bold transition ${
                          active
                            ? "border-emerald-400/40 bg-emerald-500 text-[#06130f]"
                            : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-emerald-300/30"
                        }`}
                      >
                        Season {season.seasonNumber}
                      </button>
                    );
                  })}
                </div>

                {activeSeason && (
                  <div className="mt-3 space-y-3">
                    {activeSeason.episodes.map((episode) => (
                      <article
                        key={episode.episodeNumber}
                        className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1a23]"
                      >
                        <div className="flex items-center justify-between gap-3 px-4 py-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                              Episode {String(episode.episodeNumber).padStart(2, "0")}
                            </p>

                            <h3 className="mt-1 truncate text-sm font-bold text-white">
                              {episode.title}
                            </h3>
                          </div>

                          <span className="shrink-0 rounded-md bg-white/[0.05] px-2 py-1 text-[10px] font-bold text-slate-400">
                            {episode.variants.length} Quality
                          </span>
                        </div>

                        <div className="border-t border-white/[0.06] p-3">
                          {episode.variants.length > 0 ? (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              {sortVariants(episode.variants).map(
                                (variant) => (
                                  <QualityCard
                                    key={variant.id}
                                    variant={variant}
                                  />
                                )
                              )}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500">
                              No quality available for this episode.
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Information */}
        <section className="mt-8 rounded-xl border border-white/[0.07] bg-[#0d1922] p-4">
          <div className="flex items-start gap-3">
            <Info
              size={18}
              className="mt-0.5 shrink-0 text-emerald-300"
            />

            <div>
              <h3 className="text-sm font-bold text-white">
                About this media
              </h3>
              <p className="mt-1 text-xs leading-6 text-slate-400">
                Quality, source, codec, language and file-size
                information is shown from the available media
                records. Some information may not be available
                for every file.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-7 border-t border-white/[0.07] pt-5">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-slate-300 hover:border-emerald-300/30 hover:text-white"
          >
            <ArrowLeft size={14} />
            Back to Library
          </Link>
        </div>
      </div>
    </main>
  );
}
