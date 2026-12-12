
"use client";

import { useState } from "react";
import {
  Film,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Layers3,
  Tv,
  Clapperboard,
  Search,
  Bell,
  Sparkles,
  Play,
} from "lucide-react";

import { useMedia } from "@/hooks/useMedia";
import { useFeaturedArtwork } from "@/hooks/useFeaturedArtwork";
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

  // Featured media with TMDB artwork
  const featuredMedia = useFeaturedArtwork(items?.[0]);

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
    { value: "all" as const, label: "ALL", icon: Layers3 },
    { value: "movie" as const, label: "MOVIES", icon: Film },
    { value: "series" as const, label: "WEB SERIES", icon: Tv },
  ];

  return (
    <main className="cb-cinematic-page min-h-screen overflow-hidden text-white">

      {/* BACKGROUND LIGHT EFFECTS */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-40 top-40 h-80 w-80 rounded-full bg-red-700/[0.07] blur-[120px]" />
        <div className="absolute -right-40 top-[700px] h-96 w-96 rounded-full bg-amber-500/[0.04] blur-[130px]" />
      </div>

      {/* MAIN HOME CONTENT */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* CINEMATIC HERO BANNER */}
        {!loading && featuredMedia && (
          <section className="pt-5 sm:pt-7">
            <div className="relative isolate min-h-[280px] overflow-hidden rounded-2xl border border-red-500/20 bg-[#120808] shadow-xl shadow-red-950/20 sm:min-h-[390px]">

              {/* Featured image */}
              {(
                featuredMedia.backdrop ||
                featuredMedia.poster
              ) && (
                <img
                  src={
                    featuredMedia.backdrop ||
                    featuredMedia.poster ||
                    ""
                  }
                  alt={featuredMedia.title}
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 z-0 h-full w-full object-cover object-center"
                />
              )}

              {/* Dark image overlay */}
              <div className="absolute inset-0 z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />

              <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-transparent to-black/10" />

              {/* Hero content */}
              <div className="relative z-20 flex min-h-[280px] max-w-xl flex-col justify-end p-5 sm:min-h-[390px] sm:p-9">

                <span className="mb-3 flex items-center gap-2 text-[10px] font-black tracking-[0.22em] text-red-400 sm:text-xs">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  FEATURED ON CHITROBARI
                </span>

                <h1 className="line-clamp-2 text-3xl font-black leading-tight text-white drop-shadow-lg sm:text-5xl">
                  {featuredMedia.title}
                </h1>

                <p className="mt-2 line-clamp-3 max-w-md text-xs leading-6 text-gray-200 sm:text-sm">
                  {featuredMedia.description ||
                    "Explore movies and web series on ChitroBari."}
                </p>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("cb-collection")
                        ?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        })
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-red-500/60 bg-red-600 px-5 py-3 text-xs font-black text-white shadow-lg shadow-red-950/40 transition-colors hover:bg-red-500"
                  >
                    <Play size={16} fill="currentColor" />
                    EXPLORE COLLECTION
                  </button>
                </div>

              </div>
            </div>
          </section>
        )}

        {/* NOTICE BOX */}
        <section className="pt-7 sm:pt-9">
          <div className="overflow-hidden rounded-lg border border-red-900/50 bg-gradient-to-r from-[#210d0d] via-[#160d0d] to-[#120d0d] shadow-lg shadow-red-950/10">

            <div className="flex items-center gap-2 border-b border-red-900/40 px-4 py-3">
              <Bell size={17} className="shrink-0 text-yellow-400" />

              <h2 className="text-xs font-black tracking-[0.16em] text-red-300 sm:text-sm">
                CHITROBARI NOTICE
              </h2>

              <span className="ml-auto h-2 w-2 animate-pulse rounded-full bg-red-500" />
            </div>

            <div className="px-4 py-4 sm:px-5">
              <p className="text-sm leading-7 text-gray-200 sm:text-base">
                Welcome to CHITROBARI. Explore our movie and web series
                collection and check the available qualities.
              </p>
            </div>

          </div>
        </section>

        {/* SEARCH SECTION */}
        <section className="pt-7 sm:pt-9">

          <div className="mb-3 flex items-center gap-2">
            <Search size={17} className="text-red-500" />

            <h2 className="text-xs font-black tracking-[0.13em] text-gray-200 sm:text-sm">
              SEARCH YOUR FAVOURITE TITLE
            </h2>
          </div>

          <div className="rounded-xl border border-red-900/30 bg-[#151111] p-2 shadow-lg shadow-black/30 transition duration-300 focus-within:border-red-600/60">
            <SearchBar
              placeholder="Search movies and web series..."
              className="[&_form]:max-w-none [&_form]:rounded-lg [&_form]:border-0 [&_form]:bg-transparent [&_form]:p-1 [&_form_button]:rounded-lg [&_form_button]:bg-red-600 [&_form_button]:text-white [&_form_button]:hover:bg-red-500"
            />
          </div>

        </section>

        {/* LATEST COLLECTION HEADING */}
        <section
          id="cb-collection"
          className="scroll-mt-5 pt-10 sm:pt-12"
        >

          <div className="flex items-end justify-between gap-3">

            <div>
              <div className="mb-2 flex items-center gap-2 text-red-400">
                <Clapperboard size={17} />

                <span className="text-[10px] font-black tracking-[0.2em] sm:text-xs">
                  LATEST COLLECTION
                </span>
              </div>

              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Latest <span className="text-red-500">Releases</span>
              </h2>

              <p className="mt-2 text-xs text-gray-400 sm:text-sm">
                Choose a title to view available details.
              </p>
            </div>

            {/* TOTAL TITLES */}
            <div className="shrink-0 rounded-lg border border-yellow-500/20 bg-yellow-500/[0.06] px-3 py-2.5 text-right sm:px-4">

              <p className="text-base font-black text-yellow-400 sm:text-xl">
                {loading ? "..." : total.toLocaleString("en-IN")}
              </p>

              <p className="text-[9px] font-bold tracking-wider text-gray-400 sm:text-[10px]">
                TOTAL TITLES
              </p>

            </div>

          </div>
        </section>

        {/* FILTER BUTTONS */}
        <section className="pt-6">

          <div className="flex gap-2 overflow-x-auto pb-2">

            {filters.map((option) => {
              const Icon = option.icon;
              const active = filter === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => changeFilter(option.value)}
                  aria-pressed={active}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-[11px] font-black tracking-wide transition-all duration-300 sm:px-5 sm:text-xs ${
                    active
                      ? "border-red-500 bg-red-600 text-white shadow-lg shadow-red-950/40"
                      : "border-white/10 bg-[#151515] text-gray-300 hover:border-red-500/50 hover:bg-red-950/20 hover:text-white"
                  }`}
                >
                  <Icon size={17} />
                  {option.label}
                </button>
              );
            })}

          </div>
        </section>

        {/* COLLECTION LABEL */}
        <div className="flex items-center justify-between border-b border-white/10 py-3">

          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-yellow-400" />

            <span className="text-[10px] font-bold tracking-wider text-gray-400">
              CHITROBARI COLLECTION
            </span>
          </div>

          <span className="text-[10px] font-semibold text-gray-500">
            {filter === "all"
              ? "ALL TITLES"
              : filter === "movie"
                ? "MOVIES"
                : "WEB SERIES"}
          </span>

        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="mt-6 flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-[#111111]">

            <RefreshCw
              size={30}
              className="animate-spin text-red-500"
            />

            <p className="text-sm font-semibold text-gray-400">
              Loading ChitroBari Collection...
            </p>

          </div>
        )}

        {/* ERROR STATE */}
        {!loading && error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-950/20 p-6 text-center">

            <h2 className="text-lg font-black text-red-300">
              Unable to Load Media
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-xs font-black text-white transition hover:bg-red-500 active:scale-95"
            >
              <RefreshCw size={15} />
              TRY AGAIN
            </button>

          </div>
        )}

        {/* MEDIA GRID */}
        {!loading && !error && (
          <section className="pb-8 pt-5">
            <MediaGrid
              items={items}
              emptyMessage="No movies or web series are currently available."
            />
          </section>
        )}

        {/* PAGINATION */}
        {!loading && !error && totalPages > 1 && (
          <section className="mx-auto flex max-w-sm items-center justify-between gap-3 pb-12 pt-5">

            <button
              type="button"
              disabled={!hasPreviousPage}
              onClick={() => changePage(page - 1)}
              className="group inline-flex items-center gap-2 rounded-lg border border-red-900/40 bg-[#171010] px-4 py-3 text-xs font-black text-gray-200 transition duration-300 hover:-translate-x-1 hover:border-red-500 hover:bg-red-950/30 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft
                size={17}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              BACK
            </button>

            <span className="min-w-16 text-center text-xs font-black text-yellow-400">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={!hasNextPage}
              onClick={() => changePage(page + 1)}
              className="group inline-flex items-center gap-2 rounded-lg border border-red-900/40 bg-[#171010] px-4 py-3 text-xs font-black text-gray-200 transition duration-300 hover:translate-x-1 hover:border-red-500 hover:bg-red-950/30 disabled:cursor-not-allowed disabled:opacity-30"
            >
              NEXT

              <ChevronRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

          </section>
        )}

      </div>
    </main>
  );
}
