
"use client";

import { useState } from "react";
import {
  Clapperboard,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import SearchBar from "@/components/common/SearchBar";
import MediaGrid from "@/components/media/MediaGrid";
import { useMedia } from "@/hooks/useMedia";

export default function SeriesPageClient() {
  const [page, setPage] = useState(1);

  const {
    items,
    loading,
    error,
    total,
    totalPages,
  } = useMedia({
    type: "series",
    page,
    limit: 20,
  });

  return (
    <main className="cb-fire-page min-h-screen py-8 text-white sm:py-10">
      <div className="container relative z-10 py-4 sm:py-6">

        {/* PAGE HEADER */}
        <section className="cb-fire-panel mb-8 rounded-3xl p-6 sm:p-9">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-orange-500/20 bg-orange-500/10">
              <Clapperboard
                size={28}
                className="text-orange-400"
              />
            </div>

            <span className="cb-fire-eyebrow text-xs">
              ChitroBari Collection
            </span>
          </div>

          <h1 className="cb-fire-heading mt-5 text-2xl font-extrabold text-white sm:text-4xl">
            All Web Series
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-300">
            Explore your favourite web series on ChitroBari.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-gray-200">
            <Clapperboard size={16} className="text-orange-400" />
            {loading ? "Loading series..." : `${total} Series`}
          </div>
        </section>

        {/* SEARCH BAR */}
        <section className="cb-fire-panel mb-8 rounded-2xl p-3 sm:p-4">
          <div className="mb-3 flex items-center gap-2">
            <SearchBar
              placeholder="Search web series..."
            />
          </div>
        </section>

        {/* COLLECTION HEADING */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="cb-fire-eyebrow text-xs">
              Browse Library
            </p>

            <h2 className="cb-fire-heading mt-2 text-2xl font-bold text-white sm:text-3xl">
              Series Collection
            </h2>
          </div>

          <span className="rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-gray-300">
            {total} Series
          </span>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-red-500/20 bg-[#090606]/85">
            <RefreshCw
              size={30}
              className="animate-spin text-orange-400"
            />

            <p className="text-sm text-gray-300">
              Loading web series...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/25 bg-[#090606]/90 p-6 text-center">
            <p className="mb-4 text-sm text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-lg border border-orange-500/30 bg-orange-600/20 px-4 py-2 text-sm font-semibold text-orange-200 transition hover:bg-orange-600/30"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* SERIES GRID */}
        {!loading && !error && (
          <>
            <MediaGrid
              items={items}
              emptyMessage="No web series available yet. Please check again later."
            />

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                  disabled={page <= 1}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm font-bold text-white transition hover:border-orange-500/50 hover:bg-orange-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span className="rounded-xl border border-orange-500/20 bg-orange-500/10 px-5 py-3 text-sm font-bold text-orange-300">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    )
                  }
                  disabled={page >= totalPages}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm font-bold text-white transition hover:border-orange-500/50 hover:bg-orange-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
