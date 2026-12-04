
"use client";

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
  Ticket,
  MonitorPlay,
} from "lucide-react";

import SearchBar from "@/components/common/SearchBar";

export default function HeroBanner() {
  return (
    <section className="cb-cinema relative isolate overflow-hidden bg-[#07050d] text-white">

      {/* CINEMATIC BACKGROUND */}
      <div className="cb-cinema-bg pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="cb-cinema-stars" />
        <div className="cb-cinema-light cb-light-left" />
        <div className="cb-cinema-light cb-light-right" />

        <div className="cb-film-strip cb-film-strip-left">
          <div className="cb-film-holes" />
        </div>

        <div className="cb-film-strip cb-film-strip-right">
          <div className="cb-film-holes" />
        </div>

        <div className="cb-reel cb-reel-one">
          <div className="cb-reel-center">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        <div className="cb-reel cb-reel-two">
          <div className="cb-reel-center">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        <div className="cb-cinema-beam" />
        <div className="cb-cinema-vignette" />
      </div>

      {/* CINEMA INTRO */}
      <div className="relative z-10 mx-auto w-[94%] max-w-[1400px]">

        <div className="cb-cinema-top flex items-center justify-center gap-3 py-7 sm:py-9">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-violet-400 sm:w-20" />
          <span className="flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-[9px] font-black tracking-[0.22em] text-violet-200 sm:text-xs">
            <Sparkles size={14} />
            THE CINEMA EXPERIENCE
          </span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-violet-400 sm:w-20" />
        </div>

        {/* MAIN HERO */}
        <div className="grid items-center gap-10 py-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-12">

          {/* TEXT */}
          <div className="cb-cinema-content min-w-0 text-center lg:text-left">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] px-4 py-2 text-[10px] font-bold tracking-[0.17em] text-gray-300 sm:text-xs">
              <span className="cb-live-dot h-2 w-2 rounded-full bg-emerald-400" />
              WELCOME TO CHITROBARI
            </div>

            <h1 className="text-[2.7rem] font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-[5.3rem]">
              ENTER THE
              <span className="cb-cinema-title block">
                WORLD OF
              </span>
              <span className="block text-white">MOVIES.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-gray-400 sm:text-base sm:leading-8 lg:mx-0">
              Every frame tells a story. Discover movies, explore
              series and experience entertainment with ChitroBari.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="/movies"
                className="cb-cinema-button inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-black text-white"
              >
                <Play size={17} fill="currentColor" />
                EXPLORE MOVIES
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/series"
                className="cb-cinema-secondary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-6 py-3 text-sm font-bold text-white"
              >
                <Tv size={18} />
                EXPLORE SERIES
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[10px] font-bold tracking-wider text-gray-500 lg:justify-start sm:text-xs">
              <span className="flex items-center gap-2">
                <Film size={16} className="text-violet-400" />
                MOVIES
              </span>
              <span className="flex items-center gap-2">
                <MonitorPlay size={16} className="text-fuchsia-400" />
                WEB SERIES
              </span>
              <span className="flex items-center gap-2">
                <Star size={16} className="text-yellow-400" />
                DISCOVER
              </span>
            </div>
          </div>

          {/* CINEMA SCREEN */}
          <div className="cb-screen-area relative mx-auto w-full max-w-[530px]">

            <div className="cb-screen-orbit absolute inset-[4%] rounded-full border border-violet-400/15" />
            <div className="cb-screen-orbit cb-screen-orbit-two absolute inset-[12%] rounded-full border border-fuchsia-400/10" />

            <div className="cb-movie-screen relative mx-auto aspect-[4/4.2] w-[88%] overflow-hidden rounded-[30px] border border-violet-300/25 bg-[#100b20] shadow-[0_0_90px_rgba(124,58,237,0.22)] sm:rounded-[38px]">

              <div className="cb-screen-background absolute inset-0" />
              <div className="cb-screen-rays absolute inset-0" />

              <div className="absolute inset-0 bg-gradient-to-t from-[#080510] via-transparent to-[#160d2a]/40" />

              <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">

                <div className="cb-screen-icon relative flex h-24 w-24 items-center justify-center rounded-[28px] border border-violet-200/30 bg-white/[0.07] text-violet-100 shadow-[0_0_60px_rgba(168,85,247,0.35)] backdrop-blur-xl sm:h-32 sm:w-32">
                  <Clapperboard size={58} strokeWidth={1.2} />

                  <span className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-violet-600 shadow-[0_0_25px_rgba(139,92,246,0.6)]">
                    <Play size={16} fill="white" />
                  </span>
                </div>

                <p className="mt-8 text-[9px] font-black tracking-[0.38em] text-violet-200 sm:text-xs">
                  YOUR ENTERTAINMENT HUB
                </p>

                <h2 className="mt-3 text-2xl font-black tracking-[0.12em] sm:text-4xl">
                  CHITROBARI
                </h2>

                <p className="mt-3 text-[9px] tracking-[0.25em] text-gray-400 sm:text-xs">
                  DISCOVER • EXPLORE • ENJOY
                </p>

                <div className="mt-8 flex items-center gap-2">
                  <span className="cb-screen-dot" />
                  <span className="cb-screen-dot" />
                  <span className="cb-screen-dot" />
                </div>
              </div>

              <div className="cb-screen-bottom absolute bottom-0 left-0 h-1 w-full" />
            </div>

            {/* FLOATING CINEMA CARDS */}
            <div className="cb-floating-card cb-floating-one absolute left-0 top-[18%] flex items-center gap-3 rounded-2xl border border-violet-300/20 bg-[#171023]/95 p-3 shadow-2xl backdrop-blur-xl sm:-left-3 sm:p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                <Film size={21} />
              </div>
              <div>
                <p className="text-xs font-black text-white">MOVIES</p>
                <p className="text-[9px] text-gray-400">Explore titles</p>
              </div>
            </div>

            <div className="cb-floating-card cb-floating-two absolute bottom-[17%] right-0 flex items-center gap-3 rounded-2xl border border-fuchsia-300/20 bg-[#171023]/95 p-3 shadow-2xl backdrop-blur-xl sm:-right-3 sm:p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300">
                <Tv size={21} />
              </div>
              <div>
                <p className="text-xs font-black text-white">SERIES</p>
                <p className="text-[9px] text-gray-400">Explore episodes</p>
              </div>
            </div>

            <div className="cb-screen-spark cb-spark-one" />
            <div className="cb-screen-spark cb-spark-two" />
          </div>
        </div>

        {/* SEARCH AREA */}
        <div className="cb-search-panel relative mx-auto mb-12 mt-10 max-w-4xl overflow-hidden rounded-[25px] border border-violet-300/20 bg-[#100d1b]/90 p-4 shadow-[0_15px_70px_rgba(91,33,182,0.15)] backdrop-blur-xl sm:mb-16 sm:mt-16 sm:p-7">

          <div className="cb-search-glow" />

          <div className="relative z-10">
            <div className="mb-4 flex items-center justify-center gap-2 text-sm font-black text-white sm:text-base">
              <Search size={18} className="text-violet-400" />
              FIND YOUR ENTERTAINMENT
            </div>

            <SearchBar />

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {["MOVIES", "WEB SERIES", "BENGALI", "HINDI"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/[0.035] px-4 py-2 text-[9px] font-bold tracking-wider text-gray-400 transition-colors hover:border-violet-400/40 hover:text-violet-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* CINEMA FOOTER LINE */}
        <div className="flex items-center justify-center gap-3 pb-8 text-[9px] font-black tracking-[0.35em] text-violet-300/60">
          <Ticket size={14} />
          <span>WELCOME TO THE SHOW</span>
          <Ticket size={14} />
        </div>
      </div>

      <style jsx global>{`
        .cb-cinema {
          isolation: isolate;
          background:
            radial-gradient(ellipse at 50% 20%, rgba(91,33,182,.18), transparent 48%),
            #07050d;
        }

        .cb-cinema-bg {
          overflow: hidden;
        }

        .cb-cinema-stars {
          position: absolute;
          inset: 0;
          opacity: .28;
          background-image:
            radial-gradient(2px 2px at 20% 30%, #d8b4fe 50%, transparent),
            radial-gradient(2px 2px at 70% 20%, #fff 50%, transparent),
            radial-gradient(2px 2px at 80% 65%, #c4b5fd 50%, transparent),
            radial-gradient(2px 2px at 35% 75%, #fff 50%, transparent);
          background-size: 220px 220px;
          animation: cbStarMove 35s linear infinite;
        }

        .cb-cinema-light {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: .23;
          will-change: transform;
        }

        .cb-light-left {
          top: 10%;
          left: -230px;
          background: #7c3aed;
          animation: cbLightDrift 12s ease-in-out infinite alternate;
        }

        .cb-light-right {
          top: 38%;
          right: -240px;
          background: #c026d3;
          animation: cbLightDrift 15s ease-in-out infinite alternate-reverse;
        }

        .cb-film-strip {
          position: absolute;
          top: -15%;
          height: 130%;
          width: 80px;
          opacity: .12;
          border-left: 5px solid rgba(196,181,253,.5);
          border-right: 5px solid rgba(196,181,253,.5);
          background: repeating-linear-gradient(
            to bottom,
            rgba(167,139,250,.35) 0 42px,
            transparent 42px 58px
          );
          animation: cbFilmMove 18s linear infinite;
        }

        .cb-film-strip-left {
          left: 5%;
          transform: rotate(12deg);
        }

        .cb-film-strip-right {
          right: 5%;
          transform: rotate(-12deg);
          animation-direction: reverse;
        }

        .cb-film-holes {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0 12px,
            #07050d 12px 24px,
            transparent 24px 58px
          );
        }

        .cb-reel {
          position: absolute;
          width: 220px;
          height: 220px;
          border: 13px solid rgba(167,139,250,.13);
          border-radius: 50%;
          display: grid;
          place-items: center;
          animation: cbReelSpin 32s linear infinite;
        }

        .cb-reel-one {
          top: 15%;
          right: 12%;
        }

        .cb-reel-two {
          bottom: 12%;
          left: 10%;
          width: 160px;
          height: 160px;
          animation-direction: reverse;
          animation-duration: 26s;
        }

        .cb-reel-center {
          position: relative;
          width: 65%;
          height: 65%;
          border: 9px solid rgba(167,139,250,.2);
          border-radius: 50%;
          display: grid;
          place-items: center;
        }

        .cb-reel-center span {
          position: absolute;
          width: 25%;
          height: 25%;
          border: 4px solid rgba(196,181,253,.25);
          border-radius: 50%;
        }

        .cb-reel-center span:nth-child(1) { top: 8%; left: 38%; }
        .cb-reel-center span:nth-child(2) { bottom: 8%; left: 38%; }
        .cb-reel-center span:nth-child(3) { left: 8%; top: 38%; }
        .cb-reel-center span:nth-child(4) { right: 8%; top: 38%; }

        .cb-cinema-beam {
          position: absolute;
          top: -20%;
          left: 25%;
          width: 50%;
          height: 120%;
          background: linear-gradient(115deg, transparent, rgba(167,139,250,.07), transparent);
          transform: rotate(15deg);
          animation: cbBeamMove 9s ease-in-out infinite alternate;
        }

        .cb-cinema-vignette {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at center, transparent 30%, #07050d 100%);
        }

        .cb-cinema-title {
          background: linear-gradient(100deg,#c4b5fd,#e879f9,#818cf8,#c4b5fd);
          background-size: 250% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: cbTitleFlow 6s linear infinite;
        }

        .cb-cinema-content {
          animation: cbCinemaEnter 1s ease-out both;
        }

        .cb-screen-area {
          animation: cbScreenEnter 1.2s ease-out both;
        }

        .cb-movie-screen {
          transform: translateZ(0);
          animation: cbScreenFloat 7s ease-in-out infinite;
        }

        .cb-screen-background {
          background:
            radial-gradient(ellipse at 50% 28%, rgba(168,85,247,.48), transparent 45%),
            linear-gradient(145deg,#39245d,#17102b 55%,#090510);
        }

        .cb-screen-rays {
          background: repeating-conic-gradient(
            from 0deg at 50% 35%,
            rgba(216,180,254,.045) 0deg 3deg,
            transparent 3deg 18deg
          );
          animation: cbRaysRotate 45s linear infinite;
        }

        .cb-screen-icon {
          animation: cbIconPulse 4s ease-in-out infinite;
        }

        .cb-screen-bottom {
          background: linear-gradient(90deg,transparent,#a78bfa,#e879f9,#a78bfa,transparent);
          box-shadow: 0 0 25px #a78bfa;
        }

        .cb-screen-orbit {
          animation: cbOrbit 35s linear infinite;
        }

        .cb-screen-orbit-two {
          animation-direction: reverse;
          animation-duration: 45s;
        }

        .cb-floating-card {
          animation: cbFloatCard 5s ease-in-out infinite;
        }

        .cb-floating-two {
          animation-delay: -2.5s;
        }

        .cb-screen-spark {
          position: absolute;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #e9a8ff;
          box-shadow: 0 0 25px 6px rgba(217,70,239,.4);
          animation: cbSparkPulse 3s ease-in-out infinite;
        }

        .cb-spark-one { top: 9%; right: 19%; }
        .cb-spark-two { bottom: 9%; left: 20%; animation-delay: 1.5s; }

        .cb-screen-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #c4b5fd;
          box-shadow: 0 0 12px #a78bfa;
          animation: cbDotPulse 1.5s ease-in-out infinite;
        }

        .cb-screen-dot:nth-child(2) { animation-delay: .25s; }
        .cb-screen-dot:nth-child(3) { animation-delay: .5s; }

        .cb-live-dot {
          box-shadow: 0 0 12px #34d399;
          animation: cbLivePulse 2s infinite;
        }

        .cb-cinema-button {
          box-shadow: 0 8px 30px rgba(124,58,237,.3);
          transition: transform .3s ease, box-shadow .3s ease;
        }

        .cb-cinema-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 38px rgba(139,92,246,.55);
        }

        .cb-cinema-secondary {
          transition: border-color .3s, background .3s, transform .3s;
        }

        .cb-cinema-secondary:hover {
          transform: translateY(-3px);
          border-color: rgba(196,181,253,.6);
          background: rgba(139,92,246,.12);
        }

        .cb-search-panel {
          animation: cbCinemaEnter 1s ease-out .3s both;
        }

        .cb-search-glow {
          position: absolute;
          width: 300px;
          height: 200px;
          top: -130px;
          left: 35%;
          border-radius: 50%;
          background: rgba(139,92,246,.22);
          filter: blur(75px);
          pointer-events: none;
          animation: cbLightDrift 8s ease-in-out infinite alternate;
        }

        @keyframes cbFilmMove {
          from { background-position-y: 0; }
          to { background-position-y: 300px; }
        }

        @keyframes cbReelSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes cbStarMove {
          to { background-position: 220px 220px; }
        }

        @keyframes cbLightDrift {
          from { transform: translate3d(-15px,0,0) scale(.9); }
          to { transform: translate3d(30px,-25px,0) scale(1.15); }
        }

        @keyframes cbBeamMove {
          from { transform: translateX(-25px) rotate(15deg); opacity: .3; }
          to { transform: translateX(25px) rotate(15deg); opacity: .8; }
        }

        @keyframes cbTitleFlow {
          to { background-position: 250% center; }
        }

        @keyframes cbCinemaEnter {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes cbScreenEnter {
          from { opacity: 0; transform: translateX(25px) scale(.96); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }

        @keyframes cbScreenFloat {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes cbRaysRotate {
          to { transform: rotate(360deg); }
        }

        @keyframes cbIconPulse {
          0%,100% { box-shadow: 0 0 35px rgba(168,85,247,.2); }
          50% { box-shadow: 0 0 75px rgba(168,85,247,.45); }
        }

        @keyframes cbOrbit {
          to { transform: rotate(360deg); }
        }

        @keyframes cbFloatCard {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes cbSparkPulse {
          0%,100% { opacity: .4; transform: scale(.7); }
          50% { opacity: 1; transform: scale(1.4); }
        }

        @keyframes cbDotPulse {
          0%,100% { opacity: .35; transform: scale(.8); }
          50% { opacity: 1; transform: scale(1.25); }
        }

        @keyframes cbLivePulse {
          0%,100% { opacity: .55; }
          50% { opacity: 1; }
        }

        @media(max-width: 640px) {
          .cb-film-strip {
            width: 35px;
            opacity: .07;
          }

          .cb-reel {
            width: 115px;
            height: 115px;
            border-width: 7px;
            opacity: .7;
          }

          .cb-reel-two {
            width: 90px;
            height: 90px;
          }

          .cb-floating-card {
            padding: 8px;
            gap: 7px;
          }

          .cb-floating-card .h-10 {
            width: 32px;
            height: 32px;
          }

          .cb-screen-area {
            max-width: 410px;
          }

          .cb-movie-screen {
            width: 84%;
          }

          .cb-cinema-light {
            width: 240px;
            height: 240px;
            filter: blur(80px);
          }
        }

        @media(hover: none) {
          .cb-cinema-button:hover,
          .cb-cinema-secondary:hover {
            transform: none;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .cb-cinema *,
          .cb-cinema *::before,
          .cb-cinema *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </section>
  );
}
