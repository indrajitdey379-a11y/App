
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Database,
  Download,
  RefreshCw,
  Trash2,
  HardDrive,
  Smartphone,
  Info,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

import {
  clearOfflineCache,
  getCacheStorageInfo,
  type CacheStorageInfo,
} from "../lib/offline-cache";

import NativeMedia from "../lib/native-media";

interface Props {
  onBack: () => void;
}

const DOWNLOAD_TARGET_BYTES = 40 * 1024 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";

  const gb = bytes / (1024 * 1024 * 1024);

  if (gb >= 1) return `${gb.toFixed(2)} GB`;

  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function StorageBar({
  used,
  limit,
}: {
  used: number;
  limit: number;
}) {
  const percentage =
    limit > 0
      ? Math.min(100, Math.max(0, (used / limit) * 100))
      : 0;

  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full bg-gradient-to-r from-red-700 via-red-500 to-orange-400 transition-all duration-500"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export default function SettingsPage({ onBack }: Props) {
  const [cache, setCache] = useState<CacheStorageInfo | null>(null);
  const [downloadBytes, setDownloadBytes] = useState(0);
  const [downloadCount, setDownloadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadSettings = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);

    setError("");

    try {
      const [cacheInfo, downloadResult] = await Promise.all([
        getCacheStorageInfo(),
        NativeMedia.getDownloads(),
      ]);

      const completed = downloadResult.downloads.filter(
        (item) => item.status === "completed"
      );

      const total = completed.reduce(
        (sum, item) => sum + Math.max(0, item.downloadedBytes || 0),
        0
      );

      setCache(cacheInfo);
      setDownloadBytes(total);
      setDownloadCount(completed.length);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load storage information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();

    const timer = window.setInterval(() => {
      void loadSettings();
    }, 10000);

    return () => window.clearInterval(timer);
  }, [loadSettings]);

  async function handleClearCache() {
    if (clearing) return;

    const confirmed = window.confirm(
      "Clear all ChitroBari offline cache? Downloaded video files will not be deleted."
    );

    if (!confirmed) return;

    setClearing(true);
    setError("");
    setMessage("");

    try {
      await clearOfflineCache();
      await loadSettings();

      setMessage("Offline cache cleared successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to clear offline cache."
      );
    } finally {
      setClearing(false);
    }
  }

  const downloadRemaining = Math.max(
    0,
    DOWNLOAD_TARGET_BYTES - downloadBytes
  );

  return (
    <main className="min-h-[70svh] bg-[#090909] px-4 pb-8 pt-5 text-white">
      <div className="mx-auto max-w-lg">

        {/* Header */}
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white active:scale-95"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black tracking-[0.23em] text-orange-300">
              CHITROBARI
            </p>
            <h1 className="text-xl font-black">
              App Settings
            </h1>
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadSettings(true)}
            aria-label="Refresh storage information"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-orange-300 disabled:opacity-50"
          >
            {refreshing ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <RefreshCw size={17} />
            )}
          </button>
        </header>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 size={16} />
            {message}
          </div>
        )}

        {/* Cache */}
        <section className="mb-5 rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#21140f] to-[#111010] p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-500/10 text-orange-300">
              <Database size={21} />
            </div>

            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-orange-300">
                OFFLINE STORAGE
              </p>
              <h2 className="text-base font-black">
                Cache Management
              </h2>
            </div>
          </div>

          {loading || !cache ? (
            <div className="flex items-center gap-2 py-5 text-xs text-gray-400">
              <Loader2 size={16} className="animate-spin" />
              Reading cache information...
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] text-gray-400">
                    Cache Used
                  </p>
                  <p className="mt-1 text-2xl font-black tabular-nums">
                    {formatBytes(cache.usedBytes)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-gray-400">
                    Maximum Limit
                  </p>
                  <p className="mt-1 text-sm font-black text-orange-300">
                    2 GB
                  </p>
                </div>
              </div>

              <StorageBar
                used={cache.usedBytes}
                limit={cache.limitBytes}
              />

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="text-[9px] text-gray-500">
                    Remaining Cache
                  </p>
                  <p className="mt-1 text-sm font-black text-emerald-300">
                    {formatBytes(cache.remainingBytes)}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="text-[9px] text-gray-500">
                    Saved Entries
                  </p>
                  <p className="mt-1 text-sm font-black">
                    {cache.entryCount}
                  </p>
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            disabled={clearing || loading}
            onClick={() => void handleClearCache()}
            className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-600/15 px-4 py-3 text-xs font-black text-red-300 transition active:scale-[0.98] disabled:opacity-50"
          >
            {clearing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
            {clearing ? "CLEARING CACHE..." : "CLEAR CACHE"}
          </button>

          <p className="mt-3 text-[10px] leading-5 text-gray-500">
            Cache contains saved catalogue and media details.
            Clearing it does not delete downloaded video files.
          </p>
        </section>

        {/* Downloads */}
        <section className="mb-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-400/20 bg-red-500/10 text-red-300">
              <Download size={21} />
            </div>

            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-red-300">
                VIDEO STORAGE
              </p>
              <h2 className="text-base font-black">
                Download Storage
              </h2>
            </div>
          </div>

          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] text-gray-400">
                Completed Downloads
              </p>
              <p className="mt-1 text-2xl font-black tabular-nums">
                {formatBytes(downloadBytes)}
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-gray-400">
                Target Limit
              </p>
              <p className="mt-1 text-sm font-black text-orange-300">
                40 GB
              </p>
            </div>
          </div>

          <StorageBar
            used={downloadBytes}
            limit={DOWNLOAD_TARGET_BYTES}
          />

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-black/20 p-3">
              <p className="text-[9px] text-gray-500">
                Completed Files
              </p>
              <p className="mt-1 text-sm font-black">
                {downloadCount}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/20 p-3">
              <p className="text-[9px] text-gray-500">
                Target Remaining
              </p>
              <p className="mt-1 text-sm font-black text-emerald-300">
                {formatBytes(downloadRemaining)}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-orange-500/15 bg-orange-500/[0.06] p-3">
            <Info size={15} className="mt-0.5 shrink-0 text-orange-300" />
            <p className="text-[10px] leading-5 text-gray-400">
              40 GB is currently a display target, not an enforced
              download limit. Actual device free space is not yet
              available through the current NativeMedia plugin.
            </p>
          </div>
        </section>

        {/* Device storage */}
        <section className="mb-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
          <div className="flex items-center gap-3">
            <Smartphone size={20} className="text-orange-300" />
            <div>
              <h2 className="text-sm font-black">
                Device Storage
              </h2>
              <p className="mt-1 text-[10px] text-gray-500">
                Device free-space monitoring is not connected yet.
              </p>
            </div>
          </div>
        </section>

        {/* App info */}
        <section className="rounded-2xl border border-white/10 bg-[#141414] p-4">
          <div className="mb-3 flex items-center gap-3">
            <HardDrive size={19} className="text-orange-300" />
            <h2 className="text-sm font-black">
              App Information
            </h2>
          </div>

          <div className="flex items-center justify-between border-b border-white/5 py-3">
            <span className="text-xs text-gray-400">
              App
            </span>
            <span className="text-xs font-bold text-white">
              ChitroBari Android
            </span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="text-xs text-gray-400">
              Cache System
            </span>
            <span className="text-xs font-bold text-emerald-300">
              IndexedDB
            </span>
          </div>

          <p className="mt-3 text-[10px] leading-5 text-gray-500">
            App version and signed live-update controls will be
            connected after the native update system is implemented.
          </p>
        </section>
      </div>
    </main>
  );
}
