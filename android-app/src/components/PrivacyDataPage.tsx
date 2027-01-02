
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ShieldCheck,
  Database,
  Trash2,
  RefreshCw,
  UserRound,
  Bookmark,
  Clock3,
  HardDrive,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import {
  getCacheStorageInfo,
  clearOfflineCache,
  type CacheStorageInfo,
} from "../lib/offline-cache";

import {
  getWatchlist,
  getWatchHistory,
  clearGuestLibrary,
} from "../lib/guest-library";

const PROFILE_STORAGE_KEY = "chitrobari_local_profile";

interface Props {
  onBack: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export default function PrivacyDataPage({ onBack }: Props) {
  const [cache, setCache] = useState<CacheStorageInfo | null>(null);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [historyCount, setHistoryCount] = useState(0);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setWatchlistCount(getWatchlist().length);
      setHistoryCount(getWatchHistory().length);
      setHasProfile(
        Boolean(localStorage.getItem(PROFILE_STORAGE_KEY))
      );

      const info = await getCacheStorageInfo();
      setCache(info);
    } catch {
      setError(
        "Storage information could not be loaded on this device."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  async function handleClearCache() {
    const confirmed = window.confirm(
      "Clear ChitroBari offline cache? Saved cache data will be removed."
    );

    if (!confirmed) return;

    setWorking(true);
    setMessage("");
    setError("");

    try {
      await clearOfflineCache();
      setMessage("Offline cache cleared successfully.");
      await refreshData();
    } catch {
      setError("Could not clear offline cache.");
    } finally {
      setWorking(false);
    }
  }

  function handleClearLibrary() {
    const confirmed = window.confirm(
      "Clear your Watchlist, Recently Viewed and Continue Watching data?"
    );

    if (!confirmed) return;

    try {
      clearGuestLibrary();

      window.dispatchEvent(
        new Event("chitrobari:library-change")
      );

      setWatchlistCount(0);
      setHistoryCount(0);
      setMessage("Your local library data has been cleared.");
      setError("");
    } catch {
      setError("Could not clear local library data.");
    }
  }

  function handleClearProfile() {
    const confirmed = window.confirm(
      "Delete your locally saved profile information and pictures?"
    );

    if (!confirmed) return;

    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);

      window.dispatchEvent(
        new CustomEvent("chitrobari:profile-name-change", {
          detail: { name: "" },
        })
      );

      window.dispatchEvent(
        new Event("chitrobari:profile-updated")
      );

      setHasProfile(false);
      setMessage("Local profile data has been deleted.");
      setError("");
    } catch {
      setError("Could not delete local profile data.");
    }
  }

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-10 pt-4">
      <div className="relative z-10 mx-auto max-w-lg space-y-5">

        {/* HEADER */}

        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-800"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <p className="text-[9px] font-black tracking-[0.22em] text-orange-600">
              CHITROBARI
            </p>

            <h1 className="text-xl font-black text-gray-900">
              Privacy & Local Data
            </h1>
          </div>
        </header>

        {/* MESSAGES */}

        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={16} />
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        {/* PRIVACY INFORMATION */}

        <section className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <ShieldCheck size={25} />
            </span>

            <div>
              <h2 className="text-sm font-black text-gray-900">
                Your Local Privacy
              </h2>

              <p className="mt-1 text-[10px] text-gray-500">
                Profile and library information
              </p>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-5 text-gray-600">
            Your guest profile, Watchlist and Recently Viewed
            information are stored locally in this app's storage.
            Clearing app data or uninstalling the app may remove
            locally stored information.
          </p>
        </section>

        {/* STORAGE OVERVIEW */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database size={19} className="text-orange-600" />

              <h2 className="text-sm font-black text-gray-900">
                Offline Cache Storage
              </h2>
            </div>

            <button
              type="button"
              disabled={loading || working}
              onClick={() => void refreshData()}
              aria-label="Refresh storage information"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-600 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>

          {loading ? (
            <p className="mt-5 text-center text-xs text-gray-500">
              Loading storage information...
            </p>
          ) : cache ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-[9px] font-bold text-gray-500">
                    USED CACHE
                  </p>

                  <p className="mt-2 text-lg font-black text-gray-900">
                    {formatBytes(cache.usedBytes)}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-[9px] font-bold text-gray-500">
                    CACHE LIMIT
                  </p>

                  <p className="mt-2 text-lg font-black text-gray-900">
                    {formatBytes(cache.limitBytes)}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-2 flex justify-between text-[10px] font-bold text-gray-600">
                  <span>Cache Usage</span>
                  <span>{cache.usagePercent}%</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all"
                    style={{
                      width: `${cache.usagePercent}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[10px] text-gray-500">
                <span>Remaining Space</span>
                <span className="font-bold text-gray-800">
                  {formatBytes(cache.remainingBytes)}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] text-gray-500">
                <span>Cached Entries</span>
                <span className="font-bold text-gray-800">
                  {cache.entryCount}
                </span>
              </div>
            </>
          ) : (
            <p className="mt-4 text-xs text-gray-500">
              Cache information is currently unavailable.
            </p>
          )}

          <button
            type="button"
            disabled={working || loading}
            onClick={() => void handleClearCache()}
            className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-3 text-xs font-black text-red-600 disabled:opacity-50"
          >
            <Trash2 size={16} />
            Clear Offline Cache
          </button>
        </section>

        {/* LOCAL PROFILE */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <UserRound size={20} />
            </span>

            <div className="min-w-0 flex-1">
              <h2 className="text-xs font-black text-gray-900">
                Local Profile
              </h2>

              <p className="mt-1 text-[10px] text-gray-500">
                {hasProfile
                  ? "Profile information is saved on this device."
                  : "No custom profile information is saved."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!hasProfile || working}
            onClick={handleClearProfile}
            className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[10px] font-black text-red-600 disabled:opacity-40"
          >
            <Trash2 size={14} />
            Delete Local Profile
          </button>
        </section>

        {/* LOCAL LIBRARY */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <HardDrive size={19} className="text-orange-600" />

            <h2 className="text-sm font-black text-gray-900">
              Local Library Data
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-gray-50 p-3">
              <Bookmark size={17} className="text-orange-600" />

              <p className="mt-2 text-lg font-black text-gray-900">
                {watchlistCount}
              </p>

              <p className="text-[9px] font-bold text-gray-500">
                WATCHLIST ITEMS
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-3">
              <Clock3 size={17} className="text-orange-600" />

              <p className="mt-2 text-lg font-black text-gray-900">
                {historyCount}
              </p>

              <p className="text-[9px] font-bold text-gray-500">
                RECENT ITEMS
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={
              working ||
              (watchlistCount === 0 && historyCount === 0)
            }
            onClick={handleClearLibrary}
            className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[10px] font-black text-red-600 disabled:opacity-40"
          >
            <Trash2 size={14} />
            Clear Local Library
          </button>
        </section>

        {/* WARNING */}

        <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={17} className="text-amber-700" />

            <h3 className="text-xs font-black text-amber-900">
              Before Clearing Data
            </h3>
          </div>

          <p className="mt-2 text-[10px] leading-5 text-amber-800">
            Clearing offline cache removes cached catalogue data.
            Clearing local library removes Watchlist, Recently Viewed
            and Continue Watching records. Deleting the profile removes
            its locally saved name, pictures and preferences.
            Downloaded video files are managed separately in Downloads.
          </p>
        </section>

        <p className="text-center text-[9px] text-gray-400">
          CHITROBARI • PRIVACY & LOCAL STORAGE
        </p>

      </div>
    </main>
  );
}
