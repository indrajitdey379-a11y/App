
import { useEffect, useState } from "react";
import {
  UserRound,
  Bookmark,
  Clock3,
  Download,
  Settings,
  CircleHelp,
  Info,
  Trash2,
  ChevronRight,
  Wifi,
} from "lucide-react";

import {
  getWatchlist,
  getWatchHistory,
  removeFromWatchlist,
  type GuestMedia,
} from "../lib/guest-library";

import type { Media } from "../types/media";

interface Props {
  guestName: string;
  online: boolean;
  onOpenMedia: (media: Media) => void;
  onOpenDownloads: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
}

function toMedia(item: GuestMedia): Media {
  return {
    _id: item.id,
    title: item.title,
    poster: item.poster,
    type: item.type || "movie",
  };
}

function MediaRow({
  item,
  onOpen,
  onRemove,
}: {
  item: GuestMedia;
  onOpen: () => void;
  onRemove?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <div className="h-[68px] w-[48px] shrink-0 overflow-hidden rounded-lg bg-white/10">
          {item.poster ? (
            <img
              src={item.poster}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Bookmark size={20} className="text-orange-300" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-bold text-white">
            {item.title}
          </p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            {item.type || "Movie"}
          </p>
        </div>

        <ChevronRight size={17} className="shrink-0 text-gray-500" />
      </button>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove from watchlist"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300"
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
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
      className="flex min-h-[66px] w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-left transition active:scale-[0.99] active:bg-white/[0.07]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-500/10 text-orange-300">
        <Icon size={19} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-white">
          {title}
        </span>
        <span className="mt-1 block text-[10px] leading-4 text-gray-500">
          {description}
        </span>
      </span>

      <ChevronRight size={17} className="shrink-0 text-gray-500" />
    </button>
  );
}

export default function ProfilePage({
  guestName,
  online,
  onOpenMedia,
  onOpenDownloads,
  onOpenSettings,
  onOpenHelp,
}: Props) {
  const [watchlist, setWatchlist] = useState<GuestMedia[]>([]);
  const [history, setHistory] = useState<GuestMedia[]>([]);

  function refreshLibrary() {
    setWatchlist(getWatchlist());
    setHistory(getWatchHistory());
  }

  useEffect(() => {
    refreshLibrary();
  }, []);

  function openItem(item: GuestMedia) {
    onOpenMedia(toMedia(item));
  }

  function handleRemove(id: string) {
    removeFromWatchlist(id);
    refreshLibrary();
  }

  return (
    <main className="min-h-[70svh] bg-[#090909] px-4 pb-8 pt-6 text-white">
      <div className="mx-auto max-w-lg space-y-6">

        {/* Profile header */}
        <section className="relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#25150f] via-[#17100e] to-[#101010] p-5">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative flex items-center gap-4">
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border border-orange-400/30 bg-orange-500/10">
              <UserRound size={34} className="text-orange-300" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-black tracking-[0.25em] text-orange-300">
                CHITROBARI PROFILE
              </p>

              <h1 className="mt-1 break-words text-xl font-black">
                {guestName || "Guest"}
              </h1>

              <p className="mt-1 text-[10px] text-gray-400">
                Local Guest Account
              </p>
            </div>
          </div>

          <div className="relative mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-3">
            <span className="flex items-center gap-2 text-[11px] font-semibold text-gray-300">
              <Wifi
                size={14}
                className={online ? "text-emerald-400" : "text-red-400"}
              />
              Connection
            </span>

            <span
              className={`text-[10px] font-black ${
                online ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {online ? "CONNECTED" : "OFFLINE"}
            </span>
          </div>
        </section>

        {/* Watchlist */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] text-orange-300">
                YOUR LIBRARY
              </p>
              <h2 className="mt-1 text-lg font-black">
                My Watchlist
              </h2>
            </div>

            <span className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-[10px] font-black text-orange-300">
              {watchlist.length} SAVED
            </span>
          </div>

          {watchlist.length > 0 ? (
            <div className="space-y-2">
              {watchlist.map((item) => (
                <MediaRow
                  key={item.id}
                  item={item}
                  onOpen={() => openItem(item)}
                  onRemove={() => handleRemove(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.025] px-4 py-7 text-center">
              <Bookmark
                size={25}
                className="mx-auto text-gray-600"
              />
              <p className="mt-3 text-sm font-bold text-gray-300">
                Your Watchlist is empty
              </p>
              <p className="mt-1 text-[10px] text-gray-500">
                Add movies or series to your Watchlist.
              </p>
            </div>
          )}
        </section>

        {/* Recently viewed */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Clock3 size={17} className="text-orange-300" />
            <h2 className="text-lg font-black">
              Recently Viewed
            </h2>
          </div>

          {history.length > 0 ? (
            <div className="space-y-2">
              {history.slice(0, 10).map((item) => (
                <MediaRow
                  key={item.id}
                  item={item}
                  onOpen={() => openItem(item)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.025] px-4 py-6 text-center">
              <p className="text-xs font-semibold text-gray-400">
                No recently viewed content.
              </p>
            </div>
          )}
        </section>

        {/* App menu */}
        <section>
          <p className="mb-3 text-[10px] font-black tracking-[0.2em] text-orange-300">
            APP & SUPPORT
          </p>

          <div className="space-y-2">
            <MenuItem
              icon={Download}
              title="My Downloads"
              description="View and manage downloaded files"
              onClick={onOpenDownloads}
            />

            <MenuItem
              icon={Settings}
              title="App Settings"
              description="Storage, cache and app update settings"
              onClick={onOpenSettings}
            />

            <MenuItem
              icon={CircleHelp}
              title="Help & Support"
              description="Get help using ChitroBari"
              onClick={onOpenHelp}
            />

            <MenuItem
              icon={Info}
              title="About ChitroBari"
              description="App information and creator details"
              onClick={onOpenHelp}
            />
          </div>
        </section>

        {/* Founder */}
        <section className="rounded-xl border border-orange-500/15 bg-[#17110e] p-4">
          <p className="text-[9px] font-black tracking-[0.22em] text-orange-300">
            FOUNDER & CREATOR
          </p>

          <h3 className="mt-2 text-base font-black text-white">
            INDRAJIT DEY
          </h3>

          <p className="mt-1 text-[10px] leading-5 text-gray-500">
            ChitroBari — Entertainment, Movies & Web Series.
          </p>
        </section>
      </div>
    </main>
  );
}
