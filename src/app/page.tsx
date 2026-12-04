
"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clapperboard,
  Film,
  Flame,
  Search,
  Sparkles,
  Tv,
  Zap,
  Star,
  Layers,
  ChevronRight,
} from "lucide-react";

import HeroBanner from "@/components/home/HeroBanner";
import GenreSection from "@/components/home/GenreSection";
import LanguageSection from "@/components/home/LanguageSection";
import HomeMediaSection from "@/components/home/HomeMediaSection";
import { useMedia } from "@/hooks/useMedia";

const quickLinks = [
  {
    title: "Movies",
    description: "Explore the movie collection",
    href: "/movies",
    icon: Film,
    color: "violet",
    label: "MOVIE UNIVERSE",
  },
  {
    title: "Web Series",
    description: "Discover seasons and episodes",
    href: "/series",
    icon: Tv,
    color: "blue",
    label: "SERIES WORLD",
  },
  {
    title: "Search",
    description: "Find something to watch",
    href: "/search",
    icon: Search,
    color: "pink",
    label: "SMART SEARCH",
  },
  {
    title: "Watchlist",
    description: "Your personal collection",
    href: "/watchlist",
    icon: Flame,
    color: "amber",
    label: "YOUR COLLECTION",
  },
];

export default function HomePage() {
  const {
    media: movies,
    loading: moviesLoading,
    total: movieTotal,
    error: movieError,
  } = useMedia({
    type: "movie",
    limit: 20,
  });

  const {
    media: series,
    loading: seriesLoading,
    total: seriesTotal,
    error: seriesError,
  } = useMedia({
    type: "series",
    limit: 20,
  });

  return (
    <main className="cb-home relative min-h-screen overflow-hidden bg-[#07070d] text-white">
      {/* CINEMATIC BACKGROUND */}
      <div
        className="cb-background pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="cb-ambient cb-ambient-one" />
        <div className="cb-ambient cb-ambient-two" />
        <div className="cb-ambient cb-ambient-three" />

        <div className="cb-grid-pattern" />

        <div className="cb-orb cb-orb-one" />
        <div className="cb-orb cb-orb-two" />
        <div className="cb-orb cb-orb-three" />

        <div className="cb-light-line cb-light-line-one" />
        <div className="cb-light-line cb-light-line-two" />
      </div>

      <div className="relative z-10">
        {/* TOP CINEMATIC NOTICE */}
        <section className="cb-notice-wrap border-b border-violet-400/15">
          <div className="container flex min-h-10 items-center gap-3 overflow-hidden">
            <span className="cb-live-indicator flex shrink-0 items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[10px] font-black tracking-[0.18em] text-violet-300">
              <span className="cb-live-dot" />
              CHITROBARI
            </span>

            <div className="cb-notice-track min-w-0 flex-1 overflow-hidden">
              <div className="cb-notice-text">
                <span>✦ WELCOME TO CHITROBARI</span>
                <span>✦ DISCOVER MOVIES AND SERIES</span>
                <span>✦ EXPLORE YOUR NEXT STORY</span>
                <span>✦ WELCOME TO CHITROBARI</span>
                <span>✦ DISCOVER MOVIES AND SERIES</span>
              </div>
            </div>

            <Sparkles
              size={16}
              className="shrink-0 text-violet-300"
            />
          </div>
        </section>

        {/* HERO SECTION */}
        <div className="cb-hero-shell relative">
          <div className="cb-hero-top-glow" />
          <HeroBanner />
          <div className="cb-hero-bottom-line" />
        </div>

        {/* QUICK DISCOVERY */}
        <section className="container relative py-9 sm:py-12">
          <div className="cb-section-heading mb-6 flex items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-violet-300 sm:text-xs">
                <Zap size={14} />
                YOUR ENTERTAINMENT DESTINATION
              </div>

              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Explore{" "}
                <span className="cb-gradient-text">
                  ChitroBari
                </span>
              </h2>

              <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
                Everything you want to discover, in one place.
              </p>
            </div>

            <div className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 sm:flex">
              <Clapperboard
                size={23}
                className="text-violet-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {quickLinks.map((item, index) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`cb-quick-card cb-quick-${item.color} group relative min-w-0 overflow-hidden rounded-2xl border p-4 sm:p-5`}
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  <div className="cb-quick-glow" />

                  <div className="relative z-10">
                    <div className="mb-5 flex items-start justify-between gap-2">
                      <div className="cb-quick-icon flex h-11 w-11 items-center justify-center rounded-xl">
                        <Icon size={22} />
                      </div>

                      <span className="text-[8px] font-black tracking-[0.14em] opacity-50 sm:text-[9px]">
                        0{index + 1}
                      </span>
                    </div>

                    <p className="mb-1 text-[8px] font-black tracking-[0.16em] opacity-50 sm:text-[9px]">
                      {item.label}
                    </p>

                    <h3 className="text-base font-black sm:text-lg">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-[10px] leading-5 text-gray-400 sm:text-xs">
                      {item.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-wide opacity-70">
                        EXPLORE
                      </span>

                      <span className="cb-quick-arrow flex h-7 w-7 items-center justify-center rounded-full">
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* COLLECTION OVERVIEW */}
        <section className="container pb-8">
          <div className="cb-stats-panel relative overflow-hidden rounded-2xl border border-white/[0.08] p-4 sm:p-6">
            <div className="cb-stats-glow" />

            <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="cb-stat-item">
                <div className="mb-2 flex items-center gap-2 text-violet-300">
                  <Film size={16} />
                  <span className="text-[9px] font-black tracking-[0.15em]">
                    MOVIES
                  </span>
                </div>

                <p className="text-2xl font-black tabular-nums sm:text-3xl">
                  {moviesLoading
                    ? "—"
                    : movieTotal.toLocaleString("en-IN")}
                </p>

                <p className="mt-1 text-[10px] text-gray-500">
                  In the catalogue
                </p>
              </div>

              <div className="cb-stat-item">
                <div className="mb-2 flex items-center gap-2 text-blue-300">
                  <Tv size={16} />
                  <span className="text-[9px] font-black tracking-[0.15em]">
                    SERIES
                  </span>
                </div>

                <p className="text-2xl font-black tabular-nums sm:text-3xl">
                  {seriesLoading
                    ? "—"
                    : seriesTotal.toLocaleString("en-IN")}
                </p>

                <p className="mt-1 text-[10px] text-gray-500">
                  In the catalogue
                </p>
              </div>

              <div className="cb-stat-item">
                <div className="mb-2 flex items-center gap-2 text-pink-300">
                  <Star size={16} />
                  <span className="text-[9px] font-black tracking-[0.15em]">
                    DISCOVER
                  </span>
                </div>

                <p className="text-2xl font-black sm:text-3xl">
                  MORE
                </p>

                <p className="mt-1 text-[10px] text-gray-500">
                  Find new favourites
                </p>
              </div>

              <div className="cb-stat-item">
                <div className="mb-2 flex items-center gap-2 text-amber-300">
                  <Layers size={16} />
                  <span className="text-[9px] font-black tracking-[0.15em]">
                    COLLECTION
                  </span>
                </div>

                <p className="text-2xl font-black sm:text-3xl">
                  CB
                </p>

                <p className="mt-1 text-[10px] text-gray-500">
                  ChitroBari library
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* TRENDING MOVIES */}
        <section className="cb-content-section">
          <HomeMediaSection
            title="Trending Movies"
            subtitle="Explore movies available in the ChitroBari catalogue."
            items={movies}
            loading={moviesLoading}
            viewAllHref="/movies"
            emptyMessage={
              moviesLoading
                ? "Loading movies..."
                : movieError
                  ? "Movies could not be loaded. Please try again later."
                  : "No movies have been added to the catalogue yet."
            }
          />
        </section>

        {/* SERIES COLLECTION */}
        <section className="cb-content-section">
          <HomeMediaSection
            title="Popular Series"
            subtitle="Discover series, seasons and episodes."
            items={series}
            loading={seriesLoading}
            viewAllHref="/series"
            emptyMessage={
              seriesLoading
                ? "Loading series..."
                : seriesError
                  ? "Series could not be loaded. Please try again later."
                  : "No series have been added to the catalogue yet."
            }
          />
        </section>

        {/* DISCOVER BANNER */}
        <section className="container py-10 sm:py-14">
          <div className="cb-discover-banner relative overflow-hidden rounded-3xl border border-violet-400/20 p-6 sm:p-10">
            <div className="cb-banner-orb cb-banner-orb-one" />
            <div className="cb-banner-orb cb-banner-orb-two" />

            <div className="relative z-10 flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-2 text-[9px] font-black tracking-[0.2em] text-violet-200">
                  <Sparkles size={13} />
                  DISCOVER MORE
                </div>

                <h2 className="text-2xl font-black leading-tight sm:text-4xl">
                  Your next favourite
                  <span className="cb-gradient-text block">
                    story is waiting.
                  </span>
                </h2>

                <p className="mt-4 max-w-lg text-xs leading-7 text-gray-400 sm:text-sm">
                  Search the catalogue and explore available movie
                  and series information in ChitroBari.
                </p>
              </div>

              <Link
                href="/search"
                className="cb-discover-button group inline-flex shrink-0 items-center gap-3 rounded-xl px-6 py-4 text-sm font-black"
              >
                <Search size={18} />
                SEARCH NOW
                <ChevronRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </section>

        {/* GENRES */}
        <section className="cb-content-section">
          <GenreSection />
        </section>

        {/* LANGUAGES */}
        <section className="cb-content-section">
          <LanguageSection />
        </section>

        {/* FOOTER BRAND STRIP */}
        <section className="container pb-10 pt-5">
          <div className="cb-brand-strip flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-sm font-black tracking-[0.2em]">
                CHITRO<span className="text-violet-400">BARI</span>
              </p>

              <p className="mt-1 text-[10px] text-gray-600">
                YOUR ENTERTAINMENT DESTINATION
              </p>
            </div>

            <p className="text-[10px] text-gray-600">
              Explore. Discover. Enjoy.
            </p>
          </div>
        </section>
      </div>

      {/* HOMEPAGE ANIMATION STYLES */}
      <style jsx global>{`
        .cb-home {
          isolation: isolate;
        }

        .cb-background {
          contain: strict;
        }

        .cb-ambient {
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 999px;
          filter: blur(100px);
          opacity: 0.16;
          will-change: transform;
          animation: cbAmbientMove 18s ease-in-out infinite alternate;
        }

        .cb-ambient-one {
          top: 8%;
          left: -180px;
          background: #7c3aed;
        }

        .cb-ambient-two {
          top: 42%;
          right: -190px;
          background: #c026d3;
          animation-delay: -6s;
        }

        .cb-ambient-three {
          bottom: 2%;
          left: 35%;
          background: #2563eb;
          animation-delay: -11s;
        }

        .cb-grid-pattern {
          position: absolute;
          inset: 0;
          opacity: 0.12;
          background-image:
            linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
          background-size: 54px 54px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }

        .cb-orb {
          position: absolute;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #c4b5fd;
          box-shadow: 0 0 18px 5px rgba(167,139,250,.35);
          animation: cbOrbFloat 9s ease-in-out infinite;
        }

        .cb-orb-one {
          top: 19%;
          left: 13%;
        }

        .cb-orb-two {
          top: 51%;
          right: 14%;
          animation-delay: -3s;
        }

        .cb-orb-three {
          bottom: 14%;
          left: 57%;
          animation-delay: -6s;
        }

        .cb-light-line {
          position: absolute;
          width: 1px;
          height: 220px;
          opacity: .2;
          background: linear-gradient(transparent, #a78bfa, transparent);
          transform: rotate(35deg);
          animation: cbLineMove 12s ease-in-out infinite;
        }

        .cb-light-line-one {
          top: 18%;
          left: 23%;
        }

        .cb-light-line-two {
          top: 54%;
          right: 22%;
          animation-delay: -5s;
        }

        .cb-notice-wrap {
          position: relative;
          background: rgba(17, 13, 29, .72);
          backdrop-filter: blur(12px);
        }

        .cb-live-indicator {
          box-shadow: 0 0 20px rgba(139,92,246,.08);
        }

        .cb-live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #a78bfa;
          box-shadow: 0 0 10px #a78bfa;
          animation: cbLivePulse 1.8s ease-in-out infinite;
        }

        .cb-notice-text {
          display: flex;
          width: max-content;
          align-items: center;
          gap: 34px;
          white-space: nowrap;
          color: #a5a0b5;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .15em;
          animation: cbNoticeMove 27s linear infinite;
        }

        .cb-notice-track:hover .cb-notice-text {
          animation-play-state: paused;
        }

        .cb-hero-shell {
          isolation: isolate;
        }

        .cb-hero-top-glow {
          position: absolute;
          z-index: -1;
          top: -150px;
          left: 30%;
          width: 40%;
          height: 250px;
          border-radius: 50%;
          background: rgba(124,58,237,.15);
          filter: blur(90px);
          pointer-events: none;
        }

        .cb-hero-bottom-line {
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(167,139,250,.45),
            rgba(217,70,239,.25),
            transparent
          );
        }

        .cb-gradient-text {
          background: linear-gradient(
            100deg,
            #c4b5fd,
            #e879f9,
            #818cf8,
            #c4b5fd
          );
          background-size: 250% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: cbGradientFlow 7s linear infinite;
        }

        .cb-quick-card {
          min-height: 190px;
          background: rgba(18,18,30,.76);
          border-color: rgba(255,255,255,.08);
          backdrop-filter: blur(12px);
          transform: translateY(0);
          animation: cbCardEntrance .7s cubic-bezier(.2,.75,.25,1) both;
          transition:
            transform .35s cubic-bezier(.2,.75,.25,1),
            border-color .35s ease,
            box-shadow .35s ease,
            background .35s ease;
        }

        .cb-quick-card:hover {
          transform: translateY(-7px);
          background: rgba(26,22,42,.94);
        }

        .cb-quick-glow {
          position: absolute;
          width: 150px;
          height: 150px;
          right: -65px;
          top: -75px;
          border-radius: 50%;
          opacity: .18;
          filter: blur(35px);
          transition: opacity .35s ease, transform .5s ease;
        }

        .cb-quick-card:hover .cb-quick-glow {
          opacity: .5;
          transform: scale(1.35);
        }

        .cb-quick-icon {
          transition: transform .35s cubic-bezier(.2,.75,.25,1);
        }

        .cb-quick-card:hover .cb-quick-icon {
          transform: translateY(-3px) scale(1.08);
        }

        .cb-quick-arrow {
          transition: transform .3s ease, background .3s ease;
        }

        .cb-quick-card:hover .cb-quick-arrow {
          transform: translateX(3px);
        }

        .cb-quick-violet {
          border-color: rgba(139,92,246,.2);
        }

        .cb-quick-violet .cb-quick-glow,
        .cb-quick-violet .cb-quick-icon {
          background: rgba(139,92,246,.2);
          color: #c4b5fd;
        }

        .cb-quick-violet:hover {
          border-color: rgba(167,139,250,.55);
          box-shadow: 0 12px 35px rgba(124,58,237,.13);
        }

        .cb-quick-violet .cb-quick-arrow {
          background: rgba(139,92,246,.15);
          color: #c4b5fd;
        }

        .cb-quick-blue .cb-quick-glow,
        .cb-quick-blue .cb-quick-icon {
          background: rgba(59,130,246,.18);
          color: #93c5fd;
        }

        .cb-quick-blue:hover {
          border-color: rgba(96,165,250,.5);
          box-shadow: 0 12px 35px rgba(37,99,235,.12);
        }

        .cb-quick-blue .cb-quick-arrow {
          background: rgba(59,130,246,.15);
          color: #93c5fd;
        }

        .cb-quick-pink .cb-quick-glow,
        .cb-quick-pink .cb-quick-icon {
          background: rgba(217,70,239,.17);
          color: #f0abfc;
        }

        .cb-quick-pink:hover {
          border-color: rgba(232,121,249,.5);
          box-shadow: 0 12px 35px rgba(192,38,211,.12);
        }

        .cb-quick-pink .cb-quick-arrow {
          background: rgba(217,70,239,.14);
          color: #f0abfc;
        }

        .cb-quick-amber .cb-quick-glow,
        .cb-quick-amber .cb-quick-icon {
          background: rgba(245,158,11,.15);
          color: #fcd34d;
        }

        .cb-quick-amber:hover {
          border-color: rgba(251,191,36,.45);
          box-shadow: 0 12px 35px rgba(217,119,6,.1);
        }

        .cb-quick-amber .cb-quick-arrow {
          background: rgba(245,158,11,.13);
          color: #fcd34d;
        }

        .cb-stats-panel {
          background: linear-gradient(
            110deg,
            rgba(28,20,48,.8),
            rgba(15,19,34,.85),
            rgba(27,17,39,.8)
          );
          backdrop-filter: blur(14px);
        }

        .cb-stats-glow {
          position: absolute;
          top: -100px;
          left: 35%;
          width: 260px;
          height: 180px;
          border-radius: 50%;
          background: rgba(139,92,246,.12);
          filter: blur(65px);
          pointer-events: none;
        }

        .cb-stat-item {
          min-width: 0;
          padding: 4px 8px;
        }

        .cb-stat-item + .cb-stat-item {
          border-left: 1px solid rgba(255,255,255,.07);
        }

        .cb-content-section {
          position: relative;
        }

        .cb-content-section::before {
          position: absolute;
          top: 0;
          left: 5%;
          right: 5%;
          height: 1px;
          content: "";
          background: linear-gradient(
            90deg,
            transparent,
            rgba(167,139,250,.12),
            transparent
          );
        }

        .cb-discover-banner {
          background: linear-gradient(
            115deg,
            rgba(39,23,68,.96),
            rgba(22,17,39,.97) 48%,
            rgba(16,22,42,.96)
          );
          box-shadow: inset 0 1px rgba(255,255,255,.04);
        }

        .cb-banner-orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(65px);
        }

        .cb-banner-orb-one {
          top: -100px;
          right: 5%;
          width: 240px;
          height: 240px;
          background: rgba(139,92,246,.23);
          animation: cbAmbientMove 12s ease-in-out infinite alternate;
        }

        .cb-banner-orb-two {
          bottom: -120px;
          left: 35%;
          width: 220px;
          height: 220px;
          background: rgba(59,130,246,.14);
          animation: cbAmbientMove 15s ease-in-out infinite alternate-reverse;
        }

        .cb-discover-button {
          color: white;
          background: linear-gradient(110deg,#7c3aed,#9333ea,#6d28d9);
          background-size: 200% 100%;
          box-shadow: 0 8px 28px rgba(109,40,217,.28);
          transition:
            transform .3s ease,
            box-shadow .3s ease,
            background-position .5s ease;
        }

        .cb-discover-button:hover {
          transform: translateY(-3px);
          background-position: 100% 0;
          box-shadow: 0 12px 35px rgba(139,92,246,.4);
        }

        .cb-brand-strip {
          color: #aaa3bb;
        }

        @keyframes cbAmbientMove {
          from {
            transform: translate3d(-12px,0,0) scale(.95);
          }
          to {
            transform: translate3d(24px,-20px,0) scale(1.12);
          }
        }

        @keyframes cbOrbFloat {
          0%,100% {
            transform: translate3d(0,0,0);
            opacity: .35;
          }
          50% {
            transform: translate3d(12px,-22px,0);
            opacity: .9;
          }
        }

        @keyframes cbLineMove {
          0%,100% {
            opacity: .08;
            transform: translateY(-15px) rotate(35deg);
          }
          50% {
            opacity: .3;
            transform: translateY(25px) rotate(35deg);
          }
        }

        @keyframes cbLivePulse {
          0%,100% {
            opacity: .5;
            transform: scale(.85);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        @keyframes cbNoticeMove {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-45%);
          }
        }

        @keyframes cbGradientFlow {
          to {
            background-position: 250% center;
          }
        }

        @keyframes cbCardEntrance {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 640px) {
          .cb-ambient {
            width: 230px;
            height: 230px;
            filter: blur(75px);
            opacity: .12;
          }

          .cb-quick-card {
            min-height: 174px;
            padding: 13px;
          }

          .cb-stat-item {
            padding: 5px;
          }

          .cb-stat-item:nth-child(3) {
            border-left: 0;
          }

          .cb-notice-text {
            font-size: 8px;
            gap: 25px;
          }
        }

        @media (hover: none) {
          .cb-quick-card:hover {
            transform: none;
          }

          .cb-discover-button:hover {
            transform: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-home *,
          .cb-home *::before,
          .cb-home *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }

          .cb-notice-text {
            animation: none !important;
            transform: none !important;
          }

          .cb-ambient,
          .cb-orb,
          .cb-light-line,
          .cb-banner-orb {
            animation: none !important;
          }
        }
      `}</style>
    </main>
  );
}
