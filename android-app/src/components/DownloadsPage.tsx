
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  RefreshCw,
  X,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Loader2,
  Film,
  HardDrive,
  Play,
  Images,
  Wifi,
} from "lucide-react";

import NativeMedia, { type DownloadTask } from "../lib/native-media";

interface Props {
  onBack: () => void;
}

interface SpeedSample {
  bytes: number;
  time: number;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";

  const mb = bytes / (1024 * 1024);

  return mb >= 1024
    ? `${(mb / 1024).toFixed(2)} GB`
    : `${mb.toFixed(1)} MB`;
}

function formatSpeed(bytesPerSecond: number): string {
  if (!Number.isFinite(bytesPerSecond) || bytesPerSecond <= 0) {
    return "Calculating...";
  }

  if (bytesPerSecond >= 1024 * 1024) {
    return `${(bytesPerSecond / (1024 * 1024)).toFixed(2)} MB/s`;
  }

  return `${(bytesPerSecond / 1024).toFixed(1)} KB/s`;
}

function getStatus(status: DownloadTask["status"]) {
  switch (status) {
    case "downloading":
      return "Downloading";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "failed":
      return "Failed";
    case "paused":
      return "Paused";
    default:
      return "Waiting";
  }
}

export default function DownloadsPage({ onBack }: Props) {
  const [downloads, setDownloads] = useState<DownloadTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [speeds, setSpeeds] = useState<Record<string, number>>({});

  const speedSamples = useRef<Record<string, SpeedSample>>({});

  const loadDownloads = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);

    try {
      const result = await NativeMedia.getDownloads();
      const now = Date.now();

      const order: Record<DownloadTask["status"], number> = {
        downloading: 0,
        queued: 1,
        paused: 2,
        failed: 3,
        completed: 4,
        cancelled: 5,
      };

      const nextSpeeds: Record<string, number> = {};

      for (const item of result.downloads) {
        const previous = speedSamples.current[item.id];

        if (
          item.status === "downloading" &&
          previous &&
          now > previous.time &&
          item.downloadedBytes >= previous.bytes
        ) {
          const elapsed = (now - previous.time) / 1000;
          const difference = item.downloadedBytes - previous.bytes;

          nextSpeeds[item.id] =
            elapsed > 0 ? difference / elapsed : 0;
        } else {
          nextSpeeds[item.id] = 0;
        }

        speedSamples.current[item.id] = {
          bytes: item.downloadedBytes,
          time: now,
        };
      }

      setSpeeds(nextSpeeds);

      const sorted = [...result.downloads].sort(
        (a, b) => order[a.status] - order[b.status]
      );

      setDownloads(sorted);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load downloads."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDownloads();

    const timer = window.setInterval(() => {
      void loadDownloads();
    }, 2000);

    return () => window.clearInterval(timer);
  }, [loadDownloads]);

  async function cancelDownload(id: string) {
    if (busyId) return;

    setBusyId(id);
    setError("");
    setSuccessMessage("");

    try {
      await NativeMedia.cancelDownload({ downloadId: id });
      await loadDownloads(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel download."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function openDownloadedFile(item: DownloadTask) {
    if (opening) return;

    if (!item.savedPath) {
      setError("Saved file path is unavailable.");
      return;
    }

    setOpening(item.id);
    setError("");
    setSuccessMessage("");

    try {
      await NativeMedia.openDownloadedFile({
        savedPath: item.savedPath,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to open video."
      );
    } finally {
      setOpening(null);
    }
  }

  async function saveToGallery(item: DownloadTask) {
    if (saving) return;

    if (!item.savedPath) {
      setError("Saved file path is unavailable.");
      return;
    }

    setSaving(item.id);
    setError("");
    setSuccessMessage("");

    try {
      const result = await NativeMedia.saveToGallery({
        savedPath: item.savedPath,
      });

      setSuccessMessage(
        result.message || "Video saved to Gallery successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save video to Gallery."
      );
    } finally {
      setSaving(null);
    }
  }

  const activeDownloads = downloads.filter((item) =>
    ["downloading", "queued", "paused"].includes(item.status)
  );

  const completedDownloads = downloads.filter(
    (item) => item.status === "completed"
  );

  const otherDownloads = downloads.filter((item) =>
    ["failed", "cancelled"].includes(item.status)
  );

  function DownloadCard({ item }: { item: DownloadTask }) {
    const progress = Math.min(
      100,
      Math.max(0, item.progress || 0)
    );

    const busy = busyId === item.id;
    const active =
      item.status === "downloading" || item.status === "queued";
    const paused = item.status === "paused";
    const completed = item.status === "completed";

    return (
      <article className="group overflow-hidden rounded-2xl border border-red-500/15 bg-gradient-to-br from-[#1c1115] via-[#151014] to-[#101014] p-3.5 shadow-[0_8px_25px_rgba(0,0,0,0.22)] transition-all duration-200 hover:border-red-500/30">
        <div className="flex items-start gap-3">
          <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-red-500/15 bg-red-500/10">
            {completed ? (
              <CheckCircle2 size={27} className="text-emerald-400" />
            ) : (
              <Film size={27} className="text-red-400" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="break-words text-sm font-bold leading-5 text-white">
              {item.title || "ChitroBari Media"}
            </h3>

            <p className="mt-1 break-all text-[10px] text-gray-500">
              {item.fileName || "Media file"}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-1 text-[9px] font-bold ${
                  completed
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                    : item.status === "failed"
                    ? "border-red-500/20 bg-red-500/10 text-red-300"
                    : item.status === "cancelled"
                    ? "border-gray-500/20 bg-gray-500/10 text-gray-400"
                    : "border-red-500/20 bg-red-500/10 text-red-300"
                }`}
              >
                {getStatus(item.status)}
              </span>

              <span className="text-[10px] text-gray-500">
                {formatBytes(item.downloadedBytes)}
                {item.totalBytes > 0 &&
                  ` / ${formatBytes(item.totalBytes)}`}
              </span>
            </div>
          </div>
        </div>

        {(active || paused) && (
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between gap-2 text-[10px]">
              <span className="font-semibold text-gray-400">
                Download progress
              </span>

              <span className="font-black tabular-nums text-red-300">
                {progress}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-700 via-red-500 to-orange-400 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-gray-500">
              <span className="flex items-center gap-1.5">
                <Wifi size={12} className="text-red-400" />
                {item.status === "downloading"
                  ? "Network speed"
                  : getStatus(item.status)}
              </span>

              <span className="tabular-nums">
                {item.status === "downloading"
                  ? formatSpeed(speeds[item.id] || 0)
                  : "—"}
              </span>
            </div>
          </div>
        )}

        {completed && (
          <div className="mt-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <CheckCircle2 size={15} />
              Download completed successfully
            </p>

            <button
              type="button"
              disabled={!item.savedPath || opening === item.id}
              onClick={() => void openDownloadedFile(item)}
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-red-500 px-4 py-3 text-xs font-black text-white shadow-lg shadow-red-950/20 transition-all duration-200 active:scale-[0.98] disabled:opacity-40"
            >
              {opening === item.id ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Play size={16} fill="currentColor" />
              )}
              {opening === item.id ? "OPENING..." : "OPEN VIDEO"}
            </button>

            <button
              type="button"
              disabled={!item.savedPath || saving === item.id}
              onClick={() => void saveToGallery(item)}
              className="mt-2 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300 transition-all duration-200 active:scale-[0.98] disabled:opacity-40"
            >
              {saving === item.id ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Images size={15} />
              )}
              {saving === item.id ? "SAVING..." : "SAVE TO GALLERY"}
            </button>
          </div>
        )}

        {(active || paused) && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              disabled={!!busyId}
              onClick={() => void cancelDownload(item.id)}
              className="flex min-h-9 items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-[10px] font-black text-red-300 transition-all duration-200 hover:bg-red-500/20 active:scale-95 disabled:opacity-50"
            >
              {busy ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <X size={13} />
              )}
              {busy ? "CANCELLING..." : "CANCEL DOWNLOAD"}
            </button>
          </div>
        )}

        {item.status === "failed" && (
          <div className="mt-3 rounded-xl border border-red-500/15 bg-red-500/10 p-3">
            <p className="text-xs font-bold text-red-400">
              Download failed
            </p>
            <p className="mt-1 break-words text-[11px] leading-5 text-red-300/80">
              {item.error || "No error details were returned by Android."}
            </p>
          </div>
        )}

        {item.status === "cancelled" && (
          <p className="mt-3 text-xs text-gray-500">
            Download cancelled.
          </p>
        )}

        {paused && (
          <p className="mt-3 text-[10px] text-amber-300/80">
            This download is paused. You can cancel it here.
          </p>
        )}
      </article>
    );
  }

  return (
    <main className="min-h-[100svh] overflow-x-hidden bg-[#090909] px-3 pb-10 pt-4 text-white sm:px-5">
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-[#191014] px-3 py-2.5 text-xs font-bold text-gray-300 transition-all duration-200 active:scale-95"
          >
            <ArrowLeft size={16} />
            BACK
          </button>

          <button
            type="button"
            onClick={() => void loadDownloads(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-300 transition-all duration-200 active:scale-95 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            REFRESH
          </button>
        </header>

        <section className="relative mb-5 overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-br from-[#281016] via-[#191015] to-[#101014] p-4 shadow-[0_12px_35px_rgba(0,0,0,0.25)]">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-red-600/10 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10">
              <Download size={29} className="text-red-400" />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-black tracking-[0.25em] text-red-400">
                CHITROBARI
              </p>

              <h1 className="mt-1 text-2xl font-black">
                Downloads
              </h1>

              <p className="mt-1 text-[11px] text-gray-400">
                Your download activity
              </p>
            </div>
          </div>

          <div className="relative mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-red-500/10 bg-black/25 p-3 text-center">
              <p className="text-xl font-black tabular-nums text-red-300">
                {activeDownloads.length}
              </p>
              <p className="mt-1 text-[9px] font-bold tracking-wider text-gray-500">
                ACTIVE
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/10 bg-black/25 p-3 text-center">
              <p className="text-xl font-black tabular-nums text-emerald-300">
                {completedDownloads.length}
              </p>
              <p className="mt-1 text-[9px] font-bold tracking-wider text-gray-500">
                COMPLETED
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-black/25 p-3 text-center">
              <p className="text-xl font-black tabular-nums text-white">
                {downloads.length}
              </p>
              <p className="mt-1 text-[9px] font-bold tracking-wider text-gray-500">
                TOTAL
              </p>
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-950/30 p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />

            <div className="min-w-0 flex-1">
              <p className="break-words text-xs leading-5 text-red-300">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setError("")}
                className="mt-2 text-[10px] font-bold text-gray-400 underline"
              >
                DISMISS
              </button>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-950/30 p-4">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />

            <div className="min-w-0 flex-1">
              <p className="break-words text-xs leading-5 text-emerald-300">
                {successMessage}
              </p>

              <button
                type="button"
                onClick={() => setSuccessMessage("")}
                className="mt-2 text-[10px] font-bold text-gray-400 underline"
              >
                DISMISS
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={34} className="animate-spin text-red-400" />
            <p className="mt-4 text-xs text-gray-400">
              Loading your downloads...
            </p>
          </div>
        ) : downloads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-red-500/20 bg-[#130e11] px-5 py-14 text-center">
            <HardDrive size={42} className="mx-auto text-red-400/50" />

            <h2 className="mt-4 text-lg font-bold text-gray-200">
              No Downloads Yet
            </h2>

            <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-gray-500">
              Your active and completed downloads will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {activeDownloads.length > 0 && (
              <section>
                <h2 className="mb-3 flex items-center gap-2 text-xs font-black tracking-wider text-red-300">
                  <Clock3 size={16} />
                  IN PROGRESS
                </h2>

                <div className="space-y-3">
                  {activeDownloads.map((item) => (
                    <DownloadCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            {completedDownloads.length > 0 && (
              <section>
                <h2 className="mb-3 flex items-center gap-2 text-xs font-black tracking-wider text-emerald-300">
                  <CheckCircle2 size={16} />
                  COMPLETED
                </h2>

                <div className="space-y-3">
                  {completedDownloads.map((item) => (
                    <DownloadCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            {otherDownloads.length > 0 && (
              <section>
                <h2 className="mb-3 text-xs font-black tracking-wider text-gray-400">
                  OTHER DOWNLOADS
                </h2>

                <div className="space-y-3">
                  {otherDownloads.map((item) => (
                    <DownloadCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-[9px] font-bold tracking-[0.25em] text-gray-700">
          CHITROBARI • DOWNLOAD MANAGER
        </p>
      </div>
    </main>
  );
}
