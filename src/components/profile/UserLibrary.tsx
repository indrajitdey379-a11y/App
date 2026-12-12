
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  History,
  Film,
  Tv,
  Trash2,
  Loader2,
  RefreshCw,
  Search,
  AlertCircle,
} from "lucide-react";

type LibraryKind = "watchlist" | "history";

interface LibraryItem {
  mediaId: string;
  title: string;
  poster?: string;
  mediaType: "movie" | "series";
  releaseYear?: number;
  createdAt: string;
  watchedAt?: string;
}

interface Props {
  kind: LibraryKind;
}

interface LibraryResponse {
  items?: LibraryItem[];
  success?: boolean;
  error?: string;
}

export default function UserLibrary({ kind }: Props) {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState("");

  const isHistory = kind === "history";

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/library?kind=${kind}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const result =
        (await response.json()) as LibraryResponse;

      if (response.status === 401) {
        setItems([]);
        setError("Please login to access your personal library.");
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to load your library."
        );
      }

      setItems(
        Array.isArray(result.items) ? result.items : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  async function removeItem(mediaId: string) {
    if (removing) return;

    setRemoving(mediaId);
    setError("");

    try {
      const response = await fetch(
        `/api/library?kind=${kind}&mediaId=${encodeURIComponent(mediaId)}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Unable to remove item."
        );
      }

      setItems((previous) =>
        previous.filter(
          (item) => item.mediaId !== mediaId
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove item."
      );
    } finally {
      setRemoving("");
    }
  }

  return (
    <main className="container min-h-screen py-10 sm:py-14">

      {/* HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-500/30 bg-gradient-to-br from-red-900/60 to-orange-800/20 text-orange-300 shadow-[0_0_25px_rgba(249,80,20,0.12)]">
            {isHistory ? (
              <History size={27} />
            ) : (
              <Bookmark size={27} />
            )}
          </div>

          <div>
            <p className="text-[10px] font-black tracking-[0.2em] text-orange-400">
              CHITROBARI • YOUR ACCOUNT
            </p>

            <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
              {isHistory ? "Watch History" : "My Watchlist"}
            </h1>
          </div>

        </div>

        <button
          type="button"
          onClick={loadItems}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-orange-500/30 bg-black/40 px-4 py-3 text-xs font-bold text-orange-200 hover:bg-orange-950/30 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* SUMMARY */}
      <div className="mb-7 rounded-2xl border border-orange-500/20 bg-gradient-to-r from-red-950/40 via-[#111018] to-orange-950/20 p-5">

        <p className="text-sm leading-6 text-gray-300">
          {isHistory
            ? "Your latest 50 watched movies and series are saved here."
            : "Keep your favourite movies and series together in one place."}
        </p>

        <p className="mt-3 text-xs font-bold text-orange-300">
          {items.length} {items.length === 1 ? "ITEM" : "ITEMS"}
        </p>

      </div>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-950/30 p-4 text-sm text-red-200"
        >
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0"
          />
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading ? (

        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-white/10 bg-[#111018] text-sm text-gray-400">
          <Loader2
            size={20}
            className="mr-2 animate-spin"
          />
          Loading your library...
        </div>

      ) : items.length === 0 ? (

        /* EMPTY STATE */
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#111018] px-5 py-12 text-center">

          {isHistory ? (
            <History
              size={43}
              className="mb-4 text-orange-400/70"
            />
          ) : (
            <Bookmark
              size={43}
              className="mb-4 text-orange-400/70"
            />
          )}

          <h2 className="text-xl font-bold text-white">
            {isHistory
              ? "No Watch History Yet"
              : "Your Watchlist is Empty"}
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-gray-400">
            {isHistory
              ? "Your watched movies and series will appear here when the watch-history feature is connected."
              : "Explore ChitroBari and add your favourite movies and series to your Watchlist."}
          </p>

          <Link
            href="/home"
            className="mt-6 flex items-center gap-2 rounded-xl border border-orange-400/30 bg-gradient-to-r from-red-700 to-orange-600 px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
          >
            <Search size={17} />
            Explore ChitroBari
          </Link>

        </div>

      ) : (

        /* LIBRARY ITEMS */
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">

          {items.map((item) => (

            <article
              key={item.mediaId}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111018] transition hover:-translate-y-1 hover:border-orange-500/40"
            >

              <div className="relative aspect-[2/3] overflow-hidden bg-black">

                {item.poster ? (

                  <img
                    src={item.poster}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                ) : (

                  <div className="flex h-full items-center justify-center text-gray-600">
                    {item.mediaType === "series" ? (
                      <Tv size={35} />
                    ) : (
                      <Film size={35} />
                    )}
                  </div>

                )}

                <span className="absolute left-2 top-2 rounded-md border border-orange-400/30 bg-black/75 px-2 py-1 text-[9px] font-bold uppercase text-orange-200">
                  {item.mediaType}
                </span>

              </div>

              <div className="p-3">

                <h2 className="line-clamp-2 min-h-10 text-sm font-bold text-white">
                  {item.title}
                </h2>

                {item.releaseYear && (
                  <p className="mt-1 text-xs text-gray-500">
                    {item.releaseYear}
                  </p>
                )}

                {isHistory && item.watchedAt && (
                  <p className="mt-2 text-[10px] text-gray-500">
                    {new Date(
                      item.watchedAt
                    ).toLocaleDateString()}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => removeItem(item.mediaId)}
                  disabled={removing === item.mediaId}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-950/20 px-2 py-2 text-[11px] font-bold text-red-300 transition hover:bg-red-950/50 disabled:opacity-50"
                >

                  {removing === item.mediaId ? (
                    <Loader2
                      size={14}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2 size={14} />
                  )}

                  {isHistory
                    ? "Remove"
                    : "Remove from List"}

                </button>

              </div>

            </article>

          ))}

        </div>

      )}

    </main>
  );
}
