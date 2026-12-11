
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Film, Sparkles } from "lucide-react";

import SearchBar from "@/components/common/SearchBar";
import SearchResults from "@/components/search/SearchResults";

function SearchPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  return (
    <main className="cb-fire-page min-h-screen pb-24 pt-24 text-white sm:pt-28">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* SEARCH HEADER */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-500/25 bg-black/50 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-300 shadow-lg backdrop-blur-md">
            <Sparkles size={14} />
            ChitroBari Search
          </div>

          <h1 className="cb-fire-heading text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            Find Your Next
            <span className="mt-2 block bg-gradient-to-r from-orange-300 via-red-400 to-yellow-200 bg-clip-text text-transparent">
              Favourite Watch
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Search movies and series from the ChitroBari
            Telegram media library.
          </p>
        </section>

        {/* SEARCH BAR */}
        <section className="mx-auto mt-10 max-w-3xl">
          <div className="rounded-2xl border border-red-500/25 bg-[#090606]/85 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <SearchBar
              defaultValue={query}
              placeholder="Search movies, series, actors..."
            />
          </div>
        </section>

        {/* SEARCH RESULTS */}
        <section className="mt-14">
          {query.trim().length > 0 ? (
            <SearchResults
              key={query}
              query={query}
            />
          ) : (
            <div className="mx-auto mt-12 max-w-xl rounded-3xl border border-red-500/20 bg-[#090606]/85 px-6 py-12 text-center shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-500/25 bg-orange-500/10 text-orange-300">
                <Search size={30} />
              </div>

              <h2 className="cb-fire-heading mt-6 text-xl font-bold text-white">
                Start Your Search
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-300">
                Enter a movie or series name above to
                explore available files in our library.
              </p>

              <div className="mt-6 flex justify-center">
                <Film size={20} className="text-orange-400" />
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="cb-fire-page flex min-h-screen items-center justify-center text-white">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-orange-500/20 border-t-orange-500" />

            <p className="mt-5 text-sm text-gray-300">
              Loading ChitroBari Search...
            </p>
          </div>
        </main>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
