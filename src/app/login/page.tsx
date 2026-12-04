
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Film,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Chrome,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Clapperboard,
  Play,
  Loader2,
  Ticket,
  Tv,
  MonitorPlay,
  Star,
} from "lucide-react";

type LoginMode = "selection" | "email";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<LoginMode>("selection");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState("");

  function continueAsGuest() {
    setGuestLoading(true);
    setError("");

    try {
      sessionStorage.setItem(
        "chitrobari_guest",
        JSON.stringify({
          mode: "guest",
          startedAt: new Date().toISOString(),
        })
      );

      router.push("/");
    } catch {
      setError("Guest mode could not be started.");
      setGuestLoading(false);
    }
  }

  function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("Email authentication is not connected yet. Configure the authentication backend first.");
  }

  function handleGoogleLogin() {
    setError("Google Login will be activated after Google OAuth configuration.");
  }

  return (
    <main className="cb-login relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#07040e] px-4 py-10 text-white sm:px-6">

      {/* CINEMATIC BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="cb-login-stars absolute inset-0" />

        <div className="cb-login-glow cb-glow-one" />
        <div className="cb-login-glow cb-glow-two" />
        <div className="cb-login-glow cb-glow-three" />

        <div className="cb-login-beam" />

        <div className="cb-login-film cb-film-left">
          <div className="cb-film-holes" />
        </div>

        <div className="cb-login-film cb-film-right">
          <div className="cb-film-holes" />
        </div>

        <div className="cb-login-reel cb-reel-left">
          <div className="cb-reel-inner">
            <span /><span /><span /><span />
          </div>
        </div>

        <div className="cb-login-reel cb-reel-right">
          <div className="cb-reel-inner">
            <span /><span /><span /><span />
          </div>
        </div>

        <div className="cb-login-vignette absolute inset-0" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1100px]">

        {/* TOP BRAND */}
        <header className="mb-9 text-center sm:mb-12">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-5 py-2.5 text-[10px] font-black tracking-[0.25em] text-violet-200 sm:text-xs">
            <Sparkles size={15} />
            THE ULTIMATE CINEMA EXPERIENCE
          </div>

          <div className="cb-login-logo relative mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-[30px] border border-violet-300/30 bg-gradient-to-br from-violet-600/30 to-fuchsia-600/20 shadow-[0_0_75px_rgba(139,92,246,.28)] sm:h-28 sm:w-28">
            <Clapperboard size={53} strokeWidth={1.3} className="text-violet-200" />

            <span className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-violet-600 shadow-lg">
              <Play size={17} fill="white" />
            </span>
          </div>

          <h1 className="cb-login-title text-4xl font-black tracking-[0.08em] sm:text-6xl lg:text-7xl">
            CHITROBARI
          </h1>

          <p className="mt-4 text-[10px] font-bold tracking-[0.32em] text-gray-400 sm:text-sm">
            YOUR WORLD OF MOVIES & SERIES
          </p>

          <div className="mx-auto mt-6 h-[3px] w-36 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-400 to-blue-500 shadow-[0_0_20px_rgba(168,85,247,.5)]" />
        </header>

        {/* MAIN CINEMA LAYOUT */}
        <section className="grid items-stretch gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-8">

          {/* LEFT CINEMA PANEL */}
          <div className="cb-login-promo relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[30px] border border-violet-300/20 bg-gradient-to-br from-[#25113d] via-[#130d25] to-[#090711] p-6 shadow-[0_20px_90px_rgba(0,0,0,.45)] sm:min-h-[420px] sm:p-9 lg:min-h-[570px]">

            <div className="cb-promo-light" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-violet-200">
                <Film size={17} />
                CHITROBARI CINEMA
              </span>

              <span className="rounded-full border border-green-400/20 bg-green-400/10 px-3 py-1.5 text-[9px] font-black text-green-300">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-400" />
                ONLINE
              </span>
            </div>

            <div className="relative z-10 py-8 text-center lg:text-left">
              <div className="cb-big-play mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-[30px] border border-violet-300/30 bg-violet-500/15 text-violet-200 shadow-[0_0_55px_rgba(139,92,246,.25)] lg:mx-0">
                <Play size={43} fill="currentColor" />
              </div>

              <p className="text-[10px] font-black tracking-[0.3em] text-fuchsia-300">
                YOUR NEXT STORY STARTS HERE
              </p>

              <h2 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">
                ENTER THE
                <span className="cb-login-title block">WORLD OF</span>
                ENTERTAINMENT.
              </h2>

              <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-gray-400 lg:mx-0">
                Discover your favourite movies, explore exciting
                series and enjoy your entertainment journey with ChitroBari.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-[10px] font-bold text-gray-300">
                  <Film size={16} className="text-violet-300" />
                  MOVIES
                </span>

                <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-[10px] font-bold text-gray-300">
                  <Tv size={16} className="text-fuchsia-300" />
                  SERIES
                </span>

                <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-[10px] font-bold text-gray-300">
                  <Star size={16} className="text-yellow-300" />
                  DISCOVER
                </span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5">
              <span className="text-[9px] font-bold tracking-[0.2em] text-gray-500">
                LIGHTS • CAMERA • ACTION
              </span>
              <Clapperboard size={22} className="text-violet-300/70" />
            </div>
          </div>

          {/* LOGIN PANEL */}
          <div className="cb-login-card relative overflow-hidden rounded-[30px] border border-violet-300/20 bg-[#100d1c]/95 p-6 shadow-[0_25px_100px_rgba(0,0,0,.65)] backdrop-blur-2xl sm:p-9 lg:p-11">

            <div className="cb-card-glow" />

            <div className="relative z-10">

              {mode === "selection" ? (
                <>
                  <div className="mb-9 text-center">

                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-[10px] font-black tracking-wider text-violet-200">
                      <Sparkles size={14} />
                      WELCOME TO CHITROBARI
                    </div>

                    <h2 className="text-3xl font-black sm:text-4xl">
                      Let's Get Started
                    </h2>

                    <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-400">
                      Choose your preferred way to enter
                      your entertainment world.
                    </p>
                  </div>

                  {/* GOOGLE */}
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="cb-login-option group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-gray-900 transition group-hover:scale-110">
                        <Chrome size={27} />
                      </div>

                      <div className="text-left">
                        <p className="font-black">Continue with Google</p>
                        <p className="mt-1 text-xs text-gray-500">
                          Google account access
                        </p>
                      </div>
                    </div>

                    <ArrowRight size={21} className="shrink-0 text-gray-500 transition group-hover:translate-x-1 group-hover:text-violet-300" />
                  </button>

                  {/* EMAIL */}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("email");
                      setError("");
                    }}
                    className="cb-login-option group mt-4 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300 transition group-hover:scale-110">
                        <Mail size={26} />
                      </div>

                      <div className="text-left">
                        <p className="font-black">Email & Password</p>
                        <p className="mt-1 text-xs text-gray-500">
                          Login or create account
                        </p>
                      </div>
                    </div>

                    <ArrowRight size={21} className="shrink-0 text-gray-500 transition group-hover:translate-x-1 group-hover:text-blue-300" />
                  </button>

                  {/* GUEST */}
                  <button
                    type="button"
                    onClick={continueAsGuest}
                    disabled={guestLoading}
                    className="cb-guest-button group mt-4 flex w-full items-center justify-between rounded-2xl border border-violet-400/30 bg-gradient-to-r from-violet-600/25 via-fuchsia-600/15 to-violet-600/10 p-4 sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-200 transition group-hover:scale-110">
                        {guestLoading ? (
                          <Loader2 size={26} className="animate-spin" />
                        ) : (
                          <UserRound size={26} />
                        )}
                      </div>

                      <div className="text-left">
                        <p className="font-black">Continue as Guest</p>
                        <p className="mt-1 text-xs text-gray-400">
                          Explore without an account
                        </p>
                      </div>
                    </div>

                    <ArrowRight size={21} className="shrink-0 text-violet-300 transition group-hover:translate-x-1" />
                  </button>

                  <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-500">
                    <ShieldCheck size={17} className="text-green-400" />
                    Welcome to your entertainment journey
                  </div>

                  {error && (
                    <p role="alert" className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-xs leading-5 text-amber-200">
                      {error}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("selection");
                      setError("");
                    }}
                    className="mb-8 flex items-center gap-2 text-sm font-bold text-gray-400 transition hover:text-white"
                  >
                    <ArrowLeft size={18} />
                    BACK TO OPTIONS
                  </button>

                  <div className="mb-8">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-500/15 text-violet-300">
                      <LockKeyhole size={30} />
                    </div>

                    <h2 className="text-3xl font-black">Welcome Back</h2>

                    <p className="mt-3 text-sm leading-6 text-gray-400">
                      Enter your account details to continue.
                    </p>
                  </div>

                  <form onSubmit={handleEmailLogin} className="space-y-5">

                    <div>
                      <label htmlFor="email" className="mb-2 block text-sm font-bold text-gray-200">
                        Email Address
                      </label>

                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090711] px-4 transition focus-within:border-violet-400 focus-within:shadow-[0_0_25px_rgba(139,92,246,.13)]">
                        <Mail size={19} className="shrink-0 text-gray-500" />

                        <input
                          id="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="Enter your email"
                          className="min-w-0 flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="password" className="mb-2 block text-sm font-bold text-gray-200">
                        Password
                      </label>

                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090711] px-4 transition focus-within:border-violet-400 focus-within:shadow-[0_0_25px_rgba(139,92,246,.13)]">
                        <LockKeyhole size={19} className="shrink-0 text-gray-500" />

                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="Enter your password"
                          className="min-w-0 flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="text-gray-500 transition hover:text-white"
                        >
                          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link href="/forgot-password" className="text-xs font-bold text-violet-400 hover:text-violet-300">
                        Forgot Password?
                      </Link>
                    </div>

                    {error && (
                      <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 font-black shadow-lg shadow-violet-900/30 transition hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(139,92,246,.35)]"
                    >
                      <Play size={18} fill="currentColor" />
                      LOGIN TO CHITROBARI
                    </button>
                  </form>

                  <p className="mt-8 text-center text-sm text-gray-400">
                    New to ChitroBari?{" "}
                    <Link href="/register" className="font-black text-violet-400 hover:text-violet-300">
                      Create Account
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* BOTTOM BRANDING */}
        <footer className="mt-9 text-center">
          <div className="mb-4 flex items-center justify-center gap-3 text-[9px] font-black tracking-[0.3em] text-violet-300/60">
            <Ticket size={15} />
            LIGHTS CAMERA ACTION
            <Ticket size={15} />
          </div>

          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} ChitroBari. All rights reserved.
          </p>
        </footer>
      </div>

      <style jsx global>{`
        .cb-login {
          isolation: isolate;
          background:
            radial-gradient(ellipse at 50% 15%, rgba(91,33,182,.19), transparent 45%),
            #07040e;
        }

        .cb-login-stars {
          opacity: .3;
          background-image:
            radial-gradient(2px 2px at 20% 30%, #d8b4fe 50%, transparent),
            radial-gradient(2px 2px at 70% 20%, #fff 50%, transparent),
            radial-gradient(2px 2px at 80% 65%, #c4b5fd 50%, transparent),
            radial-gradient(2px 2px at 35% 75%, #fff 50%, transparent);
          background-size: 220px 220px;
          animation: cbLoginStars 35s linear infinite;
        }

        .cb-login-glow {
          position: absolute;
          width: 440px;
          height: 440px;
          border-radius: 50%;
          filter: blur(115px);
          opacity: .23;
          will-change: transform;
        }

        .cb-glow-one {
          top: -180px;
          left: -180px;
          background: #7c3aed;
          animation: cbLoginGlow 12s ease-in-out infinite alternate;
        }

        .cb-glow-two {
          right: -180px;
          bottom: -160px;
          background: #c026d3;
          animation: cbLoginGlow 15s ease-in-out infinite alternate-reverse;
        }

        .cb-glow-three {
          top: 35%;
          left: 35%;
          background: #4f46e5;
          opacity: .12;
          animation: cbLoginGlow 18s ease-in-out infinite alternate;
        }

        .cb-login-film {
          position: absolute;
          top: -15%;
          width: 75px;
          height: 130%;
          border-left: 5px solid rgba(196,181,253,.4);
          border-right: 5px solid rgba(196,181,253,.4);
          opacity: .13;
          background: repeating-linear-gradient(
            to bottom,
            rgba(167,139,250,.35) 0 42px,
            transparent 42px 58px
          );
          animation: cbLoginFilm 18s linear infinite;
        }

        .cb-film-left {
          left: 5%;
          transform: rotate(10deg);
        }

        .cb-film-right {
          right: 5%;
          transform: rotate(-10deg);
          animation-direction: reverse;
        }

        .cb-film-holes {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0 12px,
            #07040e 12px 24px,
            transparent 24px 58px
          );
        }

        .cb-login-reel {
          position: absolute;
          display: grid;
          place-items: center;
          width: 200px;
          height: 200px;
          border: 12px solid rgba(167,139,250,.12);
          border-radius: 50%;
          animation: cbLoginReel 35s linear infinite;
        }

        .cb-reel-left {
          top: 15%;
          left: 12%;
        }

        .cb-reel-right {
          right: 12%;
          bottom: 12%;
          width: 160px;
          height: 160px;
          animation-direction: reverse;
        }

        .cb-reel-inner {
          position: relative;
          width: 65%;
          height: 65%;
          border: 9px solid rgba(167,139,250,.2);
          border-radius: 50%;
        }

        .cb-reel-inner span {
          position: absolute;
          width: 24%;
          height: 24%;
          border: 4px solid rgba(196,181,253,.25);
          border-radius: 50%;
        }

        .cb-reel-inner span:nth-child(1) { top: 8%; left: 38%; }
        .cb-reel-inner span:nth-child(2) { bottom: 8%; left: 38%; }
        .cb-reel-inner span:nth-child(3) { left: 8%; top: 38%; }
        .cb-reel-inner span:nth-child(4) { right: 8%; top: 38%; }

        .cb-login-beam {
          position: absolute;
          top: -20%;
          left: 25%;
          width: 50%;
          height: 130%;
          transform: rotate(18deg);
          background: linear-gradient(110deg, transparent, rgba(167,139,250,.07), transparent);
          animation: cbLoginBeam 9s ease-in-out infinite alternate;
        }

        .cb-login-vignette {
          background: radial-gradient(ellipse at center, transparent 25%, #07040e 100%);
        }

        .cb-login-title {
          background: linear-gradient(100deg,#c4b5fd,#e879f9,#818cf8,#c4b5fd);
          background-size: 250% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: cbLoginTitle 6s linear infinite;
        }

        .cb-login-logo {
          animation: cbLoginLogo 5s ease-in-out infinite;
        }

        .cb-login-promo {
          animation: cbLoginEnter 1s ease-out both;
        }

        .cb-login-card {
          animation: cbLoginEnter 1s ease-out .15s both;
        }

        .cb-promo-light {
          position: absolute;
          top: -100px;
          right: -100px;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: rgba(168,85,247,.2);
          filter: blur(85px);
          animation: cbLoginGlow 8s ease-in-out infinite alternate;
        }

        .cb-card-glow {
          position: absolute;
          top: -150px;
          left: 20%;
          width: 300px;
          height: 250px;
          border-radius: 50%;
          background: rgba(139,92,246,.17);
          filter: blur(80px);
          pointer-events: none;
        }

        .cb-big-play {
          animation: cbLoginPlay 4s ease-in-out infinite;
        }

        .cb-login-option {
          transition: transform .3s ease, border-color .3s ease, background .3s ease, box-shadow .3s ease;
        }

        .cb-login-option:hover {
          transform: translateY(-4px);
          border-color: rgba(167,139,250,.55);
          background: rgba(139,92,246,.09);
          box-shadow: 0 12px 35px rgba(139,92,246,.13);
        }

        .cb-guest-button {
          transition: transform .3s ease, box-shadow .3s ease, border-color .3s ease;
        }

        .cb-guest-button:hover {
          transform: translateY(-4px);
          border-color: rgba(196,181,253,.7);
          box-shadow: 0 12px 40px rgba(139,92,246,.2);
        }

        @keyframes cbLoginStars {
          to { background-position: 220px 220px; }
        }

        @keyframes cbLoginFilm {
          from { background-position-y: 0; }
          to { background-position-y: 300px; }
        }

        @keyframes cbLoginReel {
          to { transform: rotate(360deg); }
        }

        @keyframes cbLoginGlow {
          from { transform: translate3d(-15px,0,0) scale(.9); }
          to { transform: translate3d(30px,-25px,0) scale(1.15); }
        }

        @keyframes cbLoginBeam {
          from { transform: translateX(-25px) rotate(18deg); opacity: .3; }
          to { transform: translateX(25px) rotate(18deg); opacity: .8; }
        }

        @keyframes cbLoginTitle {
          to { background-position: 250% center; }
        }

        @keyframes cbLoginLogo {
          0%,100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-7px) rotate(3deg); }
        }

        @keyframes cbLoginPlay {
          0%,100% { box-shadow: 0 0 25px rgba(139,92,246,.15); }
          50% { box-shadow: 0 0 65px rgba(139,92,246,.4); }
        }

        @keyframes cbLoginEnter {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media(max-width: 640px) {
          .cb-login-film {
            width: 35px;
            opacity: .07;
          }

          .cb-login-reel {
            width: 100px;
            height: 100px;
            border-width: 7px;
            opacity: .7;
          }

          .cb-reel-right {
            width: 85px;
            height: 85px;
          }

          .cb-login-glow {
            width: 240px;
            height: 240px;
            filter: blur(80px);
          }

          .cb-login-promo {
            min-height: 370px;
          }
        }

        @media(hover: none) {
          .cb-login-option:hover,
          .cb-guest-button:hover {
            transform: none;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .cb-login *,
          .cb-login *::before,
          .cb-login *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </main>
  );
}
