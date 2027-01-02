
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Clock3,
  Film,
  Play,
  Search,
} from "lucide-react";

import {
  getWatchHistory,
  type GuestMedia,
} from "../lib/guest-library";

import type { Media } from "../types/media";

interface Props {
  onBack: () => void;
  onOpenMedia: (media: Media) => void;
}

function toMedia(item: GuestMedia): Media {
  return {
    _id: item.id,
    title: item.title,
    poster: item.poster,
    type: item.type ?? "movie",
  };
}

function formatViewedDate(timestamp: number): string {
  if (!timestamp) return "Recently viewed";

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "Recently viewed";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RecentlyViewedPage({
  onBack,
  onOpenMedia,
}: Props) {
  const [items, setItems] = useState<GuestMedia[]>([]);
  const [search, setSearch] = useState("");

  const loadHistory = () => {
    setItems(getWatchHistory());
  };

  useEffect(() => {
    loadHistory();

    const handleChange = () => loadHistory();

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

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase().trim())
  );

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
              Recently Viewed
            </h1>
            <p className="text-xs text-gray-500">
              সম্প্রতি দেখা Movies ও Web Series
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
              placeholder="Search recently viewed..."
              className="h-12 min-w-0 flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
          </div>
        )}

        {/* Empty State */}
        {items.length === 0 && (
          <section className="rounded-2xl border border-gray-200 bg-white px-5 py-12 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
              <Clock3 size={30} />
            </div>

            <h2 className="text-base font-bold text-gray-900">
              Nothing Viewed Yet
            </h2>

            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-500">
              আপনি Movie বা Web Series খুললে সেগুলো এখানে
              দেখা যেতে পারে।
            </p>
          </section>
        )}

        {/* Search Empty State */}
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
              অন্য নাম দিয়ে Search করুন।
            </p>
          </section>
        )}

        {/* History List */}
        {filteredItems.length > 0 && (
          <section className="space-y-3">
            {filteredItems.map((item) => {
              const media = toMedia(item);

              return (
                <article
                  key={item.id}
                  className="flex gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm"
                >
                  {/* Poster */}
                  <button
                    type="button"
                    onClick={() => onOpenMedia(media)}
                    aria-label={`Open ${item.title}`}
                    className="relative h-28 w-[76px] shrink-0 overflow-hidden rounded-xl bg-gray-100"
                  >
                    {item.poster ? (
                      <img
                        src={item.poster}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-400">
                        <Film size={25} />
                      </div>
                    )}

                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
                      <Play size={20} />
                    </span>
                  </button>

                  {/* Information */}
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

                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {item.type ?? "movie"}
                    </p>

                    <div className="mt-auto">
                      <p className="flex items-center gap-1.5 text-[11px] text-gray-400">
                        <Clock3 size={12} />
                        {formatViewedDate(item.updatedAt)}
                      </p>

                      <button
                        type="button"
                        onClick={() => onOpenMedia(media)}
                        className="mt-2 flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-2 text-xs font-bold text-orange-600 transition active:scale-95"
                      >
                        <Play size={14} />
                        Open Again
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
            {items.length} recently viewed item
            {items.length === 1 ? "" : "s"}
          </p>
        )}

      </div>
    </main>
  );
}
