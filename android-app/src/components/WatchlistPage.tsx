
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Film,
  Trash2,
  Play,
  Search,
} from "lucide-react";

import {
  getWatchlist,
  removeFromWatchlist,
  type GuestMedia,
} from "../lib/guest-library";

import type { Media } from "../types/media";

interface Props {
  onBack: () => void;
  onOpenMedia: (media: Media) => void;
}

function toMedia(item: GuestMedia): Media {
  return {
    ...item,
  } as Media;
}

export default function WatchlistPage({
  onBack,
  onOpenMedia,
}: Props) {
  const [items, setItems] = useState<GuestMedia[]>([]);
  const [search, setSearch] = useState("");

  const loadWatchlist = () => {
    setItems(getWatchlist());
  };

  useEffect(() => {
    loadWatchlist();

    const handleChange = () => loadWatchlist();

    window.addEventListener("storage", handleChange);
    window.addEventListener(
      "chitrobari:library-change",
      handleChange
    );

    return () => {
      window.removeEventListener("storage", handleChange);
      window.removeEventListener(
        "chitrobari:library-change",
        handleChange
      );
    };
  }, []);

  const handleRemove = (id: string) => {
    removeFromWatchlist(id);
    loadWatchlist();
    window.dispatchEvent(
      new Event("chitrobari:library-change")
    );
  };

  const filteredItems = items.filter((item) => {
    const title = String(item.title || "").toLowerCase();
    return title.includes(search.toLowerCase().trim());
  });

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-10 pt-5">
      <div className="relative z-10 mx-auto max-w-lg">

        {/* Header */}
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm transition active:scale-95"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold text-gray-900">
              My Watchlist
            </h1>
            <p className="text-xs text-gray-500">
              আপনার সংরক্ষিত Movies ও Web Series
            </p>
          </div>

          <div className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-orange-50 px-3 text-sm font-bold text-orange-600">
            {items.length}
          </div>
        </header>

        {/* Search */}
        {items.length > 0 && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 shadow-sm">
            <Search size={18} className="shrink-0 text-gray-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your watchlist..."
              className="h-12 min-w-0 flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
          </div>
        )}

        {/* Empty State */}
        {items.length === 0 && (
          <section className="rounded-2xl border border-gray-200 bg-white px-5 py-12 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
              <Bookmark size={30} />
            </div>

            <h2 className="text-base font-bold text-gray-900">
              Your Watchlist is Empty
            </h2>

            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-500">
              পছন্দের Movie বা Web Series সংরক্ষণ করলে
              সেগুলো এখানে দেখতে পাবেন।
            </p>
          </section>
        )}

        {/* No Search Results */}
        {items.length > 0 && filteredItems.length === 0 && (
          <section className="rounded-2xl border border-gray-200 bg-white px-5 py-10 text-center shadow-sm">
            <Search
              size={27}
              className="mx-auto mb-3 text-gray-400"
            />

            <h2 className="text-sm font-bold text-gray-800">
              No Results Found
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              অন্য কোনো নাম দিয়ে Search করুন।
            </p>
          </section>
        )}

        {/* Watchlist Items */}
        {filteredItems.length > 0 && (
          <section className="space-y-3">
            {filteredItems.map((item) => {
              const media = toMedia(item);
              const poster =
                item.poster ||
                item.posterUrl ||
                item.image ||
                "";

              return (
                <article
                  key={item.id}
                  className="flex gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm"
                >
                  {/* Poster */}
                  <button
                    type="button"
                    onClick={() => onOpenMedia(media)}
                    className="relative h-28 w-[76px] shrink-0 overflow-hidden rounded-xl bg-gray-100"
                    aria-label={`Open ${item.title}`}
                  >
                    {poster ? (
                      <img
                        src={poster}
                        alt={item.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-400">
                        <Film size={25} />
                      </div>
                    )}

                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white transition hover:bg-black/30">
                      <Play
                        size={20}
                        className="opacity-0 drop-shadow hover:opacity-100"
                      />
                    </span>
                  </button>

                  {/* Details */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <button
                      type="button"
                      onClick={() => onOpenMedia(media)}
                      className="text-left"
                    >
                      <h3 className="line-clamp-2 text-sm font-bold text-gray-900">
                        {item.title}
                      </h3>
                    </button>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.year || "Movie / Web Series"}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenMedia(media)}
                        className="flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-2 text-xs font-bold text-orange-600 transition active:scale-95"
                      >
                        <Play size={14} />
                        Open
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100 active:scale-95"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Footer */}
        {items.length > 0 && (
          <p className="mt-5 text-center text-xs text-gray-400">
            {items.length} saved item{items.length === 1 ? "" : "s"}
          </p>
        )}

      </div>
    </main>
  );
}
