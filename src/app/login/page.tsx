
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Chrome,
  Clapperboard,
  Eye,
  EyeOff,
  Film,
  LockKeyhole,
  Mail,
  Play,
  ShieldCheck,
  Sparkles,
  UserRound,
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

    setError(
      "Email login is not connected yet. Configure the authentication backend first."
    );
  }

  function handleGoogleLogin() {
    setError(
      "Google Login needs Google OAuth configuration before it can work."
    );
  }

  return (
    <main className="cb-login relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#080511] px-3 py-4 text-white sm:px-5 sm:py-6">

      {/* Animated Background */}

      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="cb-stars absolute inset-0" />
        <div className="cb-orb cb-orb-one" />
        <div className="cb-orb cb-orb-two" />
        <div className="cb-beam" />
        <div className="cb-vignette absolute inset-0" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[900px]">

        {/* Branding */}

        <header className="mb-4 text-center sm:mb-5">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/25 bg-violet-500/15 shadow-[0_0_35px_rgba(139,92,246,.22)] sm:h-14 sm:w-14">
            <Clapperboard
              size={27}
              className="text-violet-200 sm:h-8 sm:w-8"
            />
          </div>

          <h1 className="cb-title text-2xl font-black tracking-[0.13em] sm:text-3xl">
            CHITROBARI
          </h1>

          <p className="mt-1 text-[9px] font-bold tracking-[0.24em] text-gray-400 sm:text-[10px]">
            YOUR WORLD OF MOVIES & SERIES
          </p>
        </header>

        <section className="grid items-stretch gap-4 lg:grid-cols-[0.9fr_1.1fr]">

          {/* Desktop Cinema Panel */}

          <aside className="cb-promo relative hidden min-h-[390px] flex-col justify-between overflow-hidden rounded-[26px] border border-violet-300/20 bg-gradient-to-br from-[#281344] via-[#171027] to-[#0b0813] p-7 shadow-2xl lg:flex">

            <div className="cb-promo-glow" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[10px] font-black tracking-[.18em] text-violet-200">
                <Film size={16} />
                CHITROBARI CINEMA
              </span>

              <span className="rounded-full border border-green-400/20 bg-green-400/10 px-3 py-1 text-[9px] font-bold text-green-300">
                ● ONLINE
              </span>
            </div>

            <div className="relative z-10">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/25 bg-violet-500/15 text-violet-200">
                <Play size={30} fill="currentColor" />
              </div>

              <p className="text-[9px] font-black tracking-[.25em] text-fuchsia-300">
                YOUR NEXT STORY STARTS HERE
              </p>

              <h2 className="mt-3 text-4xl font-black leading-[1.12]">
                ENTER THE
                <span className="cb-title block">WORLD OF</span>
                ENTERTAINMENT.
              </h2>

              <p className="mt-4 max-w-sm text-sm leading-6 text-gray-400">
                Discover movies, explore exciting series and enjoy your entertainment journey.
              </p>

              <div className="mt-5 flex gap-2 text-[9px] font-bold tracking-wider text-gray-300">
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  MOVIES
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  SERIES
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  DISCOVER
                </span>
              </div>
            </div>

            <p className="relative z-10 border-t border-white/10 pt-4 text-[9px] font-bold tracking-[.2em] text-gray-500">
              LIGHTS • CAMERA • ACTION
            </p>
          </aside>

          {/* Login Card */}

          <div className="cb-card relative overflow-hidden rounded-[24px] border border-violet-300/20 bg-[#110d1d]/95 p-5 shadow-[0_20px_70px_rgba(0,0,0,.55)] backdrop-blur-xl sm:rounded-[26px] sm:p-7">

            <div className="cb-card-glow" />

            <div className="relative z-10">

              {mode === "selection" ? (
                <>
                  <div className="mb-5 text-center sm:mb-6">
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[9px] font-black tracking-wider text-violet-200">
                      <Sparkles size={12} />
                      WELCOME TO CHITROBARI
                    </div>

                    <h2 className="text-2xl font-black sm:text-[28px]">
                      Let's Get Started
                    </h2>

                    <p className="mt-1.5 text-xs text-gray-400">
                      Choose how you want to continue.
                    </p>
                  </div>

                  {/* Google Login */}

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="cb-option group flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3.5 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-gray-900">
                      <Chrome size={21} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">
                        Continue with Google
                      </span>
                      <span className="mt-0.5 block text-[10px] text-gray-500">
                        Quick and secure Google sign-in
                      </span>
                    </span>

                    <ArrowRight size={18} className="text-gray-500 transition group-hover:translate-x-1 group-hover:text-violet-300" />
                  </button>

                  {/* Email Login */}

                  <button
                    type="button"
                    onClick={() => {
                      setMode("email");
                      setError("");
                    }}
                    className="cb-option group mt-3 flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3.5 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                      <Mail size={21} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">
                        Email & Password
                      </span>
                      <span className="mt-0.5 block text-[10px] text-gray-500">
                        Login or create your account
                      </span>
                    </span>

                    <ArrowRight size={18} className="text-gray-500 transition group-hover:translate-x-1 group-hover:text-blue-300" />
                  </button>

                  {/* Guest Login */}

                  <button
                    type="button"
                    onClick={continueAsGuest}
                    disabled={guestLoading}
                    className="cb-guest group mt-3 flex w-full items-center gap-3 rounded-xl border border-violet-400/30 bg-gradient-to-r from-violet-600/25 to-fuchsia-600/10 p-3.5 text-left disabled:opacity-60"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200">
                      {guestLoading ? (
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200/30 border-t-violet-200" />
                      ) : (
                        <UserRound size={21} />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">
                        Continue as Guest
                      </span>
                      <span className="mt-0.5 block text-[10px] text-gray-400">
                        Explore without an account
                      </span>
                    </span>

                    <ArrowRight size={18} className="text-violet-300 transition group-hover:translate-x-1" />
                  </button>

                  <div className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-gray-500">
                    <ShieldCheck size={14} className="text-green-400" />
                    Your entertainment journey starts here
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("selection");
                      setError("");
                    }}
                    className="mb-4 flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white"
                  >
                    <ArrowLeft size={15} />
                    BACK TO OPTIONS
                  </button>

                  <div className="mb-5">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-500/15 text-violet-300">
                      <LockKeyhole size={22} />
                    </div>

                    <h2 className="text-2xl font-black">
                      Welcome Back
                    </h2>

                    <p className="mt-1 text-xs text-gray-400">
                      Enter your account details to continue.
                    </p>
                  </div>

                  <form onSubmit={handleEmailLogin} className="space-y-3.5">

                    <div>
                      <label htmlFor="email" className="mb-1.5 block text-xs font-bold text-gray-200">
                        Email Address
                      </label>

                      <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#090711] px-3.5 focus-within:border-violet-400">
                        <Mail size={16} className="text-gray-500" />

                        <input
                          id="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email"
                          className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-gray-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="password" className="mb-1.5 block text-xs font-bold text-gray-200">
                        Password
                      </label>

                      <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#090711] px-3.5 focus-within:border-violet-400">
                        <LockKeyhole size={16} className="text-gray-500" />

                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-gray-600"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="text-gray-500 hover:text-white"
                        >
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/forgot-password"
                        className="text-[11px] font-bold text-violet-400 hover:text-violet-300"
                      >
                        Forgot Password?
                      </Link>
                    </div>

                    {error && (
                      <p role="alert" className="rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-[11px] leading-5 text-amber-200">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3.5 text-sm font-black shadow-lg shadow-violet-900/30 transition hover:brightness-110"
                    >
                      <Play size={15} fill="currentColor" />
                      LOGIN TO CHITROBARI
                    </button>
                  </form>

                  <p className="mt-5 text-center text-xs text-gray-400">
                    New to ChitroBari?{" "}
                    <Link
                      href="/register"
                      className="font-black text-violet-400 hover:text-violet-300"
                    >
                      Create Account
                    </Link>
                  </p>
                </>
              )}

              {mode === "selection" && error && (
                <p role="alert" className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-[11px] leading-5 text-amber-200">
                  {error}
                </p>
              )}
            </div>
          </div>
        </section>

        <footer className="mt-4 text-center text-[10px] text-gray-600">
          © {new Date().getFullYear()} ChitroBari · All rights reserved
        </footer>
      </div>

      {/* Animation CSS */}

      <style jsx global>{`
        .cb-login {
          background:
            radial-gradient(ellipse at 50% 5%, rgba(109,40,217,.18), transparent 48%),
            #080511;
        }

        .cb-stars {
          opacity: .22;
          background-image:
            radial-gradient(2px 2px at 20% 30%, #d8b4fe 50%, transparent),
            radial-gradient(2px 2px at 70% 20%, #fff 50%, transparent),
            radial-gradient(2px 2px at 80% 65%, #c4b5fd 50%, transparent);
          background-size: 190px 190px;
          animation: cbStars 36s linear infinite;
        }

        .cb-orb {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(90px);
          opacity: .2;
          animation: cbFloat 14s ease-in-out infinite alternate;
        }

        .cb-orb-one {
          top: -150px;
          left: -100px;
          background: #7c3aed;
        }

        .cb-orb-two {
          right: -130px;
          bottom: -150px;
          background: #c026d3;
          animation-direction: alternate-reverse;
        }

        .cb-beam {
          position: absolute;
          top: -30%;
          left: 35%;
          width: 30%;
          height: 150%;
          transform: rotate(20deg);
          background: linear-gradient(90deg, transparent, rgba(167,139,250,.06), transparent);
          animation: cbBeam 10s ease-in-out infinite alternate;
        }

        .cb-vignette {
          background: radial-gradient(ellipse at center, transparent 25%, #080511 100%);
        }

        .cb-title {
          background: linear-gradient(100deg,#c4b5fd,#e879f9,#818cf8,#c4b5fd);
          background-size: 250% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: cbTitle 7s linear infinite;
        }

        .cb-promo,
        .cb-card {
          animation: cbEnter .7s ease-out both;
        }

        .cb-card {
          animation-delay: .08s;
        }

        .cb-promo-glow,
        .cb-card-glow {
          position: absolute;
          width: 250px;
          height: 200px;
          border-radius: 50%;
          background: rgba(139,92,246,.16);
          filter: blur(65px);
          pointer-events: none;
        }

        .cb-promo-glow {
          top: -80px;
          right: -70px;
        }

        .cb-card-glow {
          top: -100px;
          left: 25%;
        }

        .cb-option,
        .cb-guest {
          transition:
            transform .2s ease,
            border-color .2s ease,
            background .2s ease,
            box-shadow .2s ease;
        }

        .cb-option:hover,
        .cb-guest:hover {
          transform: translateY(-2px);
          border-color: rgba(167,139,250,.55);
          box-shadow: 0 8px 25px rgba(139,92,246,.12);
        }

        @keyframes cbStars {
          to { background-position: 190px 190px; }
        }

        @keyframes cbFloat {
          from { transform: translate3d(-12px,0,0) scale(.92); }
          to { transform: translate3d(24px,-18px,0) scale(1.12); }
        }

        @keyframes cbBeam {
          from { opacity: .25; transform: translateX(-15px) rotate(20deg); }
          to { opacity: .8; transform: translateX(15px) rotate(20deg); }
        }

        @keyframes cbTitle {
          to { background-position: 250% center; }
        }

        @keyframes cbEnter {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (hover: none) {
          .cb-option:hover,
          .cb-guest:hover {
            transform: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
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
