
import { useEffect, useState } from "react";
import {
  UserRound,
  Pencil,
  Download,
  Settings,
  CircleHelp,
  Info,
  ChevronRight,
  Palette,
  Bell,
  ShieldCheck,
  Database,
  Wifi,
  Heart,
  Clock,
} from "lucide-react";

import type { Media } from "../types/media";
import { getWatchlist, getWatchHistory } from "../lib/guest-library";

interface Props {
  guestName: string;
  online: boolean;
  onOpenMedia: (media: Media) => void;
  onOpenDownloads: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenEditProfile: () => void;
  onOpenAbout: () => void;
  onOpenWatchlist: () => void;
  onOpenHistory: () => void;
  onOpenAppearance: () => void;
  onOpenNotifications: () => void;
  onOpenPrivacy: () => void;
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

const PROFILE_KEY = "chitrobari_local_profile";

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
    const saved = localStorage.getItem(PROFILE_KEY);
    if (!saved) return DEFAULT_PROFILE;

    return {
      ...DEFAULT_PROFILE,
      ...JSON.parse(saved),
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
  icon: typeof UserRound;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm transition active:scale-[0.99]"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
        <Icon size={21} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-gray-900">
          {title}
        </span>
        <span className="mt-1 block text-xs text-gray-500">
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
  onOpenAppearance,
  onOpenNotifications,
  onOpenPrivacy,
}: Props) {
  const [profile, setProfile] = useState<LocalProfile>(readProfile);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [historyCount, setHistoryCount] = useState(0);

  useEffect(() => {
    const update = () => {
      setProfile(readProfile());
      setWatchlistCount(getWatchlist().length);
      setHistoryCount(getWatchHistory().length);
    };

    update();

    window.addEventListener("storage", update);
    window.addEventListener("chitrobari:profile-updated", update);
    window.addEventListener("chitrobari:library-change", update);

    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("chitrobari:profile-updated", update);
      window.removeEventListener("chitrobari:library-change", update);
    };
  }, []);

  const displayName =
    profile.displayName.trim() || guestName || "Guest";

  return (
    <main className="cb-app-theme min-h-screen px-4 pb-8 pt-5">
      <div className="mx-auto max-w-xl space-y-5">
        <section className="cb-app-card overflow-hidden">
          <div className="relative h-32 bg-gradient-to-br from-orange-100 via-amber-50 to-white">
            {profile.cover && (
              <img
                src={profile.cover}
                alt="Profile cover"
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="relative px-5 pb-5">
            <div className="-mt-11 flex items-end justify-between">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-orange-50 shadow-md">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={42} className="text-orange-500" />
                )}
              </div>

              <button
                type="button"
                onClick={onOpenEditProfile}
                className="mb-1 flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-bold text-orange-700"
              >
                <Pencil size={14} />
                Edit Profile
              </button>
            </div>

            <h1 className="mt-4 text-2xl font-black text-gray-900">
              {displayName}
            </h1>

            {profile.username && (
              <p className="mt-1 text-sm text-gray-500">
                @{profile.username.replace(/^@/, "")}
              </p>
            )}

            <p className="mt-2 text-sm leading-6 text-gray-600">
              {profile.bio || "Welcome to your ChitroBari profile."}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-600">
                <Wifi size={13} />
                {online ? "Online" : "Offline"}
              </span>

              <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                Guest Account
              </span>

              {profile.favouriteLanguage && (
                <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs text-purple-700">
                  {profile.favouriteLanguage}
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onOpenWatchlist}
            className="cb-app-card p-4 text-left"
          >
            <Heart size={21} className="text-rose-500" />
            <p className="mt-3 text-2xl font-black text-gray-900">
              {watchlistCount}
            </p>
            <p className="mt-1 text-xs font-semibold text-gray-500">
              My Watchlist
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="cb-app-card p-4 text-left"
          >
            <Clock size={21} className="text-blue-500" />
            <p className="mt-3 text-2xl font-black text-gray-900">
              {historyCount}
            </p>
            <p className="mt-1 text-xs font-semibold text-gray-500">
              Recently Viewed
            </p>
          </button>
        </section>

        <section className="space-y-3">
          <h2 className="px-1 text-sm font-black text-gray-800">
            MY LIBRARY
          </h2>

          <MenuItem
            icon={Heart}
            title="My Watchlist"
            description="Your saved movies and series"
            onClick={onOpenWatchlist}
          />

          <MenuItem
            icon={Clock}
            title="Recently Viewed"
            description="Continue exploring your recent titles"
            onClick={onOpenHistory}
          />

          <MenuItem
            icon={Download}
            title="Downloads"
            description="Manage your downloaded files"
            onClick={onOpenDownloads}
          />
        </section>

        <section className="space-y-3">
          <h2 className="px-1 text-sm font-black text-gray-800">
            PERSONALIZATION
          </h2>

          <MenuItem
            icon={Pencil}
            title="Edit Profile"
            description="Change name, photo, cover and bio"
            onClick={onOpenEditProfile}
          />

          <MenuItem
            icon={Palette}
            title="Appearance"
            description="Choose your app accent colour"
            onClick={onOpenAppearance}
          />

          <MenuItem
            icon={Bell}
            title="Notifications"
            description="Manage notification preferences"
            onClick={onOpenNotifications}
          />
        </section>

        <section className="space-y-3">
          <h2 className="px-1 text-sm font-black text-gray-800">
            APP & SUPPORT
          </h2>

          <MenuItem
            icon={Settings}
            title="Settings"
            description="Updates, cache and storage settings"
            onClick={onOpenSettings}
          />

          <MenuItem
            icon={ShieldCheck}
            title="Privacy & Local Data"
            description="Manage your locally stored information"
            onClick={onOpenPrivacy}
          />

          <MenuItem
            icon={CircleHelp}
            title="Help & Support"
            description="Get help with ChitroBari"
            onClick={onOpenHelp}
          />

          <MenuItem
            icon={Info}
            title="About ChitroBari"
            description="App information and creator credits"
            onClick={onOpenAbout}
          />
        </section>

        <footer className="py-4 text-center">
          <p className="text-xs font-black tracking-[0.2em] text-gray-500">
            CHITROBARI
          </p>
          <p className="mt-1 text-[10px] text-gray-400">
            Your entertainment destination
          </p>
        </footer>
      </div>
    </main>
  );
}
