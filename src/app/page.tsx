
"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clapperboard,
  Film,
  Flame,
  Play,
  Search,
  Sparkles,
  Tv,
} from "lucide-react";

import HeroBanner from "@/components/home/HeroBanner";
import GenreSection from "@/components/home/GenreSection";
import LanguageSection from "@/components/home/LanguageSection";
import HomeMediaSection from "@/components/home/HomeMediaSection";
import { useMedia } from "@/hooks/useMedia";

export default function HomePage() {
  const {
    media: movies,
    loading: moviesLoading,
  } = useMedia({
    type: "movie",
    limit: 12,
  });

  const {
    media: series,
    loading: seriesLoading,
  } = useMedia({
    type: "series",
    limit: 12,
  });

  return (
    <div className="min-h-screen overflow-hidden bg-[#080810] text-white">

      {/* Background Effects */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-violet-700/10 blur-[130px]" />
        <div className="absolute -right-40 top-[45%] h-96 w-96 rounded-full bg-fuchsia-700/10 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-blue-700/10 blur-[130px]" />
      </div>

      <div className="relative z-10">

        {/* Hero */}
        <HeroBanner />

        {/* Quick Navigation */}
        <section className="container py-8 sm:py-10">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-400">
                Explore ChitroBari
              </p>

              <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                Your Entertainment Hub
              </h2>
            </div>

            <Sparkles
              size={27}
              className="shrink-0 text-violet-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

            <Link
              href="/movies"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-violet-600/20 to-[#171321] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:shadow-[0_12px_35px_rgba(139,92,246,.15)] sm:p-6"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 transition duration-300 group-hover:scale-110 group-hover:bg-violet-600 group-hover:text-white">
                <Film size={25} />
              </div>

              <h3 className="text-lg font-extrabold">
                Movies
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Explore movies
              </p>

              <ArrowRight
                size={19}
                className="absolute right-5 top-6 text-gray-500 transition group-hover:translate-x-1 group-hover:text-violet-300"
              />
            </Link>

            <Link
              href="/series"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-blue-600/20 to-[#111521] p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-400/50 hover:shadow-[0_12px_35px_rgba(59,130,246,.15)] sm:p-6"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 transition duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                <Tv size={25} />
              </div>

              <h3 className="text-lg font-extrabold">
                Web Series
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Discover series
              </p>

              <ArrowRight
                size={19}
                className="absolute right-5 top-6 text-gray-500 transition group-hover:translate-x-1 group-hover:text-blue-300"
              />
            </Link>

            <Link
              href="/search"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-fuchsia-600/20 to-[#19111d] p-5 transition duration-300 hover:-translate-y-1 hover:border-fuchsia-400/50 hover:shadow-[0_12px_35px_rgba(217,70,239,.15)] sm:p-6"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300 transition duration-300 group-hover:scale-110 group-hover:bg-fuchsia-600 group-hover:text-white">
                <Search size={25} />
              </div>

              <h3 className="text-lg font-extrabold">
                Search Files
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Find indexed content
              </p>

              <ArrowRight
                size={19}
                className="absolute right-5 top-6 text-gray-500 transition group-hover:translate-x-1 group-hover:text-fuchsia-300"
              />
            </Link>

            <Link
              href="/watchlist"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-amber-600/20 to-[#1a1711] p-5 transition duration-300 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-[0_12px_35px_rgba(245,158,11,.12)] sm:p-6"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 transition duration-300 group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white">
                <Flame size={25} />
              </div>

              <h3 className="text-lg font-extrabold">
                Watchlist
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Your saved collection
              </p>

              <ArrowRight
                size={19}
                className="absolute right-5 top-6 text-gray-500 transition group-hover:translate-x-1 group-hover:text-amber-300"
              />
            </Link>

          </div>
        </section>

        {/* Movies */}
        <HomeMediaSection
          title="Trending Movies"
          subtitle="Explore movies available in ChitroBari"
          items={movies}
          viewAllHref="/movies"
          emptyMessage={
            moviesLoading
              ? "Loading movies..."
              : "No movies have been added to the website catalogue yet."
          }
        />

        {/* Series */}
        <HomeMediaSection
          title="Popular Series"
          subtitle="Discover your next favourite series"
          items={series}
          viewAllHref="/series"
          emptyMessage={
            seriesLoading
              ? "Loading series..."
              : "No series have been added to the website catalogue yet."
          }
        />

        {/* Browse All */}
        <section className="container py-10">
          <div className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-950/80 via-[#171126] to-[#10101b] p-7 sm:p-10">

            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-[90px]" />

            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">

              <div className="max-w-xl">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
                  <Clapperboard size={16} />
                  Discover More
                </div>

                <h2 className="text-2xl font-black sm:text-3xl">
                  Looking for something?
                </h2>

                <p className="mt-3 text-sm leading-7 text-gray-400">
                  Search the indexed Telegram movie and series
                  collection to find matching files.
                </p>
              </div>

              <Link
                href="/search"
                className="group inline-flex shrink-0 items-center gap-3 rounded-xl bg-violet-600 px-6 py-4 font-bold text-white shadow-lg shadow-violet-950/30 transition duration-300 hover:-translate-y-1 hover:bg-violet-500 hover:shadow-violet-900/40"
              >
                <Play size={18} fill="currentColor" />
                Search Now
                <ArrowRight
                  size={18}
                  className="transition group-hover:translate-x-1"
                />
              </Link>

            </div>
          </div>
        </section>

        {/* Genre */}
        <GenreSection />

        {/* Language */}
        <LanguageSection />

        {/* Bottom Space */}
        <div className="h-8" />

      </div>

      <style jsx global>{`
        @media (prefers-reduced-motion: no-preference) {
          .container a {
            -webkit-tap-highlight-color: transparent;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}
