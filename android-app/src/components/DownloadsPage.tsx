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
  Pause,
  RotateCcw,
  Images,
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

  async function pauseDownload(id: string) {
    if (busyId) return;

    setBusyId(id);
    setError("");

    try {
      await NativeMedia.pauseDownload({ downloadId: id });
      await loadDownloads(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to pause download."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function resumeDownload(id: string) {
    if (busyId) return;

    setBusyId(id);
    setError("");

    try {
      const result = await NativeMedia.resumeDownload({
        downloadId: id,
      });

      if (!result?.downloadId) {
        throw new Error("Resume request did not return a download ID.");
      }

      let found = false;

      for (let attempt = 0; attempt < 8; attempt++) {
        await new Promise(resolve => window.setTimeout(resolve, 500));

        const latest = await NativeMedia.getDownloads();

        const newTask = latest.downloads.find(
          item => item.id === result.downloadId
        );

        if (newTask) {
          found = true;
          break;
        }
      }

      await loadDownloads(true);

      if (!found) {
        setError(
          "Resume was accepted, but the new download is not visible yet. Please refresh."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to resume download."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function cancelDownload(id: string) {
    if (busyId) return;

    setBusyId(id);
    setError("");

    try {
      await NativeMedia.cancelDownload({ downloadId: id });
      await loadDownloads(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel download."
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

    try {
      const result = await NativeMedia.saveToGallery({
        savedPath: item.savedPath,
      });

      setError(result.message || "Video saved to Gallery.");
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

  const activeDownloads = downloads.filter(item =>
    ["downloading", "queued", "paused"].includes(item.status)
  );

  const completedDownloads = downloads.filter(
    item => item.status === "completed"
  );

  const otherDownloads = downloads.filter(item =>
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
      <article className="rounded-2xl border border-white/10 bg-[#151720] p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
            {completed ? (
              <CheckCircle2 size={26} className="text-emerald-400" />
            ) : (
              <Film size={26} className="text-blue-400" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="break-words text-sm font-bold text-white">
              {item.title || "ChitroBari Media"}
            </h3>

            <p className="mt-1 break-all text-[10px] text-gray-500">
              {item.fileName || "Media file"}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-bold text-gray-300">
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
            <div className="mb-2 flex flex-wrap justify-between gap-2 text-[10px] text-gray-400">
              <span>Download progress</span>
              <span>{progress}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-2 flex justify-between text-[10px] text-gray-500">
              <span>
                {item.status === "downloading"
                  ? "Network speed"
                  : getStatus(item.status)}
              </span>

              <span>
                {item.status === "downloading"
                  ? formatSpeed(speeds[item.id] || 0)
                  : "—"}
              </span>
            </div>
          </div>
        )}

        {completed && (
          <div className="mt-4">
            <p className="flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 size={15} />
              Download completed successfully
            </p>

            <button
              type="button"
              disabled={!item.savedPath || opening === item.id}
              onClick={() => void openDownloadedFile(item)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-black text-white disabled:opacity-40"
            >
              {opening === item.id ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Play size={16} />
              )}
              {opening === item.id ? "OPENING..." : "OPEN VIDEO"}
            </button>

            <button
              type="button"
              disabled={!item.savedPath || saving === item.id}
              onClick={() => void saveToGallery(item)}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-300 disabled:opacity-40"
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

        {active && (
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={!!busyId}
              onClick={() => void pauseDownload(item.id)}
              className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-[10px] font-bold text-amber-300 disabled:opacity-50"
            >
              {busy ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Pause size={13} />
              )}
              PAUSE
            </button>

            <button
              type="button"
              disabled={!!busyId}
              onClick={() => void cancelDownload(item.id)}
              className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-[10px] font-bold text-red-300 disabled:opacity-50"
            >
              <X size={13} />
              CANCEL
            </button>
          </div>
        )}

        {paused && (
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={!!busyId}
              onClick={() => void resumeDownload(item.id)}
              className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-[10px] font-bold text-emerald-300 disabled:opacity-50"
            >
              {busy ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <RotateCcw size={13} />
              )}
              RESUME
            </button>

            <button
              type="button"
              disabled={!!busyId}
              onClick={() => void cancelDownload(item.id)}
              className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-[10px] font-bold text-red-300 disabled:opacity-50"
            >
              <X size={13} />
              CANCEL
            </button>
          </div>
        )}

        {item.status === "failed" && (
          <div className="mt-3 rounded-lg bg-red-500/10 p-3">
            <p className="text-xs font-bold text-red-400">
              Download failed
            </p>
            <p className="mt-1 break-words text-[11px] leading-5 text-red-300">
              {item.error || "No error details were returned by Android."}
            </p>
          </div>
        )}

        {item.status === "cancelled" && (
          <p className="mt-3 text-xs text-gray-500">
            Download cancelled.
          </p>
        )}
      </article>
    );
  }

  return (
    <main className="min-h-[100svh] bg-[#090a10] px-3 pb-10 pt-4 text-white sm:px-5">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-bold text-gray-300"
          >
            <ArrowLeft size={16} />
            BACK
          </button>

          <button
            type="button"
            onClick={() => void loadDownloads(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-3 py-2.5 text-xs font-bold text-blue-300 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            REFRESH
          </button>
        </header>

        <section className="mb-6 rounded-2xl border border-white/10 bg-gradient-to-br from-[#171b29] to-[#10111a] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15">
              <Download size={29} className="text-blue-400" />
            </div>

            <div>
              <p className="text-[10px] font-bold tracking-[0.25em] text-blue-300">
                CHITROBARI
              </p>
              <h1 className="mt-1 text-2xl font-black">Downloads</h1>
              <p className="mt-1 text-xs text-gray-400">
                Your download activity
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-black/20 p-3 text-center">
              <p className="text-xl font-black text-blue-300">
                {activeDownloads.length}
              </p>
              <p className="mt-1 text-[9px] text-gray-500">ACTIVE</p>
            </div>

            <div className="rounded-xl bg-black/20 p-3 text-center">
              <p className="text-xl font-black text-emerald-300">
                {completedDownloads.length}
              </p>
              <p className="mt-1 text-[9px] text-gray-500">COMPLETED</p>
            </div>

            <div className="rounded-xl bg-black/20 p-3 text-center">
              <p className="text-xl font-black text-gray-300">
                {downloads.length}
              </p>
              <p className="mt-1 text-[9px] text-gray-500">TOTAL</p>
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
            <AlertCircle size={18} className="shrink-0 text-red-400" />
            <p className="text-xs leading-5 text-red-300">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={34} className="animate-spin text-blue-400" />
            <p className="mt-4 text-xs text-gray-400">
              Loading your downloads...
            </p>
          </div>
        ) : downloads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-14 text-center">
            <HardDrive size={42} className="mx-auto text-gray-600" />
            <h2 className="mt-4 text-lg font-bold text-gray-300">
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
                <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
                  <Clock3 size={17} className="text-blue-400" />
                  IN PROGRESS
                </h2>
                <div className="space-y-3">
                  {activeDownloads.map(item => (
                    <DownloadCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            {completedDownloads.length > 0 && (
              <section>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
                  <CheckCircle2 size={17} className="text-emerald-400" />
                  COMPLETED
                </h2>
                <div className="space-y-3">
                  {completedDownloads.map(item => (
                    <DownloadCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            {otherDownloads.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm font-black text-gray-400">
                  OTHER DOWNLOADS
                </h2>
                <div className="space-y-3">
                  {otherDownloads.map(item => (
                    <DownloadCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-[10px] tracking-[0.25em] text-gray-700">
          CHITROBARI • DOWNLOAD MANAGER
        </p>
      </div>
    </main>
  );
}
