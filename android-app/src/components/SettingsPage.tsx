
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
  CloudDownload,
  RotateCw,
} from "lucide-react";

import { Capacitor } from "@capacitor/core";
import { LiveUpdate } from "@capawesome/capacitor-live-update";

import {
  clearOfflineCache,
  getCacheStorageInfo,
  type CacheStorageInfo,
} from "../lib/offline-cache";

import NativeMedia, {
  type DownloadStorageInfo,
} from "../lib/native-media";

interface Props {
  onBack: () => void;
}

interface OTAManifest {
  bundleId: string;
  downloadUrl: string;
  checksum: string;
  signature: string;
}

const OTA_MANIFEST_URL =
  "https://raw.githubusercontent.com/indrajitdey379-a11y/App/main/android-app/ota/latest.json";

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
  const [storage, setStorage] = useState<DownloadStorageInfo | null>(null);
  const [downloadCount, setDownloadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [cacheError, setCacheError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [message, setMessage] = useState("");

  // OTA Update states
  const [otaChecking, setOtaChecking] = useState(false);
  const [otaInstalling, setOtaInstalling] = useState(false);
  const [otaAvailable, setOtaAvailable] = useState(false);
  const [otaManifest, setOtaManifest] = useState<OTAManifest | null>(null);
  const [otaMessage, setOtaMessage] = useState("");
  const [otaError, setOtaError] = useState("");

  const isNativeApp = Capacitor.isNativePlatform();

  const loadSettings = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);

    setCacheError("");
    setDownloadError("");

    const results = await Promise.allSettled([
      getCacheStorageInfo(),
      NativeMedia.getStorageInfo(),
      NativeMedia.getDownloads(),
    ]);

    const cacheResult = results[0];
    const storageResult = results[1];
    const downloadsResult = results[2];

    if (cacheResult.status === "fulfilled") {
      setCache(cacheResult.value);
    } else {
      setCacheError(
        cacheResult.reason instanceof Error
          ? cacheResult.reason.message
          : "Unable to read cache information."
      );
    }

    if (storageResult.status === "fulfilled") {
      setStorage(storageResult.value);
    } else {
      setDownloadError(
        storageResult.reason instanceof Error
          ? storageResult.reason.message
          : "Unable to read device storage information."
      );
    }

    if (downloadsResult.status === "fulfilled") {
      const completed = downloadsResult.value.downloads.filter(
        (item) => item.status === "completed"
      );

      setDownloadCount(completed.length);
    } else {
      setDownloadError((previous) =>
        previous
          ? `${previous} Download list is unavailable.`
          : "Download list is unavailable."
      );
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void loadSettings();

    const timer = window.setInterval(() => {
      void loadSettings();
    }, 15000);

    return () => window.clearInterval(timer);
  }, [loadSettings]);

  // Check the latest signed OTA manifest.
  async function checkForUpdate() {
    if (!isNativeApp || otaChecking || otaInstalling) return;

    setOtaChecking(true);
    setOtaError("");
    setOtaMessage("");
    setOtaAvailable(false);
    setOtaManifest(null);

    try {
      const response = await fetch(OTA_MANIFEST_URL, {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      if (response.status === 404) {
        setOtaMessage("No update has been published yet.");
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Update server returned HTTP ${response.status}.`
        );
      }

      const data = (await response.json()) as Partial<OTAManifest>;

      if (
        typeof data.bundleId !== "string" ||
        typeof data.downloadUrl !== "string" ||
        typeof data.checksum !== "string" ||
        typeof data.signature !== "string"
      ) {
        throw new Error("The update manifest is incomplete.");
      }

      if (
        !/^ota-[a-zA-Z0-9-]+$/.test(data.bundleId) ||
        !/^https:\/\/github\.com\/indrajitdey379-a11y\/App\/releases\/download\//.test(
          data.downloadUrl
        ) ||
        !/^[a-fA-F0-9]{64}$/.test(data.checksum) ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(data.signature)
      ) {
        throw new Error("The update manifest contains invalid data.");
      }

      const manifest: OTAManifest = {
        bundleId: data.bundleId,
        downloadUrl: data.downloadUrl,
        checksum: data.checksum,
        signature: data.signature,
      };

      const currentResult = await LiveUpdate.getCurrentBundle();
      const currentBundleId = currentResult.bundleId;

      if (currentBundleId === manifest.bundleId) {
        setOtaMessage("You are already using the latest update.");
        return;
      }

      const downloadedResult = await LiveUpdate.getDownloadedBundles();
      const alreadyDownloaded = downloadedResult.bundleIds.includes(
        manifest.bundleId
      );

      setOtaManifest(manifest);
      setOtaAvailable(true);

      if (alreadyDownloaded) {
        setOtaMessage("Update is already downloaded and ready to install.");
      } else {
        setOtaMessage("A new ChitroBari update is available.");
      }
    } catch (error) {
      setOtaError(
        error instanceof Error
          ? error.message
          : "Unable to check for updates."
      );
    } finally {
      setOtaChecking(false);
    }
  }

  // Download, verify and apply the signed bundle.
  async function installUpdate() {
    if (!isNativeApp || !otaManifest || otaInstalling) return;

    setOtaInstalling(true);
    setOtaError("");
    setOtaMessage("Preparing your update...");

    try {
      const downloadedResult = await LiveUpdate.getDownloadedBundles();

      const alreadyDownloaded = downloadedResult.bundleIds.includes(
        otaManifest.bundleId
      );

      if (!alreadyDownloaded) {
        setOtaMessage("Downloading and verifying update...");

        await LiveUpdate.downloadBundle({
          url: otaManifest.downloadUrl,
          bundleId: otaManifest.bundleId,
          artifactType: "zip",
          checksum: otaManifest.checksum,
          signature: otaManifest.signature,
        });
      }

      setOtaMessage("Preparing update installation...");

      await LiveUpdate.setNextBundle({
        bundleId: otaManifest.bundleId,
      });

      setOtaMessage("Update ready. Restarting ChitroBari...");

      await LiveUpdate.reload();
    } catch (error) {
      setOtaError(
        error instanceof Error
          ? error.message
          : "Update installation failed."
      );

      setOtaMessage("");
      setOtaInstalling(false);
    }
  }

  async function handleClearCache() {
    if (clearing) return;

    const confirmed = window.confirm(
      "Clear all ChitroBari offline cache? Downloaded video files will not be deleted."
    );

    if (!confirmed) return;

    setClearing(true);
    setCacheError("");
    setMessage("");

    try {
      await clearOfflineCache();
      setCache(await getCacheStorageInfo());
      setMessage("Offline cache cleared successfully.");
    } catch (err) {
      setCacheError(
        err instanceof Error
          ? err.message
          : "Unable to clear offline cache."
      );
    } finally {
      setClearing(false);
    }
  }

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

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 size={16} />
            {message}
          </div>
        )}

        {/* OTA Update - Android only */}
        {isNativeApp && (
          <section className="mb-5 rounded-2xl border border-purple-500/25 bg-gradient-to-br from-[#1c1028] to-[#111010] p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/10 text-purple-300">
                <CloudDownload size={22} />
              </div>

              <div>
                <p className="text-[9px] font-black tracking-[0.2em] text-purple-300">
                  APP UPDATE
                </p>
                <h2 className="text-base font-black">
                  ChitroBari Live Update
                </h2>
              </div>
            </div>

            <p className="mb-4 text-[11px] leading-5 text-gray-400">
              Check for new app features and improvements. Updates are
              downloaded from the official ChitroBari GitHub release.
            </p>

            {otaMessage && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs leading-5 text-emerald-300">
                {otaChecking || otaInstalling ? (
                  <Loader2 size={16} className="mt-0.5 shrink-0 animate-spin" />
                ) : (
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                )}
                <span>{otaMessage}</span>
              </div>
            )}

            {otaError && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{otaError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={otaChecking || otaInstalling}
              onClick={() => void checkForUpdate()}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-purple-400/30 bg-purple-600/15 px-4 py-3 text-xs font-black text-purple-200 transition active:scale-[0.98] disabled:opacity-50"
            >
              {otaChecking ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              {otaChecking ? "CHECKING..." : "CHECK FOR UPDATE"}
            </button>

            {otaAvailable && otaManifest && (
              <button
                type="button"
                disabled={otaInstalling || otaChecking}
                onClick={() => void installUpdate()}
                className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-600/20 px-4 py-3 text-xs font-black text-emerald-200 transition active:scale-[0.98] disabled:opacity-50"
              >
                {otaInstalling ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <RotateCw size={17} />
                )}
                {otaInstalling ? "INSTALLING UPDATE..." : "UPDATE NOW"}
              </button>
            )}

            <p className="mt-3 text-[10px] leading-5 text-gray-500">
              Live updates support compatible website-layer changes.
              Native Android changes and new native plugins still require
              a new APK.
            </p>
          </section>
        )}

        {/* Cache Management */}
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

          {loading && !cache ? (
            <div className="flex items-center gap-2 py-5 text-xs text-gray-400">
              <Loader2 size={16} className="animate-spin" />
              Reading cache information...
            </div>
          ) : cache ? (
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
                    {formatBytes(cache.limitBytes)}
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
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
              <AlertCircle size={16} className="shrink-0" />
              {cacheError || "Cache information unavailable."}
            </div>
          )}

          {cacheError && cache && (
            <p className="mt-2 text-[10px] text-red-300">
              {cacheError}
            </p>
          )}

          <button
            type="button"
            disabled={clearing || !cache}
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

        {/* Download Storage */}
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

          {storage ? (
            <>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] text-gray-400">
                    Storage Used
                  </p>
                  <p className="mt-1 text-2xl font-black tabular-nums">
                    {storage.usedFormatted || formatBytes(storage.usedBytes)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-gray-400">
                    Maximum Limit
                  </p>
                  <p className="mt-1 text-sm font-black text-orange-300">
                    {storage.limitFormatted || "40 GB"}
                  </p>
                </div>
              </div>

              <StorageBar
                used={storage.usedBytes}
                limit={storage.limitBytes}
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
                    Remaining Download Space
                  </p>
                  <p className="mt-1 text-sm font-black text-emerald-300">
                    {storage.remainingFormatted || formatBytes(storage.remainingBytes)}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-white/10 bg-black/20 p-3">
                <p className="text-[9px] text-gray-500">
                  Device Free Space
                </p>
                <p className="mt-1 text-lg font-black text-emerald-300">
                  {storage.deviceFreeFormatted || formatBytes(storage.deviceFreeBytes)}
                </p>
                <p className="mt-1 text-[9px] text-gray-500">
                  Actual available space reported by Android.
                </p>
              </div>

              {!storage.hasMinimumFreeSpace && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                  <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-300" />
                  <p className="text-[10px] leading-5 text-red-300">
                    Device storage is low. A new download may not have enough free space.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-orange-500/20 bg-orange-500/10 p-3 text-xs leading-5 text-orange-300">
              <AlertCircle size={16} className="shrink-0" />
              {downloadError || "Reading Android download storage..."}
            </div>
          )}

          {downloadError && storage && (
            <p className="mt-2 text-[10px] text-orange-300">
              {downloadError}
            </p>
          )}

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-orange-500/15 bg-orange-500/[0.06] p-3">
            <Info size={15} className="mt-0.5 shrink-0 text-orange-300" />
            <p className="text-[10px] leading-5 text-gray-400">
              Download storage has a 40 GB app-side target. Android's actual free space is checked separately. The app cannot reserve 40 GB if the device has less space available.
            </p>
          </div>
        </section>

        {/* Device Storage */}
        <section className="mb-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
          <div className="flex items-center gap-3">
            <Smartphone size={20} className="text-orange-300" />
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-black">
                Device Storage
              </h2>

              {storage ? (
                <>
                  <p className="mt-1 text-xs font-bold text-emerald-300">
                    Free: {storage.deviceFreeFormatted || formatBytes(storage.deviceFreeBytes)}
                  </p>
                  <p className="mt-1 text-[10px] text-gray-500">
                    Total: {storage.deviceTotalFormatted || formatBytes(storage.deviceTotalBytes)}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-[10px] text-gray-500">
                  Android storage information is unavailable.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* App Information */}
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
            ChitroBari uses signed self-hosted live updates for compatible
            app interface changes.
          </p>
        </section>
      </div>
    </main>
  );
}
