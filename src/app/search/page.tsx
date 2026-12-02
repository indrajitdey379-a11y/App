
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
    <main className="relative min-h-screen overflow-hidden bg-[#090910] pb-24 pt-28 text-white">

      {/* Animated Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute -left-40 top-20 h-96 w-96 animate-[float_9s_ease-in-out_infinite] rounded-full bg-violet-700/15 blur-[120px]" />

        <div className="absolute -right-40 top-96 h-96 w-96 animate-[float_12s_ease-in-out_infinite] rounded-full bg-fuchsia-700/15 blur-[120px]" />

        <div className="absolute left-1/2 top-[45%] h-80 w-80 -translate-x-1/2 animate-pulse rounded-full bg-indigo-600/10 blur-[130px]" />

        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(139,92,246,0.06),transparent_45%)]" />

      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Animated Heading */}
        <section className="mx-auto max-w-3xl animate-[fadeUp_0.9s_ease-out_both] text-center">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-300 shadow-lg shadow-violet-900/20 transition-all duration-500 hover:scale-105 hover:border-violet-400/50">

            <Sparkles size={14} className="animate-pulse" />

            ChitroBari Search

          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl">

            Find Your Next

            <span className="mt-2 block animate-[gradientMove_5s_ease_infinite] bg-gradient-to-r from-violet-400 via-fuchsia-400 to-purple-300 bg-[length:200%_auto] bg-clip-text text-transparent">
              Favourite Watch
            </span>

          </h1>

          <p className="mx-auto mt-5 max-w-xl animate-[fadeUp_1.2s_ease-out_both] text-sm leading-7 text-gray-400 sm:text-base">
            Search movies and series from the ChitroBari
            Telegram media library.
          </p>

        </section>

        {/* Animated Search Bar */}
        <section className="mx-auto mt-10 max-w-3xl animate-[fadeUp_1.1s_ease-out_both]">

          <div className="relative rounded-2xl transition-all duration-500 hover:shadow-[0_0_35px_rgba(139,92,246,0.18)]">

            <div className="pointer-events-none absolute -inset-[2px] animate-pulse rounded-2xl bg-gradient-to-r from-violet-600/30 via-fuchsia-500/30 to-indigo-600/30 opacity-60 blur-md" />

            <div className="relative">
              <SearchBar
                defaultValue={query}
                placeholder="Search movies, series, actors..."
              />
            </div>

          </div>

        </section>

        {/* Results Section */}
        <section className="mt-14 animate-[fadeUp_1.3s_ease-out_both]">

          {query.trim().length > 0 ? (

            <SearchResults
              key={query}
              query={query}
            />

          ) : (

            <div className="group mx-auto mt-12 max-w-xl rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-violet-500/30 hover:bg-violet-500/[0.04] hover:shadow-2xl hover:shadow-violet-950/20">

              <div className="mx-auto flex h-16 w-16 animate-[float_4s_ease-in-out_infinite] items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-300 shadow-lg shadow-violet-900/20 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">

                <Search size={30} />

              </div>

              <h2 className="mt-6 text-xl font-bold text-white transition-colors duration-300 group-hover:text-violet-300">
                Start Your Search
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Enter a movie or series name above to
                explore available files in our library.
              </p>

              <div className="mt-6 flex justify-center">
                <Film size={18} className="animate-bounce text-violet-400" />
              </div>

            </div>

          )}

        </section>

      </div>

      {/* Page Animation Styles */}
      <style jsx global>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(20px, -25px, 0);
          }
        }

        @keyframes gradientMove {
          0%, 100% {
            background-position: 0% center;
          }
          50% {
            background-position: 100% center;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#090910] text-white">
          <div className="text-center animate-[fadeUp_0.6s_ease-out_both]">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />

            <p className="mt-5 text-sm text-gray-400">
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
