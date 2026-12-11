
"use client";

import { useState } from "react";
import {
  Clapperboard,
  Film,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Layers3,
  Tv,
  Library,
  Flame,
  Sparkles,
  Search,
  Bell,
} from "lucide-react";

import { useMedia } from "@/hooks/useMedia";
import MediaGrid from "@/components/media/MediaGrid";
import SearchBar from "@/components/common/SearchBar";

type FilterType = "all" | "movie" | "series";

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
    hasPreviousPage,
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

  function changePage(next: number) {
    if (next < 1 || next > totalPages) return;

    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filters = [
    { value: "all" as const, label: "All", icon: Layers3 },
    { value: "movie" as const, label: "Movies", icon: Film },
    { value: "series" as const, label: "Series", icon: Tv },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] text-white">

      {/* BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-red-600/[0.07] blur-[130px]" />
        <div className="absolute -right-40 top-96 h-96 w-96 rounded-full bg-amber-500/[0.05] blur-[130px]" />
      </div>

      {/* HERO */}
      <section className="relative border-b border-white/10 bg-gradient-to-b from-[#17100e] via-[#0c0b0b] to-[#080808]">

        <div className="mx-auto max-w-7xl px-4 pb-7 pt-8 sm:px-6 sm:pb-10 sm:pt-12 lg:px-8">

          {/* BRAND LABEL */}
          <div className="flex flex-wrap items-center gap-2">

            <span className="inline-flex items-center gap-2 rounded-md border border-red-500/30 bg-red-600/10 px-3 py-1.5 text-[10px] font-black tracking-[0.16em] text-red-300">
              <Flame size={13} />
              CHITROBARI ENTERTAINMENT
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold text-gray-300">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              MEDIA LIBRARY
            </span>

          </div>

          {/* TITLE */}
          <div className="mt-6 flex flex-wrap items-end justify-between gap-5">

            <div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
                Browse <span className="text-red-500">Library</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400 sm:text-base">
                Select a title to view available details.
                Explore movies and web series from ChitroBari.
              </p>
            </div>

            <div className="rounded-lg border border-amber-400/20 bg-amber-400/[0.07] px-4 py-3">
              <p className="text-lg font-black text-amber-300">
                {loading ? "..." : total.toLocaleString()}
              </p>
              <p className="text-[10px] font-bold tracking-wider text-gray-400">
                TOTAL TITLES
              </p>
            </div>

          </div>

          {/* NOTICE BOX - ADMIN NOTICE WILL BE CONNECTED LATER */}
          <div className="mt-7 overflow-hidden rounded-lg border border-amber-500/25 bg-gradient-to-r from-[#25140d] via-[#17100d] to-[#17100d] shadow-lg shadow-black/20">

            <div className="flex items-center gap-2 border-b border-amber-500/15 px-4 py-2.5">
              <Bell size={15} className="text-amber-400" />
              <span className="text-[10px] font-black tracking-[0.17em] text-amber-300">
                CHITROBARI NOTICE
              </span>
            </div>

            <div className="px-4 py-3">
              <p className="text-xs leading-6 text-amber-100/90 sm:text-sm">
                Welcome to CHITROBARI. Explore our movie and series
                collection and check the available qualities.
              </p>
            </div>

          </div>

          {/* SEARCH */}
          <div className="mt-6">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-300">
              <Search size={14} className="text-red-400" />
              SEARCH YOUR FAVOURITE TITLE
            </div>

            <SearchBar
              placeholder="Search movies and web series..."
              className="[&_form]:max-w-none [&_form]:rounded-lg [&_form]:border [&_form]:border-white/15 [&_form]:bg-[#151515] [&_form]:shadow-none [&_form]:p-2 [&_form_button]:rounded-md [&_form_button]:bg-red-600 [&_form_button]:text-white [&_form_button]:hover:bg-red-500 [&_form_div]:bg-white/5 [&_form_div]:text-gray-300"
            />
          </div>

        </div>
      </section>

      {/* CATALOGUE */}
      <section className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

        {/* SECTION HEADING */}
        <div className="mb-6 flex items-center justify-between gap-3">

          <div>
            <div className="mb-2 flex items-center gap-2 text-red-400">
              <Clapperboard size={15} />
              <span className="text-[10px] font-black tracking-[0.18em]">
                LATEST COLLECTION
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              Latest Releases
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Choose a movie or series to view details.
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-bold text-gray-300 sm:flex">
            <Sparkles size={13} className="text-amber-400" />
            CHITROBARI
          </div>

        </div>

        {/* FILTERS */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">

          {filters.map((option) => {
            const Icon = option.icon;
            const active = filter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => changeFilter(option.value)}
                aria-pressed={active}
                className={`inline-flex shrink-0 items-center gap-2 rounded-md border px-4 py-3 text-xs font-extrabold transition-all duration-200 ${
                  active
                    ? "border-red-500 bg-red-600 text-white shadow-lg shadow-red-950/30"
                    : "border-white/10 bg-[#151515] text-gray-300 hover:border-red-500/40 hover:text-white"
                }`}
              >
                <Icon size={16} />
                {option.label}
              </button>
            );
          })}

        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#111111]">

            <RefreshCw
              size={27}
              className="animate-spin text-red-500"
            />

            <p className="text-sm text-gray-400">
              Loading ChitroBari Library...
            </p>

          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/25 bg-red-500/[0.06] p-6 text-center">

            <p className="text-sm text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-red-600 px-5 py-3 text-xs font-black text-white transition hover:bg-red-500"
            >
              TRY AGAIN
            </button>

          </div>
        )}

        {/* MEDIA GRID */}
        {!loading && !error && (
          <MediaGrid
            items={items}
            emptyMessage="No movies or series are currently available."
          />
        )}

        {/* PAGINATION */}
        {!loading && !error && totalPages > 1 && (
          <div className="mx-auto mt-9 grid max-w-sm grid-cols-3 items-center gap-2">

            <button
              type="button"
              disabled={!hasPreviousPage}
              onClick={() => changePage(page - 1)}
              className="flex items-center justify-center gap-1 rounded-md border border-white/10 bg-[#151515] px-2 py-3 text-xs font-bold text-gray-200 transition hover:border-red-500/40 disabled:opacity-30"
            >
              <ChevronLeft size={15} />
              BACK
            </button>

            <span className="text-center text-xs font-black text-red-400">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={!hasNextPage}
              onClick={() => changePage(page + 1)}
              className="flex items-center justify-center gap-1 rounded-md border border-white/10 bg-[#151515] px-2 py-3 text-xs font-bold text-gray-200 transition hover:border-red-500/40 disabled:opacity-30"
            >
              NEXT
              <ChevronRight size={15} />
            </button>

          </div>
        )}

      </section>

      {/* FOOTER */}
      <footer className="relative border-t border-white/10 bg-black px-4 py-7 text-center">

        <div className="flex items-center justify-center gap-2 text-sm font-black tracking-[0.18em] text-white">
          <Film size={17} className="text-red-500" />
          CHITROBARI
        </div>

        <p className="mt-2 text-[10px] tracking-wider text-gray-500">
          WELCOME TO CHITROBARI
        </p>

        <p className="mt-2 text-[9px] text-gray-700">
          Your Entertainment Destination
        </p>

      </footer>

    </main>
  );
}
