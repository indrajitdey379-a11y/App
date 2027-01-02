
import { useEffect, useState } from "react";
import {
  UserRound,
  Bookmark,
  Clock3,
  Download,
  Settings,
  CircleHelp,
  Info,
  ChevronRight,
  Wifi,
  Pencil,
  Palette,
  Bell,
  ShieldCheck,
  Database,
  Globe,
  CheckCircle2,
} from "lucide-react";

import {
  getWatchlist,
  getWatchHistory,
} from "../lib/guest-library";

import type { Media } from "../types/media";

interface Props {
  guestName: string;
  online: boolean;
  onOpenMedia: (media: Media) => void;
  onOpenDownloads: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenEditProfile?: () => void;
  onOpenAbout?: () => void;
  onOpenWatchlist?: () => void;
  onOpenHistory?: () => void;
}

interface LocalProfile {
  displayName: string;
  username: string;
  bio: string;
  avatar: string;
  cover: string;
  favouriteGenres: string[];
  favouriteLanguage: string;
  accent: string;
}

const PROFILE_STORAGE_KEY = "chitrobari_local_profile";

const DEFAULT_PROFILE: LocalProfile = {
  displayName: "",
  username: "",
  bio: "",
  avatar: "",
  cover: "",
  favouriteGenres: [],
  favouriteLanguage: "Hindi",
  accent: "orange",
};

function readProfile(): LocalProfile {
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);

    if (!saved) return DEFAULT_PROFILE;

    const parsed = JSON.parse(saved) as Partial<LocalProfile>;

    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      favouriteGenres: Array.isArray(parsed.favouriteGenres)
        ? parsed.favouriteGenres.filter(
            (item): item is string => typeof item === "string"
          )
        : [],
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function MenuItem({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: typeof Settings;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[68px] w-full items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-3 text-left transition active:scale-[0.98] hover:border-orange-300"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-600">
        <Icon size={20} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-gray-900">
          {title}
        </span>

        <span className="mt-1 block text-[10px] leading-4 text-gray-500">
          {description}
        </span>
      </span>

      <ChevronRight size={18} className="shrink-0 text-gray-400" />
    </button>
  );
}

export default function ProfilePage({
  guestName,
  online,
  onOpenDownloads,
  onOpenSettings,
  onOpenHelp,
  onOpenEditProfile,
  onOpenAbout,
  onOpenWatchlist,
  onOpenHistory,
}: Props) {
  const [profile, setProfile] = useState<LocalProfile>(readProfile);

  const [watchlistCount, setWatchlistCount] = useState(0);
  const [historyCount, setHistoryCount] = useState(0);
  const [savedMessage, setSavedMessage] = useState("");

  const displayName =
    profile.displayName || guestName || "Guest";

  const accentClass =
    profile.accent === "purple"
      ? "border-purple-200 bg-purple-50 text-purple-600"
      : profile.accent === "blue"
        ? "border-blue-200 bg-blue-50 text-blue-600"
        : "border-orange-200 bg-orange-50 text-orange-600";

  function refreshLibrary() {
    setWatchlistCount(getWatchlist().length);
    setHistoryCount(getWatchHistory().length);
  }

  useEffect(() => {
    refreshLibrary();

    const refresh = () => refreshLibrary();

    window.addEventListener("storage", refresh);
    window.addEventListener("chitrobari:library-change", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("chitrobari:library-change", refresh);
    };
  }, []);

  useEffect(() => {
    const refreshProfile = () => {
      setProfile(readProfile());
    };

    window.addEventListener(
      "chitrobari:profile-name-change",
      refreshProfile
    );

    window.addEventListener(
      "chitrobari:profile-updated",
      refreshProfile
    );

    return () => {
      window.removeEventListener(
        "chitrobari:profile-name-change",
        refreshProfile
      );

      window.removeEventListener(
        "chitrobari:profile-updated",
        refreshProfile
      );
    };
  }, []);

  function openEdit() {
    if (onOpenEditProfile) {
      onOpenEditProfile();
    } else {
      window.dispatchEvent(
        new Event("chitrobari:open-edit-profile")
      );
    }
  }

  function openAbout() {
    if (onOpenAbout) {
      onOpenAbout();
    } else {
      window.dispatchEvent(
        new Event("chitrobari:open-about")
      );
    }
  }

  function openWatchlist() {
    if (onOpenWatchlist) {
      onOpenWatchlist();
    } else {
      window.dispatchEvent(
        new Event("chitrobari:open-watchlist")
      );
    }
  }

  function openHistory() {
    if (onOpenHistory) {
      onOpenHistory();
    } else {
      window.dispatchEvent(
        new Event("chitrobari:open-history")
      );
    }
  }

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-8 pt-5">
      <div className="relative z-10 mx-auto max-w-lg space-y-5">

        {savedMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
            <CheckCircle2 size={16} />
            {savedMessage}
          </div>
        )}

        {/* PROFILE CARD */}

        <section className="relative overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">

          {profile.cover && (
            <img
              src={profile.cover}
              alt="Profile cover"
              className="absolute inset-0 h-full w-full object-cover opacity-15"
            />
          )}

          <div className="relative p-4">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black tracking-[0.25em] text-orange-600">
                  CHITROBARI
                </p>

                <p className="mt-1 text-[10px] text-gray-500">
                  YOUR PERSONAL SPACE
                </p>
              </div>

              <button
                type="button"
                onClick={openEdit}
                aria-label="Edit profile"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600"
              >
                <Pencil size={17} />
              </button>
            </div>

            <div className="flex items-center gap-3">

              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-orange-200 bg-orange-50">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={35} className="text-orange-500" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="break-words text-xl font-black text-gray-900">
                  {displayName}
                </h1>

                {profile.username && (
                  <p className="mt-1 text-[10px] text-orange-600">
                    @{profile.username}
                  </p>
                )}

                <p className="mt-1 text-[10px] text-gray-500">
                  Local Guest Account
                </p>

                {profile.bio && (
                  <p className="mt-2 line-clamp-2 text-[10px] leading-4 text-gray-600">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">

              <button
                type="button"
                onClick={openWatchlist}
                className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-center"
              >
                <Bookmark size={17} className="mx-auto text-orange-600" />

                <p className="mt-2 text-sm font-black text-gray-900">
                  {watchlistCount}
                </p>

                <p className="mt-1 text-[8px] font-bold text-gray-500">
                  WATCHLIST
                </p>
              </button>

              <button
                type="button"
                onClick={onOpenDownloads}
                className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-center"
              >
                <Download size={17} className="mx-auto text-orange-600" />

                <p className="mt-2 text-sm font-black text-gray-900">
                  OPEN
                </p>

                <p className="mt-1 text-[8px] font-bold text-gray-500">
                  DOWNLOADS
                </p>
              </button>

              <button
                type="button"
                onClick={openHistory}
                className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-center"
              >
                <Clock3 size={17} className="mx-auto text-orange-600" />

                <p className="mt-2 text-sm font-black text-gray-900">
                  {historyCount}
                </p>

                <p className="mt-1 text-[8px] font-bold text-gray-500">
                  HISTORY
                </p>
              </button>

            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-3">

              <span className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
                <Wifi
                  size={14}
                  className={
                    online
                      ? "text-emerald-600"
                      : "text-red-500"
                  }
                />
                CONNECTION
              </span>

              <span
                className={`text-[9px] font-black ${
                  online
                    ? "text-emerald-600"
                    : "text-red-500"
                }`}
              >
                {online ? "CONNECTED" : "OFFLINE"}
              </span>

            </div>
          </div>
        </section>

        {/* QUICK ACCESS */}

        <section>
          <div className="mb-3">
            <p className="text-[9px] font-black tracking-[0.2em] text-orange-600">
              QUICK ACCESS
            </p>

            <h2 className="mt-1 text-lg font-black text-gray-900">
              Your Space
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2">

            <button
              type="button"
              onClick={openWatchlist}
              className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm active:scale-[0.98]"
            >
              <Bookmark size={21} className="text-orange-600" />

              <p className="mt-3 text-xs font-black text-gray-900">
                My Watchlist
              </p>

              <p className="mt-1 text-[9px] text-gray-500">
                {watchlistCount} saved titles
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenDownloads}
              className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm active:scale-[0.98]"
            >
              <Download size={21} className="text-orange-600" />

              <p className="mt-3 text-xs font-black text-gray-900">
                My Downloads
              </p>

              <p className="mt-1 text-[9px] text-gray-500">
                Manage downloaded files
              </p>
            </button>

            <button
              type="button"
              onClick={openHistory}
              className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm active:scale-[0.98]"
            >
              <Clock3 size={21} className="text-orange-600" />

              <p className="mt-3 text-xs font-black text-gray-900">
                Recently Viewed
              </p>

              <p className="mt-1 text-[9px] text-gray-500">
                {historyCount} recent items
              </p>
            </button>

            <button
              type="button"
              onClick={openEdit}
              className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm active:scale-[0.98]"
            >
              <UserRound size={21} className="text-orange-600" />

              <p className="mt-3 text-xs font-black text-gray-900">
                Edit Profile
              </p>

              <p className="mt-1 text-[9px] text-gray-500">
                Picture and information
              </p>
            </button>

          </div>
        </section>

        {/* PREFERENCES */}

        <section>
          <h2 className="mb-3 text-sm font-black text-gray-900">
            Your Preferences
          </h2>

          <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">

            <div className="flex items-center gap-3">
              <Globe size={18} className="text-orange-600" />

              <div className="flex-1">
                <p className="text-xs font-bold text-gray-900">
                  Favourite Language
                </p>

                <p className="mt-1 text-[10px] text-gray-500">
                  {profile.favouriteLanguage}
                </p>
              </div>
            </div>

            {profile.favouriteGenres.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.favouriteGenres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-[9px] font-bold text-orange-700"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={openEdit}
              className="mt-4 text-[10px] font-black text-orange-600"
            >
              EDIT PREFERENCES →
            </button>
          </div>
        </section>

        {/* APP & SUPPORT */}

        <section>
          <p className="mb-3 text-[9px] font-black tracking-[0.2em] text-orange-600">
            APP & SUPPORT
          </p>

          <div className="space-y-2">

            <MenuItem
              icon={Settings}
              title="App Settings"
              description="Live update, cache and storage management"
              onClick={onOpenSettings}
            />

            <MenuItem
              icon={CircleHelp}
              title="Help & Support"
              description="FAQ, troubleshooting and Telegram support"
              onClick={onOpenHelp}
            />

            <MenuItem
              icon={Info}
              title="About ChitroBari"
              description="Creators, app details and official links"
              onClick={openAbout}
            />

          </div>
        </section>

        {/* MORE OPTIONS */}

        <section>
          <p className="mb-3 text-[9px] font-black tracking-[0.2em] text-orange-600">
            MORE OPTIONS
          </p>

          <div className="space-y-2">

            <MenuItem
              icon={Palette}
              title="Appearance"
              description="Profile accent and visual preferences"
              onClick={openEdit}
            />

            <MenuItem
              icon={Bell}
              title="Notification Settings"
              description="Manage app notification preferences"
              onClick={onOpenSettings}
            />

            <MenuItem
              icon={ShieldCheck}
              title="Privacy & Local Data"
              description="Understand local profile storage"
              onClick={openAbout}
            />

            <MenuItem
              icon={Database}
              title="Local Profile Storage"
              description="Profile information stays on this device"
              onClick={openEdit}
            />

          </div>
        </section>

        {/* FOUNDER */}

        <section className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm">
          <p className="text-[9px] font-black tracking-[0.22em] text-orange-600">
            FOUNDER & CREATOR
          </p>

          <h3 className="mt-2 text-base font-black text-gray-900">
            INDRAJIT DEY
          </h3>

          <p className="mt-1 text-[10px] leading-5 text-gray-500">
            ChitroBari — Entertainment, Movies & Web Series.
          </p>
        </section>

        <p className="pb-2 text-center text-[9px] text-gray-400">
          CHITROBARI • YOUR ENTERTAINMENT SPACE
        </p>

      </div>
    </main>
  );
}
