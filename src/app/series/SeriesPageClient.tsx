
"use client";

import { useState } from "react";
import { Clapperboard, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";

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
    <main className="container min-h-screen py-8 sm:py-10">
      <section className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <Clapperboard
            size={28}
            className="text-violet-400"
          />

          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            All Web Series
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          Explore your favourite web series on ChitroBari.
        </p>
      </section>

      <div className="mb-8">
        <SearchBar placeholder="Search web series..." />
      </div>

      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">
          Series Collection
        </h2>

        <span className="text-sm text-gray-400">
          {total} Series
        </span>
      </div>

      {loading && (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
          <p className="text-sm text-gray-400">
            Loading web series...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
          <p className="mb-4 text-sm text-red-400">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <MediaGrid
            items={items}
            emptyMessage="No web series available yet. Please check again later."
          />

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-sm text-gray-300">
                Page {page} of {totalPages}
              </span>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
