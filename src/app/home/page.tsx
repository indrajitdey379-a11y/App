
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
  Tv,
  Library,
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
    <main className="min-h-screen overflow-hidden bg-[#071018] text-white">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-emerald-500/[0.08] blur-[120px]" />
        <div className="absolute -right-40 top-72 h-96 w-96 rounded-full bg-cyan-500/[0.07] blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-teal-500/[0.05] blur-[120px]" />
      </div>

      {/* Hero */}
      <section className="relative border-b border-white/[0.07] bg-gradient-to-br from-[#102a30] via-[#0b1922] to-[#071018]">
        <div className="mx-auto max-w-7xl px-4 pb-9 pt-9 sm:px-6 sm:pb-12 sm:pt-14 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-3 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-emerald-200">
              <Sparkles size={13} />
              CHITROBARI ENTERTAINMENT
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-semibold text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              MEDIA LIBRARY
            </span>
          </div>

          <div className="mt-7 grid items-center gap-7 lg:grid-cols-[1fr_auto]">
            <div>
              <h1 className="max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">
                Your Stories.
                <span className="mt-1 block bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                  Your Screen.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Discover movies and web series from the
                ChitroBari collection. Find a title, explore
                available quality and view its details.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => changeFilter("all")}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-[#06130f] shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400 active:scale-[0.98]"
                >
                  <Library size={15} />
                  Explore Library
                </button>

                <button
                  type="button"
                  onClick={() => changeFilter("movie")}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-emerald-300/30 hover:bg-emerald-400/10"
                >
                  <Film size={15} />
                  Movies
                </button>

                <button
                  type="button"
                  onClick={() => changeFilter("series")}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-emerald-300/30 hover:bg-emerald-400/10"
                >
                  <Clapperboard size={15} />
                  Series
                </button>
              </div>
            </div>

            <div className="hidden items-center justify-center lg:flex">
              <div className="relative flex h-48 w-48 items-center justify-center rounded-[2rem] border border-emerald-300/15 bg-emerald-300/[0.04] shadow-2xl shadow-emerald-950/30">
                <div className="absolute inset-4 rounded-[1.5rem] border border-emerald-300/10" />
                <div className="absolute h-28 w-28 rounded-full bg-emerald-400/10 blur-2xl" />
                <Film
                  size={76}
                  strokeWidth={1.1}
                  className="relative text-emerald-200"
                />
              </div>
            </div>
          </div>

          <div className="mt-8">
            <SearchBar
              placeholder="Search movies and web series..."
              className="[&_form]:max-w-none [&_form]:rounded-xl [&_form]:border-emerald-300/15 [&_form]:bg-[#0b1922] [&_form]:shadow-none [&_form]:p-2 [&_form_button]:rounded-lg [&_form_button]:bg-emerald-500 [&_form_button]:text-[#06130f] [&_form_button]:hover:bg-emerald-400 [&_form_div]:bg-emerald-400/10 [&_form_div]:text-emerald-300"
            />
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-11 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-emerald-300">
              <Clapperboard size={15} />
              <span className="text-[10px] font-extrabold tracking-[0.18em]">
                YOUR COLLECTION
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              Browse Library
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Select a title to view available details.
            </p>
          </div>

          <div className="rounded-lg border border-emerald-300/15 bg-emerald-300/[0.07] px-3 py-2 text-xs font-bold text-emerald-200">
            {loading
              ? "Loading..."
              : `${total.toLocaleString()} Titles`}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {filters.map((option) => {
            const Icon = option.icon;
            const active = filter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => changeFilter(option.value)}
                aria-pressed={active}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-bold transition ${
                  active
                    ? "border-emerald-400/40 bg-emerald-500 text-[#06130f]"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-emerald-300/30 hover:text-white"
                }`}
              >
                <Icon size={15} />
                {option.label}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#0d1922]">
            <RefreshCw
              size={28}
              className="animate-spin text-emerald-400"
            />
            <p className="text-sm text-slate-400">
              Loading ChitroBari library...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.05] p-6 text-center">
            <p className="text-sm text-red-300">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#06130f]"
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {!loading && !error && (
          <MediaGrid
            items={items}
            emptyMessage="No movies or series are currently available."
          />
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="mx-auto mt-9 grid max-w-sm grid-cols-3 items-center gap-2">
            <button
              type="button"
              disabled={!hasPreviousPage}
              onClick={() => changePage(page - 1)}
              className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-3 text-xs font-bold text-slate-200 hover:border-emerald-300/30 disabled:opacity-30"
            >
              <ChevronLeft size={15} />
              BACK
            </button>

            <span className="text-center text-xs font-bold text-emerald-300">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={!hasNextPage}
              onClick={() => changePage(page + 1)}
              className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-3 text-xs font-bold text-slate-200 hover:border-emerald-300/30 disabled:opacity-30"
            >
              NEXT
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </section>

      <footer className="border-t border-white/[0.07] bg-[#071018] px-4 py-6 text-center">
        <div className="flex items-center justify-center gap-2 text-xs font-black tracking-[0.16em] text-slate-400">
          <Film size={15} className="text-emerald-400" />
          CHITROBARI
        </div>
        <p className="mt-2 text-[10px] text-slate-600">
          Your entertainment library
        </p>
      </footer>
    </main>
  );
}
