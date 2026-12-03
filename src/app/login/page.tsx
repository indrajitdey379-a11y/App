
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
  Github,
  Loader2,
} from "lucide-react";

type LoginMode = "selection" | "email";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<LoginMode>("selection");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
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

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setError(
      "Email authentication is not connected yet. The secure authentication backend must be configured first."
    );
  }

  function handleGoogleLogin() {
    setError(
      "Google Login will be activated after Google OAuth configuration."
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080810] px-4 py-12 text-white">

      {/* Animated Background */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-[-10%] h-[450px] w-[450px] animate-pulse rounded-full bg-violet-600/20 blur-[140px]" />

        <div
          className="absolute -right-40 bottom-[-10%] h-[500px] w-[500px] animate-pulse rounded-full bg-blue-600/15 blur-[150px]"
          style={{ animationDelay: "1.5s" }}
        />

        <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-600/10 blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />
      </div>

      {/* Floating Decorations */}

      <div className="pointer-events-none absolute left-[8%] top-[18%] hidden animate-bounce text-violet-400/30 lg:block">
        <Film size={38} />
      </div>

      <div className="pointer-events-none absolute right-[10%] top-[25%] hidden animate-pulse text-blue-400/30 lg:block">
        <Sparkles size={32} />
      </div>

      <div className="pointer-events-none absolute bottom-[15%] left-[15%] hidden animate-pulse text-fuchsia-400/20 lg:block">
        <Clapperboard size={35} />
      </div>

      {/* Main Container */}

      <section className="relative z-10 w-full max-w-[470px] animate-[loginAppear_.8s_ease-out]">

        {/* Brand */}

        <div className="mb-8 text-center">

          <div className="group relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[25px] border border-violet-400/30 bg-gradient-to-br from-violet-600/30 to-fuchsia-600/20 shadow-[0_0_55px_rgba(139,92,246,.25)] transition duration-500 hover:scale-110 hover:rotate-3">

            <Film
              size={39}
              className="text-violet-300 transition duration-500 group-hover:scale-110"
            />

            <div className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-violet-600">
              <Sparkles size={14} />
            </div>
          </div>

          <h1 className="bg-gradient-to-r from-white via-violet-200 to-fuchsia-300 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-5xl">
            CHITROBARI
          </h1>

          <p className="mt-3 text-sm tracking-wide text-gray-400">
            Entertainment, Movies & Series
          </p>

          <div className="mx-auto mt-5 h-1 w-24 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-blue-500" />
        </div>

        {/* Login Card */}

        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#141420]/90 p-6 shadow-[0_25px_100px_rgba(0,0,0,.55)] backdrop-blur-2xl sm:p-9">

          {mode === "selection" ? (
            <>
              <div className="mb-8 text-center">

                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-xs font-bold text-violet-300">
                  <Sparkles size={14} />
                  YOUR ENTERTAINMENT WORLD
                </div>

                <h2 className="text-2xl font-black sm:text-3xl">
                  Welcome to ChitroBari
                </h2>

                <p className="mt-3 text-sm leading-6 text-gray-400">
                  Choose how you want to enter and
                  discover your favourite entertainment.
                </p>
              </div>

              {/* Google Login */}

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:bg-violet-500/10 hover:shadow-[0_10px_35px_rgba(139,92,246,.12)]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-gray-900 transition group-hover:scale-110">
                    <Chrome size={25} />
                  </div>

                  <div className="text-left">
                    <p className="font-bold">
                      Continue with Google
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Quick and secure access
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={20}
                  className="text-gray-500 transition group-hover:translate-x-1 group-hover:text-violet-300"
                />
              </button>

              {/* Email Login */}

              <button
                type="button"
                onClick={() => {
                  setMode("email");
                  setError("");
                }}
                className="group mt-4 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition duration-300 hover:-translate-y-1 hover:border-blue-400/50 hover:bg-blue-500/10 hover:shadow-[0_10px_35px_rgba(59,130,246,.12)]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 transition group-hover:scale-110">
                    <Mail size={24} />
                  </div>

                  <div className="text-left">
                    <p className="font-bold">
                      Email & Password
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Login or create your account
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={20}
                  className="text-gray-500 transition group-hover:translate-x-1 group-hover:text-blue-300"
                />
              </button>

              {/* Guest Login */}

              <button
                type="button"
                onClick={continueAsGuest}
                disabled={guestLoading}
                className="group mt-4 flex w-full items-center justify-between rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/10 p-4 transition duration-300 hover:-translate-y-1 hover:border-violet-400 hover:shadow-[0_10px_40px_rgba(139,92,246,.22)] disabled:cursor-wait disabled:opacity-70"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 transition group-hover:scale-110">
                    {guestLoading ? (
                      <Loader2 size={24} className="animate-spin" />
                    ) : (
                      <UserRound size={24} />
                    )}
                  </div>

                  <div className="text-left">
                    <p className="font-bold">
                      Continue as Guest
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Explore without an account
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={20}
                  className="text-violet-300 transition group-hover:translate-x-1"
                />
              </button>

              <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={15} className="text-green-400" />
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
                className="mb-7 flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-white"
              >
                <ArrowLeft size={17} />
                Back to Login Options
              </button>

              <div className="mb-7">
                <h2 className="text-2xl font-black">
                  Welcome Back
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Enter your account details to continue.
                </p>
              </div>

              <form
                onSubmit={handleEmailLogin}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-200"
                  >
                    Email Address
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090f] px-4 transition focus-within:border-violet-500 focus-within:shadow-[0_0_20px_rgba(139,92,246,.12)]">
                    <Mail size={18} className="text-gray-500" />

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      placeholder="Enter your email"
                      className="min-w-0 flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-gray-200"
                  >
                    Password
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090f] px-4 transition focus-within:border-violet-500 focus-within:shadow-[0_0_20px_rgba(139,92,246,.12)]">
                    <LockKeyhole size={18} className="text-gray-500" />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your password"
                      className="min-w-0 flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="text-gray-500 transition hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-violet-400 transition hover:text-violet-300"
                  >
                    Forgot Password?
                  </Link>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 font-bold shadow-lg shadow-violet-900/20 transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(139,92,246,.3)] disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 size={19} className="animate-spin" />
                  ) : (
                    <Play size={18} />
                  )}
                  Login to ChitroBari
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-gray-400">
                New to ChitroBari?{" "}
                <Link
                  href="/register"
                  className="font-bold text-violet-400 transition hover:text-violet-300"
                >
                  Create Account
                </Link>
              </p>
            </>
          )}

          {error && mode === "selection" && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs leading-5 text-amber-200"
            >
              {error}
            </div>
          )}
        </div>

        {/* Footer */}

        <div className="mt-7 text-center">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} ChitroBari.
            All rights reserved.
          </p>

          <div className="mt-3 flex items-center justify-center gap-5 text-xs text-gray-500">
            <Link
              href="/"
              className="transition hover:text-violet-300"
            >
              Home
            </Link>

            <Link
              href="/report"
              className="transition hover:text-violet-300"
            >
              Report
            </Link>

            <Link
              href="/request"
              className="transition hover:text-violet-300"
            >
              Request Movie
            </Link>
          </div>
        </div>
      </section>

      <style jsx global>{`
        @keyframes loginAppear {
          from {
            opacity: 0;
            transform: translateY(35px) scale(.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
