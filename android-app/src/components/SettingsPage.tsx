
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

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
      <div
        className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-500"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

function SectionTitle({
  icon,
  eyebrow,
  title,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-600">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[9px] font-black tracking-[0.2em] text-orange-600">
          {eyebrow}
        </p>

        <h2 className="text-base font-black text-gray-900">
          {title}
        </h2>
      </div>
    </div>
  );
}

export default function SettingsPage({ onBack }: Props) {
  const [cache, setCache] = useState<CacheStorageInfo | null>(null);
  const [storage, setStorage] =
    useState<DownloadStorageInfo | null>(null);

  const [downloadCount, setDownloadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [cacheError, setCacheError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [message, setMessage] = useState("");

  const [otaChecking, setOtaChecking] = useState(false);
  const [otaInstalling, setOtaInstalling] = useState(false);
  const [otaAvailable, setOtaAvailable] = useState(false);
  const [otaManifest, setOtaManifest] =
    useState<OTAManifest | null>(null);

  const [otaMessage, setOtaMessage] = useState("");
  const [otaError, setOtaError] = useState("");

  const isNativeApp = Capacitor.isNativePlatform();

  const loadSettings = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);

    setCacheError("");
    setDownloadError("");

    try {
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
        const completed =
          downloadsResult.value.downloads.filter(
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
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();

    const timer = window.setInterval(() => {
      void loadSettings();
    }, 15000);

    return () => window.clearInterval(timer);
  }, [loadSettings]);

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

      const data =
        (await response.json()) as Partial<OTAManifest>;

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
        throw new Error(
          "The update manifest contains invalid data."
        );
      }

      const manifest: OTAManifest = {
        bundleId: data.bundleId,
        downloadUrl: data.downloadUrl,
        checksum: data.checksum,
        signature: data.signature,
      };

      const currentResult = await LiveUpdate.getCurrentBundle();

      if (currentResult.bundleId === manifest.bundleId) {
        setOtaMessage(
          "You are already using the latest update."
        );
        return;
      }

      const downloadedResult =
        await LiveUpdate.getDownloadedBundles();

      const alreadyDownloaded =
        downloadedResult.bundleIds.includes(manifest.bundleId);

      setOtaManifest(manifest);
      setOtaAvailable(true);

      setOtaMessage(
        alreadyDownloaded
          ? "Update is already downloaded and ready to install."
          : "A new ChitroBari update is available."
      );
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

  async function installUpdate() {
    if (!isNativeApp || !otaManifest || otaInstalling) return;

    setOtaInstalling(true);
    setOtaError("");
    setOtaMessage("Preparing your update...");

    try {
      const downloadedResult =
        await LiveUpdate.getDownloadedBundles();

      const alreadyDownloaded =
        downloadedResult.bundleIds.includes(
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
    } catch (error) {
      setCacheError(
        error instanceof Error
          ? error.message
          : "Unable to clear offline cache."
      );
    } finally {
      setClearing(false);
    }
  }

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-10 pt-5">
      <div className="relative z-10 mx-auto max-w-lg space-y-5">

        {/* HEADER */}

        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-800 active:scale-95"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black tracking-[0.23em] text-orange-600">
              CHITROBARI
            </p>

            <h1 className="text-xl font-black text-gray-900">
              App Settings
            </h1>
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadSettings(true)}
            aria-label="Refresh storage information"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-orange-600 disabled:opacity-50"
          >
            {refreshing ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <RefreshCw size={17} />
            )}
          </button>
        </header>

        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
            <CheckCircle2 size={16} />
            {message}
          </div>
        )}

        {/* LIVE UPDATE */}

        {isNativeApp && (
          <section className="rounded-2xl border border-purple-200 bg-white p-4 shadow-sm">
            <SectionTitle
              icon={<CloudDownload size={22} />}
              eyebrow="APP UPDATE"
              title="ChitroBari Live Update"
            />

            <p className="mb-4 text-[11px] leading-5 text-gray-600">
              Check for compatible app interface updates from the
              official ChitroBari GitHub release.
            </p>

            {otaMessage && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-700">
                {otaChecking || otaInstalling ? (
                  <Loader2
                    size={16}
                    className="mt-0.5 shrink-0 animate-spin"
                  />
                ) : (
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0"
                  />
                )}

                <span>{otaMessage}</span>
              </div>
            )}

            {otaError && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-600">
                <AlertCircle
                  size={16}
                  className="mt-0.5 shrink-0"
                />
                <span>{otaError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={otaChecking || otaInstalling}
              onClick={() => void checkForUpdate()}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-xs font-black text-purple-700 active:scale-[0.98] disabled:opacity-50"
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
                className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-black text-emerald-700 active:scale-[0.98] disabled:opacity-50"
              >
                {otaInstalling ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <RotateCw size={17} />
                )}

                {otaInstalling
                  ? "INSTALLING UPDATE..."
                  : "UPDATE NOW"}
              </button>
            )}

            <p className="mt-3 text-[10px] leading-5 text-gray-500">
              Compatible web-layer changes can use Live Update.
              Native Android changes and new native plugins still
              require a new APK.
            </p>
          </section>
        )}

        {/* CACHE MANAGEMENT */}

        <section className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
          <SectionTitle
            icon={<Database size={21} />}
            eyebrow="OFFLINE STORAGE"
            title="Cache Management"
          />

          {loading && !cache ? (
            <div className="flex items-center gap-2 py-5 text-xs text-gray-500">
              <Loader2 size={16} className="animate-spin" />
              Reading cache information...
            </div>
          ) : cache ? (
            <>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Cache Used
                  </p>

                  <p className="mt-1 text-2xl font-black tabular-nums text-gray-900">
                    {formatBytes(cache.usedBytes)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-gray-500">
                    Maximum Limit
                  </p>

                  <p className="mt-1 text-sm font-black text-orange-600">
                    {formatBytes(cache.limitBytes)}
                  </p>
                </div>
              </div>

              <StorageBar
                used={cache.usedBytes}
                limit={cache.limitBytes}
              />

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-[9px] text-gray-500">
                    Remaining Cache
                  </p>

                  <p className="mt-1 text-sm font-black text-emerald-600">
                    {formatBytes(cache.remainingBytes)}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-[9px] text-gray-500">
                    Saved Entries
                  </p>

                  <p className="mt-1 text-sm font-black text-gray-900">
                    {cache.entryCount}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">
              <AlertCircle size={16} className="shrink-0" />
              {cacheError || "Cache information unavailable."}
            </div>
          )}

          {cacheError && cache && (
            <p className="mt-2 text-[10px] text-red-600">
              {cacheError}
            </p>
          )}

          <button
            type="button"
            disabled={clearing || !cache}
            onClick={() => void handleClearCache()}
            className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-black text-red-600 active:scale-[0.98] disabled:opacity-50"
          >
            {clearing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}

            {clearing ? "CLEARING CACHE..." : "CLEAR CACHE"}
          </button>

          <p className="mt-3 text-[10px] leading-5 text-gray-500">
            Clearing cache does not delete downloaded video files.
          </p>
        </section>

        {/* DOWNLOAD STORAGE */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <SectionTitle
            icon={<Download size={21} />}
            eyebrow="VIDEO STORAGE"
            title="Download Storage"
          />

          {storage ? (
            <>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Storage Used
                  </p>

                  <p className="mt-1 text-2xl font-black tabular-nums text-gray-900">
                    {storage.usedFormatted ||
                      formatBytes(storage.usedBytes)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-gray-500">
                    Maximum Limit
                  </p>

                  <p className="mt-1 text-sm font-black text-orange-600">
                    {storage.limitFormatted || "40 GB"}
                  </p>
                </div>
              </div>

              <StorageBar
                used={storage.usedBytes}
                limit={storage.limitBytes}
              />

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-[9px] text-gray-500">
                    Completed Files
                  </p>

                  <p className="mt-1 text-sm font-black text-gray-900">
                    {downloadCount}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-[9px] text-gray-500">
                    Remaining Download Space
                  </p>

                  <p className="mt-1 text-sm font-black text-emerald-600">
                    {storage.remainingFormatted ||
                      formatBytes(storage.remainingBytes)}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-gray-50 p-3">
                <p className="text-[9px] text-gray-500">
                  Device Free Space
                </p>

                <p className="mt-1 text-lg font-black text-emerald-600">
                  {storage.deviceFreeFormatted ||
                    formatBytes(storage.deviceFreeBytes)}
                </p>

                <p className="mt-1 text-[9px] text-gray-500">
                  Actual available space reported by Android.
                </p>
              </div>

              {!storage.hasMinimumFreeSpace && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
                  <AlertCircle
                    size={15}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <p className="text-[10px] leading-5 text-red-600">
                    Device storage is low. A new download may not
                    have enough free space.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-orange-200 bg-orange-50 p-3 text-xs leading-5 text-orange-700">
              <AlertCircle size={16} className="shrink-0" />
              {downloadError ||
                "Reading Android download storage..."}
            </div>
          )}

          {downloadError && storage && (
            <p className="mt-2 text-[10px] text-orange-700">
              {downloadError}
            </p>
          )}

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-orange-100 bg-orange-50 p-3">
            <Info
              size={15}
              className="mt-0.5 shrink-0 text-orange-600"
            />

            <p className="text-[10px] leading-5 text-gray-600">
              Download storage has a 40 GB app-side target.
              Android's actual free space is checked separately.
              The app cannot reserve 40 GB if the device has less
              space available.
            </p>
          </div>
        </section>

        {/* DEVICE STORAGE */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Smartphone size={20} className="text-orange-600" />

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-black text-gray-900">
                Device Storage
              </h2>

              {storage ? (
                <>
                  <p className="mt-1 text-xs font-bold text-emerald-600">
                    Free:{" "}
                    {storage.deviceFreeFormatted ||
                      formatBytes(storage.deviceFreeBytes)}
                  </p>

                  <p className="mt-1 text-[10px] text-gray-500">
                    Total:{" "}
                    {storage.deviceTotalFormatted ||
                      formatBytes(storage.deviceTotalBytes)}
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

        {/* APP INFORMATION */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            <HardDrive size={19} className="text-orange-600" />

            <h2 className="text-sm font-black text-gray-900">
              App Information
            </h2>
          </div>

          <div className="flex items-center justify-between border-b border-gray-100 py-3">
            <span className="text-xs text-gray-500">
              App
            </span>

            <span className="text-xs font-bold text-gray-900">
              ChitroBari Android
            </span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="text-xs text-gray-500">
              Cache System
            </span>

            <span className="text-xs font-bold text-emerald-600">
              IndexedDB
            </span>
          </div>

          <p className="mt-3 text-[10px] leading-5 text-gray-500">
            ChitroBari uses signed self-hosted live updates for
            compatible app interface changes.
          </p>
        </section>

        <p className="pb-2 text-center text-[9px] text-gray-400">
          CHITROBARI • APP SETTINGS
        </p>
      </div>
    </main>
  );
}
