"use client";

import { useState } from "react";
import {
  Clapperboard,
  Film,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Layers3,
} from "lucide-react";

import { useMedia } from "@/hooks/useMedia";
import MediaGrid from "@/components/media/MediaGrid";
import SearchBar from "@/components/common/SearchBar";

type FilterType = "all" | "movie" | "series";

// প্রতি পেজে ২০টি Grouped Movie/Series।
const ITEMS_PER_PAGE = 20;

export default function HomePage() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [page, setPage] = useState(1);

  const {
    items,
    loading,
    error,
    total,
    totalPages,
    hasNextPage,
  } = useMedia({
    type: filter === "all" ? undefined : filter,
    page,
    limit: ITEMS_PER_PAGE,
  });

  function changeFilter(value: FilterType) {
    setFilter(value);
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToPreviousPage() {
    if (page <= 1) return;

    setPage((current) => Math.max(1, current - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToNextPage() {
    if (!hasNextPage) return;

    setPage((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#070710] text-white">

      {/* CINEMATIC HERO */}
      <section className="relative isolate overflow-hidden border-b border-white/10">

        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.30),transparent_55%),radial-gradient(ellipse_at_100%_100%,rgba(88,28,135,0.16),transparent_45%)]" />

        <div className="absolute -left-32 top-20 -z-10 h-72 w-72 rounded-full bg-violet-600/20 blur-[110px]" />

        <div className="absolute -right-32 bottom-0 -z-10 h-72 w-72 rounded-full bg-fuchsia-600/10 blur-[110px]" />

        <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-[10px] font-black tracking-[0.2em] text-violet-200">
            <Sparkles size={13} />
            CHITROBARI ENTERTAINMENT
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.65fr]">

            <div>
              <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl">
                ENTER THE
                <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent">
                  CINEMATIC
                </span>
                UNIVERSE
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
                Explore movies and web series together.
                Discover your next favourite entertainment
                on ChitroBari.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={() => changeFilter("all")}
                  className="rounded-xl bg-violet-600 px-5 py-3 text-xs font-extrabold shadow-lg shadow-violet-950/50 transition hover:bg-violet-500"
                >
                  <span className="flex items-center gap-2">
                    <Layers3 size={15} />
                    EXPLORE COLLECTION
                  </span>
                </button>

                <button
                  onClick={() => changeFilter("movie")}
                  className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-xs font-bold text-gray-200 transition hover:border-violet-400/50 hover:bg-violet-500/10"
                >
                  <Film size={15} className="mr-2 inline" />
                  MOVIES
                </button>
              </div>
            </div>

            {/* 3D DECORATION */}
            <div className="relative hidden h-[260px] items-center justify-center lg:flex">
              <div className="absolute h-64 w-64 rounded-full border border-violet-400/10" />
              <div className="absolute h-52 w-52 rounded-full border border-violet-400/15" />
              <div className="absolute h-40 w-40 rounded-full bg-violet-600/20 blur-3xl" />

              <div className="relative flex h-36 w-28 rotate-[-13deg] items-center justify-center rounded-2xl border border-violet-300/30 bg-gradient-to-br from-violet-500/40 to-[#151020] shadow-2xl shadow-violet-950/70">
                <Film size={48} className="text-violet-100" />
              </div>

              <div className="absolute right-12 top-12 flex h-36 w-28 rotate-[12deg] items-center justify-center rounded-2xl border border-fuchsia-300/20 bg-gradient-to-br from-fuchsia-500/30 to-[#151020] shadow-2xl">
                <Clapperboard size={43} className="text-fuchsia-100" />
              </div>
            </div>

          </div>

          <div className="mt-9">
            <SearchBar placeholder="Search movies and web series..." />
          </div>

        </div>
      </section>

      {/* MAIN CATALOGUE */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">

          <div>
            <div className="mb-2 flex items-center gap-2 text-violet-300">
              <Sparkles size={15} />
              <span className="text-[10px] font-black tracking-[0.2em]">
                DISCOVER CONTENT
              </span>
            </div>

            <h2 className="text-2xl font-black sm:text-3xl">
              Movie & Series Collection
            </h2>

            <p className="mt-2 text-xs text-gray-500">
              Browse all available content in one place.
            </p>
          </div>

          <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-xs font-bold text-violet-200">
            {loading ? "Loading..." : `${total.toLocaleString()} Titles`}
          </div>

        </div>

        {/* FILTER BUTTONS */}
        <div className="mb-8 flex flex-wrap gap-2">

          {([
            { value: "all", label: "ALL CONTENT", icon: Layers3 },
            { value: "movie", label: "MOVIES", icon: Film },
            { value: "series", label: "WEB SERIES", icon: Clapperboard },
          ] as const).map((option) => {
            const Icon = option.icon;
            const active = filter === option.value;

            return (
              <button
                key={option.value}
                onClick={() => changeFilter(option.value)}
                className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-[10px] font-black tracking-wide transition ${
                  active
                    ? "border-violet-400/40 bg-violet-600 text-white shadow-lg shadow-violet-950/40"
                    : "border-white/10 bg-white/[0.04] text-gray-400 hover:border-violet-400/30 hover:text-white"
                }`}
              >
                <Icon size={15} />
                {option.label}
              </button>
            );
          })}

        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-white/[0.025]">
            <RefreshCw size={30} className="animate-spin text-violet-400" />
            <p className="text-sm text-gray-400">
              Loading movie collection...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-7 text-center">
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-violet-600 px-5 py-3 text-xs font-bold"
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {/* MOVIE GRID */}
        {!loading && !error && (
          <div className="relative">

            <div className="pointer-events-none absolute -inset-5 -z-10 rounded-3xl bg-violet-600/[0.035] blur-2xl" />

            <MediaGrid
              items={items}
              emptyMessage="No movies or web series are available in the catalogue yet."
            />

          </div>
        )}

        {/* PAGINATION */}
        {!loading && !error && totalPages > 0 && (
          <div className="mx-auto mt-12 grid w-full max-w-md grid-cols-3 items-center gap-2">

            {/* BACK - LEFT */}
            <button
              disabled={page <= 1}
              onClick={goToPreviousPage}
              className="flex min-w-0 items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 py-3 text-[11px] font-bold transition hover:border-violet-400/40 hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-30 sm:gap-2 sm:px-4 sm:text-xs"
            >
              <ChevronLeft size={16} />
              BACK
            </button>

            {/* PAGE NUMBER - CENTER */}
            <div className="flex min-w-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 px-1 py-3 text-[10px] font-black text-violet-200 sm:px-3 sm:text-xs">
              PAGE {page} / {totalPages}
            </div>

            {/* NEXT - RIGHT */}
            <button
              disabled={!hasNextPage}
              onClick={goToNextPage}
              className="flex min-w-0 items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 py-3 text-[11px] font-bold transition hover:border-violet-400/40 hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-30 sm:gap-2 sm:px-4 sm:text-xs"
            >
              NEXT
              <ChevronRight size={16} />
            </button>

          </div>
        )}

      </section>

    </main>
  );
}
