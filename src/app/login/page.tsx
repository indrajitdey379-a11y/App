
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
import { authClient } from "@/lib/auth-client";

type LoginMode = "selection" | "email";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<LoginMode>("selection");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [guestLoading, setGuestLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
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

  async function handleEmailLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setLoginLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/",
      });

      if (result.error) {
        setError(result.error.message || "Login failed. Check your details.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setGoogleLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (result.error) {
        setError(result.error.message || "Google login failed.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google login could not start."
      );
      setGoogleLoading(false);
    }
  }

  return (
    <main className="cb-login relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden px-3 py-5 text-white sm:px-5 sm:py-7">

      {/* ORIGINAL CHITROBARI BACKGROUND IMAGE */}
      <div className="cb-background" aria-hidden="true" />

      {/* DARK OVERLAY */}
      <div className="cb-dark-overlay" aria-hidden="true" />

      {/* ANIMATED EFFECTS */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="cb-stars absolute inset-0" />
        <div className="cb-orb cb-orb-one" />
        <div className="cb-orb cb-orb-two" />
        <div className="cb-orb cb-orb-three" />
        <div className="cb-beam" />
        <div className="cb-vignette absolute inset-0" />
        <div className="cb-particles">
          {Array.from({ length: 18 }).map((_, index) => (
            <span
              key={index}
              className="cb-particle"
              style={{
                left: `${(index * 37) % 100}%`,
                animationDelay: `${(index % 7) * -1.8}s`,
                animationDuration: `${9 + (index % 6) * 2}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[900px]">

        {/* BRANDING */}
        <header className="mb-5 text-center sm:mb-6">
          <div className="cb-brand-icon mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl sm:h-16 sm:w-16">
            <Clapperboard
              size={29}
              className="text-violet-100 sm:h-8 sm:w-8"
            />
          </div>

          <h1 className="cb-title text-3xl font-black tracking-[0.14em] sm:text-4xl">
            CHITROBARI
          </h1>

          <p className="mt-1.5 text-[9px] font-bold tracking-[0.25em] text-gray-300 sm:text-[10px]">
            YOUR WORLD OF MOVIES & SERIES
          </p>

          <div className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
            <span className="text-[8px] font-bold tracking-[0.18em] text-gray-200">
              ENTER THE EXPERIENCE
            </span>
          </div>
        </header>

        <section className="grid items-stretch gap-4 lg:grid-cols-[0.9fr_1.1fr]">

          {/* CINEMA PANEL */}
          <aside className="cb-promo relative hidden min-h-[410px] flex-col justify-between overflow-hidden rounded-[26px] border border-violet-200/25 p-7 shadow-2xl backdrop-blur-md lg:flex">

            <div className="cb-promo-glow" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[10px] font-black tracking-[.18em] text-violet-100">
                <Film size={16} />
                CHITROBARI CINEMA
              </span>

              <span className="rounded-full border border-green-400/30 bg-green-400/10 px-3 py-1 text-[9px] font-bold text-green-300">
                ● ONLINE
              </span>
            </div>

            <div className="relative z-10">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-200/30 bg-violet-500/20 text-violet-100">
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

              <p className="mt-4 max-w-sm text-sm leading-6 text-gray-200">
                Discover movies, explore exciting series and enjoy your
                entertainment journey.
              </p>

              <div className="mt-5 flex gap-2 text-[9px] font-bold tracking-wider text-gray-200">
                {["MOVIES", "SERIES", "DISCOVER"].map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-white/15 bg-black/25 px-3 py-2"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <p className="relative z-10 border-t border-white/15 pt-4 text-[9px] font-bold tracking-[.2em] text-gray-300">
              LIGHTS • CAMERA • ACTION
            </p>
          </aside>

          {/* LOGIN CARD */}
          <div className="cb-card relative overflow-hidden rounded-[25px] border border-violet-200/25 p-5 shadow-[0_20px_70px_rgba(0,0,0,.55)] backdrop-blur-2xl sm:rounded-[28px] sm:p-7">

            <div className="cb-card-glow" />

            <div className="relative z-10">

              {mode === "selection" ? (
                <>
                  <div className="mb-6 text-center">
                    <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-violet-300/25 bg-violet-500/15 px-3 py-1.5 text-[9px] font-black tracking-wider text-violet-100">
                      <Sparkles size={12} />
                      WELCOME TO CHITROBARI
                    </div>

                    <h2 className="text-2xl font-black sm:text-[28px]">
                      Let's Get Started
                    </h2>

                    <p className="mt-2 text-xs text-gray-300">
                      Choose how you want to continue.
                    </p>
                  </div>

                  {/* GOOGLE LOGIN */}
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={googleLoading}
                    className="cb-option group flex w-full items-center gap-3 rounded-xl border border-white/15 bg-black/25 p-3.5 text-left disabled:opacity-60"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-gray-900">
                      {googleLoading ? (
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
                      ) : (
                        <Chrome size={21} />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">
                        Continue with Google
                      </span>
                      <span className="mt-0.5 block text-[10px] text-gray-300">
                        Quick and secure Google sign-in
                      </span>
                    </span>

                    <ArrowRight size={18} className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-violet-200" />
                  </button>

                  {/* EMAIL LOGIN */}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("email");
                      setError("");
                    }}
                    className="cb-option group mt-3 flex w-full items-center gap-3 rounded-xl border border-white/15 bg-black/25 p-3.5 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-200">
                      <Mail size={21} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">
                        Email & Password
                      </span>
                      <span className="mt-0.5 block text-[10px] text-gray-300">
                        Login or create your account
                      </span>
                    </span>

                    <ArrowRight size={18} className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-blue-200" />
                  </button>

                  {/* GUEST LOGIN */}
                  <button
                    type="button"
                    onClick={continueAsGuest}
                    disabled={guestLoading}
                    className="cb-guest group mt-3 flex w-full items-center gap-3 rounded-xl border border-violet-300/35 bg-gradient-to-r from-violet-600/35 to-fuchsia-600/20 p-3.5 text-left disabled:opacity-60"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/25 text-violet-100">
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
                      <span className="mt-0.5 block text-[10px] text-gray-200">
                        Explore without an account
                      </span>
                    </span>

                    <ArrowRight size={18} className="text-violet-200 transition group-hover:translate-x-1" />
                  </button>

                  <div className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-gray-300">
                    <ShieldCheck size={14} className="text-green-300" />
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
                    className="mb-5 flex items-center gap-2 text-xs font-bold text-gray-300 transition hover:text-white"
                  >
                    <ArrowLeft size={15} />
                    BACK TO OPTIONS
                  </button>

                  <div className="mb-5">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-500/20 text-violet-100">
                      <LockKeyhole size={22} />
                    </div>

                    <h2 className="text-2xl font-black">
                      Welcome Back
                    </h2>

                    <p className="mt-1 text-xs text-gray-300">
                      Enter your account details to continue.
                    </p>
                  </div>

                  <form onSubmit={handleEmailLogin} className="space-y-3.5">

                    <div>
                      <label htmlFor="email" className="mb-1.5 block text-xs font-bold text-gray-100">
                        Email Address
                      </label>

                      <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/35 px-3.5 focus-within:border-violet-300">
                        <Mail size={16} className="text-gray-300" />

                        <input
                          id="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email"
                          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="password" className="mb-1.5 block text-xs font-bold text-gray-100">
                        Password
                      </label>

                      <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/35 px-3.5 focus-within:border-violet-300">
                        <LockKeyhole size={16} className="text-gray-300" />

                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-400"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="text-gray-300 hover:text-white"
                        >
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/forgot-password"
                        className="text-[11px] font-bold text-violet-200 hover:text-white"
                      >
                        Forgot Password?
                      </Link>
                    </div>

                    {error && (
                      <p role="alert" className="rounded-lg border border-amber-300/25 bg-amber-400/15 p-3 text-[11px] leading-5 text-amber-100">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="cb-submit flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3.5 text-sm font-black shadow-lg shadow-violet-900/40 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loginLoading ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      ) : (
                        <Play size={15} fill="currentColor" />
                      )}
                      {loginLoading ? "PLEASE WAIT..." : "LOGIN TO CHITROBARI"}
                    </button>
                  </form>

                  <p className="mt-5 text-center text-xs text-gray-200">
                    New to ChitroBari?{" "}
                    <Link
                      href="/register"
                      className="font-black text-violet-200 hover:text-white"
                    >
                      Create Account
                    </Link>
                  </p>
                </>
              )}

              {mode === "selection" && error && (
                <p role="alert" className="mt-4 rounded-lg border border-amber-300/25 bg-amber-400/15 p-3 text-[11px] leading-5 text-amber-100">
                  {error}
                </p>
              )}
            </div>
          </div>
        </section>

        <footer className="mt-5 text-center text-[10px] text-gray-200">
          © {new Date().getFullYear()} ChitroBari · All rights reserved
        </footer>
      </div>

      {/* ANIMATION CSS */}
      <style jsx global>{`
        .cb-login {
          background: #080511;
        }

        .cb-background {
          position: fixed;
          inset: 0;
          z-index: -3;
          background-image: url("/chitrobari-fire-bg.png");
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;
          transform: scale(1.04);
          animation: cbBackgroundMove 28s ease-in-out infinite alternate;
        }

        .cb-dark-overlay {
          position: fixed;
          inset: 0;
          z-index: -2;
          background:
            linear-gradient(110deg, rgba(5,3,12,.78), rgba(12,5,25,.55), rgba(4,3,10,.82)),
            rgba(5,3,12,.28);
        }

        .cb-stars {
          opacity: .38;
          background-image:
            radial-gradient(2px 2px at 20% 30%, #e9d5ff 50%, transparent),
            radial-gradient(2px 2px at 70% 20%, #fff 50%, transparent),
            radial-gradient(2px 2px at 80% 65%, #c4b5fd 50%, transparent),
            radial-gradient(1.5px 1.5px at 35% 80%, #f0abfc 50%, transparent);
          background-size: 190px 190px;
          animation: cbStars 36s linear infinite;
        }

        .cb-orb {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(90px);
          opacity: .22;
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

        .cb-orb-three {
          width: 180px;
          height: 180px;
          left: 45%;
          top: 40%;
          background: #8b5cf6;
          opacity: .12;
          animation-delay: -5s;
        }

        .cb-beam {
          position: absolute;
          top: -30%;
          left: 35%;
          width: 30%;
          height: 150%;
          transform: rotate(20deg);
          background: linear-gradient(90deg, transparent, rgba(196,181,253,.12), transparent);
          animation: cbBeam 10s ease-in-out infinite alternate;
        }

        .cb-vignette {
          background: radial-gradient(ellipse at center, transparent 20%, rgba(0,0,0,.62) 100%);
        }

        .cb-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .cb-particle {
          position: absolute;
          bottom: -15px;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #e9d5ff;
          box-shadow: 0 0 10px 2px rgba(196,181,253,.65);
          opacity: 0;
          animation: cbParticleRise 12s linear infinite;
        }

        .cb-title {
          background: linear-gradient(100deg,#ddd6fe,#e879f9,#818cf8,#c4b5fd);
          background-size: 250% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: cbTitle 7s linear infinite;
        }

        .cb-promo,
        .cb-card {
          background: linear-gradient(145deg, rgba(24,13,42,.84), rgba(8,7,17,.88));
          animation: cbEnter .8s ease-out both;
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
          background: rgba(139,92,246,.20);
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

        .cb-brand-icon {
          border: 1px solid rgba(221,214,254,.35);
          background: linear-gradient(145deg, rgba(139,92,246,.35), rgba(40,20,70,.65));
          box-shadow: 0 0 35px rgba(139,92,246,.35);
          animation: cbBrandFloat 4s ease-in-out infinite;
        }

        .cb-option,
        .cb-guest {
          transition: transform .22s ease, border-color .22s ease, background .22s ease, box-shadow .22s ease;
        }

        .cb-option:hover,
        .cb-guest:hover {
          transform: translateY(-3px);
          border-color: rgba(196,181,253,.75);
          box-shadow: 0 8px 28px rgba(139,92,246,.22);
        }

        .cb-submit {
          transition: transform .2s ease, filter .2s ease;
        }

        .cb-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          filter: brightness(1.12);
        }

        @keyframes cbStars {
          to { background-position: 190px 190px; }
        }

        @keyframes cbFloat {
          from { transform: translate3d(-12px,0,0) scale(.92); }
          to { transform: translate3d(24px,-18px,0) scale(1.12); }
        }

        @keyframes cbBeam {
          from { opacity: .15; transform: translateX(-15px) rotate(20deg); }
          to { opacity: .8; transform: translateX(15px) rotate(20deg); }
        }

        @keyframes cbTitle {
          to { background-position: 250% center; }
        }

        @keyframes cbEnter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes cbBrandFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes cbParticleRise {
          0% { transform: translateY(0) scale(.5); opacity: 0; }
          15% { opacity: .8; }
          85% { opacity: .5; }
          100% { transform: translateY(-105vh) scale(1.4); opacity: 0; }
        }

        @keyframes cbBackgroundMove {
          from { transform: scale(1.04) translate3d(0,0,0); }
          to { transform: scale(1.12) translate3d(-1%,1%,0); }
        }

        @media (hover: none) {
          .cb-option:hover,
          .cb-guest:hover {
            transform: none;
          }
        }

        @media (max-width: 380px) {
          .cb-card {
            padding: 17px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-login *,
          .cb-login *::before,
          .cb-login *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
