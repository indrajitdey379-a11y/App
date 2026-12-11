
"use client";

import { useState } from "react";
import {
  Film,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
} from "lucide-react";

import SearchBar from "@/components/common/SearchBar";
import MediaGrid from "@/components/media/MediaGrid";
import { useMedia } from "@/hooks/useMedia";

const ITEMS_PER_PAGE = 20;

export default function MoviesPage() {
  const [page, setPage] = useState(1);

  const {
    media: movies,
    loading,
    error,
    total,
    totalPages,
    hasNextPage,
  } = useMedia({
    type: "movie",
    page,
    limit: ITEMS_PER_PAGE,
  });

  return (
    <main className="cb-fire-page min-h-screen text-white">
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">

        {/* PAGE HEADER */}
        <section className="relative overflow-hidden rounded-3xl border border-red-500/25 bg-[#090606]/85 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-red-600/10 blur-[90px]" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-orange-500/20 bg-orange-500/10 text-orange-300">
                <Film size={25} />
              </div>

              <span className="cb-fire-eyebrow text-xs">
                ChitroBari Collection
              </span>
            </div>

            <h1 className="cb-fire-heading mt-5 text-3xl font-black sm:text-5xl">
              All Movies
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
              Explore movies available in the connected media catalogue.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-gray-200">
              <Film size={16} className="text-orange-400" />
              {loading
                ? "Loading movies..."
                : `${total.toLocaleString()} Movies`}
            </div>
          </div>
        </section>

        {/* SEARCH */}
        <section className="mt-8 rounded-2xl border border-red-500/20 bg-[#090606]/80 p-4 backdrop-blur-xl sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <Search size={17} className="text-orange-400" />

            <h2 className="text-sm font-bold text-white">
              Find a Movie
            </h2>
          </div>

          <SearchBar placeholder="Search movies..." />
        </section>

        {/* COLLECTION HEADING */}
        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="cb-fire-eyebrow text-xs">
                Browse Library
              </p>

              <h2 className="cb-fire-heading mt-2 text-2xl font-black sm:text-3xl">
                Movies Collection
              </h2>
            </div>

            <span className="rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-gray-300">
              Page {page} of {Math.max(totalPages, 1)}
            </span>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/20 bg-[#090606]/85">
              <RefreshCw
                size={30}
                className="animate-spin text-orange-400"
              />

              <p className="text-sm text-gray-300">
                Loading movie collection...
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-500/25 bg-[#090606]/90 p-6 text-center">
              <p className="text-sm text-red-300">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setPage((current) => current)}
                className="mt-4 rounded-lg border border-orange-500/30 bg-orange-600/20 px-5 py-2 text-sm font-bold text-orange-200 transition hover:bg-orange-600/30"
              >
                Retry
              </button>
            </div>
          )}

          {/* MOVIE GRID */}
          {!loading && !error && (
            <MediaGrid
              items={movies}
              emptyMessage="No movies found in the connected catalogue."
            />
          )}

          {/* PAGINATION */}
          {!loading && !error && totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((current) => Math.max(1, current - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm font-bold text-white transition hover:border-orange-500/50 hover:bg-orange-500/10 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="rounded-xl border border-orange-500/20 bg-orange-500/10 px-5 py-3 text-sm font-bold text-orange-300">
                {page} / {totalPages}
              </span>

              <button
                type="button"
                disabled={!hasNextPage}
                onClick={() => {
                  setPage((current) => current + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm font-bold text-white transition hover:border-orange-500/50 hover:bg-orange-500/10 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          )}

          {!loading && !error && total > 0 && (
            <p className="mt-5 text-center text-xs text-gray-400">
              Showing {movies.length} movies on this page ·{" "}
              {total.toLocaleString()} total
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
