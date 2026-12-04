
import Link from "next/link";
import {
  Play,
  Film,
  Sparkles,
  Clapperboard,
  ArrowRight,
  Star,
  Tv,
  Search,
} from "lucide-react";

import SearchBar from "@/components/common/SearchBar";

export default function HeroBanner() {
  return (
    <section className="cb-hero relative isolate overflow-hidden border-b border-white/10 bg-[#090911]">
      {/* Background effects */}
      <div className="cb-hero-glow cb-hero-glow-one pointer-events-none absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-violet-600/20 blur-[110px]" />
      <div className="cb-hero-glow cb-hero-glow-two pointer-events-none absolute -bottom-40 -left-32 h-[380px] w-[380px] rounded-full bg-fuchsia-600/15 blur-[110px]" />

      <div className="cb-hero-grid pointer-events-none absolute inset-0 opacity-[0.16]" />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090911] via-[#090911]/90 to-transparent" />

      {/* Animated light */}
      <div className="cb-hero-light pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 bg-gradient-to-r from-transparent via-violet-400/[0.07] to-transparent" />

      <div className="container relative z-10 grid min-h-[540px] items-center gap-12 py-14 sm:py-16 lg:min-h-[590px] lg:grid-cols-[1.1fr_0.9fr] lg:gap-8 lg:py-20">

        {/* Left content */}
        <div className="cb-hero-content min-w-0">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-violet-300 shadow-lg shadow-violet-950/20 sm:text-xs">
            <Sparkles size={15} className="animate-pulse" />
            Welcome to ChitroBari
            <span className="ml-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
          </div>

          <h1 className="max-w-2xl text-[2.65rem] font-black leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[4.5rem]">
            Every Story
            <span className="cb-hero-gradient block">
              Begins With
            </span>
            <span className="block">A Screen.</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">
            Discover movies and series, explore unforgettable
            stories, and find your next entertainment experience
            with ChitroBari.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/movies"
              className="cb-hero-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-950/40 transition-all duration-300 hover:-translate-y-1 hover:bg-violet-500 hover:shadow-violet-700/30 active:scale-95"
            >
              <Play size={17} fill="currentColor" />
              Explore Movies
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/series"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-bold text-gray-200 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:bg-white/10 active:scale-95"
            >
              <Tv size={17} />
              Explore Series
            </Link>
          </div>

          {/* Small highlights */}
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] font-medium text-gray-400 sm:text-xs">
            <span className="flex items-center gap-2">
              <Film size={15} className="text-violet-400" />
              Movies
            </span>

            <span className="flex items-center gap-2">
              <Tv size={15} className="text-violet-400" />
              Web Series
            </span>

            <span className="flex items-center gap-2">
              <Star size={15} className="text-yellow-400" />
              Discover Stories
            </span>
          </div>
        </div>

        {/* Right visual panel */}
        <div className="cb-hero-visual relative mx-auto w-full max-w-[460px]">
          <div className="cb-visual-orbit absolute inset-[8%] rounded-full border border-violet-400/10" />
          <div className="cb-visual-orbit cb-visual-orbit-two absolute inset-[17%] rounded-full border border-fuchsia-400/10" />

          <div className="relative mx-auto aspect-[4/4.5] w-full max-w-[390px]">

            {/* Main cinematic panel */}
            <div className="cb-visual-main absolute inset-x-[9%] inset-y-[5%] overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-br from-[#35245b] via-[#17152c] to-[#090911] shadow-2xl shadow-violet-950/50">

              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(168,85,247,0.35),transparent_55%)]" />

              <div className="cb-visual-spotlight absolute -right-16 top-0 h-72 w-52 rotate-12 bg-violet-400/15 blur-3xl" />

              <div className="absolute inset-0 bg-gradient-to-t from-[#080810] via-transparent to-transparent" />

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="cb-clapper-icon relative flex h-28 w-28 items-center justify-center rounded-[30px] border border-violet-300/25 bg-white/[0.06] text-violet-200 shadow-[0_0_65px_rgba(139,92,246,0.24)] backdrop-blur-xl sm:h-32 sm:w-32">
                  <Clapperboard size={58} strokeWidth={1.2} />

                  <div className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-violet-600 text-white shadow-lg">
                    <Play size={15} fill="currentColor" />
                  </div>
                </div>

                <div className="mt-7 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-[0.4em] text-violet-300">
                    Your Entertainment Hub
                  </div>

                  <div className="mt-3 text-2xl font-black tracking-[0.12em] text-white sm:text-3xl">
                    CHITROBARI
                  </div>

                  <div className="mt-2 text-[10px] tracking-[0.25em] text-gray-400">
                    DISCOVER • EXPLORE • ENJOY
                  </div>
                </div>
              </div>

              {/* Decorative bottom line */}
              <div className="absolute bottom-0 left-0 h-[3px] w-full bg-gradient-to-r from-transparent via-violet-400 to-transparent opacity-80" />
            </div>

            {/* Floating info cards */}
            <div className="cb-float-card absolute -left-1 top-[19%] flex items-center gap-3 rounded-2xl border border-white/10 bg-[#171522]/90 p-3 shadow-xl shadow-black/30 backdrop-blur-xl sm:-left-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                <Film size={20} />
              </div>

              <div>
                <div className="text-xs font-bold text-white">
                  Movies
                </div>
                <div className="text-[10px] text-gray-400">
                  Explore titles
                </div>
              </div>
            </div>

            <div className="cb-float-card cb-float-card-delay absolute -right-1 bottom-[19%] flex items-center gap-3 rounded-2xl border border-white/10 bg-[#171522]/90 p-3 shadow-xl shadow-black/30 backdrop-blur-xl sm:-right-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300">
                <Tv size={20} />
              </div>

              <div>
                <div className="text-xs font-bold text-white">
                  Series
                </div>
                <div className="text-[10px] text-gray-400">
                  Explore episodes
                </div>
              </div>
            </div>

            <div className="cb-hero-spark absolute left-[15%] top-[8%] h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_18px_#c4b5fd]" />
            <div className="cb-hero-spark cb-hero-spark-two absolute bottom-[10%] right-[17%] h-2 w-2 rounded-full bg-fuchsia-300 shadow-[0_0_18px_#f0abfc]" />
          </div>
        </div>

        {/* Search section */}
        <div className="cb-hero-search relative z-10 lg:col-span-2">
          <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/[0.035] p-4 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-200">
              <Search size={16} className="text-violet-400" />
              Find Your Entertainment
            </div>

            <SearchBar />

            <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold text-gray-400 sm:text-xs">
              {["Movies", "Web Series", "Bengali", "Hindi"].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 transition-colors hover:border-violet-400/40 hover:text-violet-300"
                  >
                    {item}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .cb-hero {
          isolation: isolate;
        }

        .cb-hero-grid {
          background-image:
            linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: linear-gradient(to bottom, black, transparent 95%);
        }

        .cb-hero-gradient {
          background: linear-gradient(
            100deg,
            #c4b5fd 0%,
            #a78bfa 35%,
            #e879f9 70%,
            #c4b5fd 100%
          );
          background-size: 200% auto;
          color: transparent;
          background-clip: text;
          -webkit-background-clip: text;
          animation: cbHeroText 7s ease-in-out infinite;
        }

        .cb-hero-glow-one {
          animation: cbHeroGlow 9s ease-in-out infinite alternate;
        }

        .cb-hero-glow-two {
          animation: cbHeroGlow 11s ease-in-out infinite alternate-reverse;
        }

        .cb-hero-light {
          animation: cbHeroLight 12s ease-in-out infinite;
        }

        .cb-hero-content {
          animation: cbHeroEnter 0.8s ease-out both;
        }

        .cb-hero-visual {
          animation: cbHeroVisualEnter 1s ease-out both;
        }

        .cb-visual-main {
          animation: cbVisualFloat 7s ease-in-out infinite;
          transform: translateZ(0);
        }

        .cb-visual-orbit {
          animation: cbOrbit 24s linear infinite;
        }

        .cb-visual-orbit-two {
          animation-direction: reverse;
          animation-duration: 32s;
        }

        .cb-float-card {
          animation: cbFloatCard 5s ease-in-out infinite;
        }

        .cb-float-card-delay {
          animation-delay: -2.5s;
        }

        .cb-hero-spark {
          animation: cbSpark 3s ease-in-out infinite;
        }

        .cb-hero-spark-two {
          animation-delay: 1.5s;
        }

        .cb-hero-search {
          animation: cbHeroEnter 1s ease-out 0.2s both;
        }

        @keyframes cbHeroText {
          0%, 100% { background-position: 0% center; }
          50% { background-position: 100% center; }
        }

        @keyframes cbHeroGlow {
          from { opacity: 0.55; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1.08); }
        }

        @keyframes cbHeroLight {
          0% { transform: translateX(-120%); }
          45%, 100% { transform: translateX(280%); }
        }

        @keyframes cbHeroEnter {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes cbHeroVisualEnter {
          from { opacity: 0; transform: translateX(28px) scale(0.97); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }

        @keyframes cbVisualFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes cbOrbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes cbFloatCard {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        @keyframes cbSpark {
          0%, 100% { opacity: 0.4; transform: scale(0.7); }
          50% { opacity: 1; transform: scale(1.3); }
        }

        @media (max-width: 1023px) {
          .cb-hero-visual {
            max-width: 390px;
          }

          .cb-hero-search {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 480px) {
          .cb-hero-grid {
            background-size: 34px 34px;
          }

          .cb-visual-orbit {
            opacity: 0.55;
          }

          .cb-float-card {
            padding: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-hero *,
          .cb-hero *::before,
          .cb-hero *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  );
}
