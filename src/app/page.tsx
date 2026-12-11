
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Chrome,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Play,
  ShieldCheck,
  UserRound,
  LoaderCircle,
  Clapperboard,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type LoginMode = "choose" | "guest" | "admin" | "email";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<LoginMode>("choose");

  const [name, setName] = useState("");
  const [adminId, setAdminId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  function goBack() {
    setMode("choose");
    setError("");
    setPassword("");
    setName("");
    setAdminId("");
    setEmail("");
    setShowPassword(false);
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
        setError(
          result.error.message || "Google login failed."
        );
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

  async function handleEmailLogin(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/",
      });

      if (result.error) {
        setError(
          result.error.message || "Login failed. Check your details."
        );
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGuestLogin(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter a valid name.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/account/guest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Guest login failed."
        );
      }

      router.replace("/home");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminLogin(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");

    if (!adminId.trim() || !password) {
      setError("Please enter your Admin ID and Password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/account/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: adminId.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Invalid Admin credentials."
        );
      }

      router.replace("/admin");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="cb-login relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 py-7 text-white">

      {/* FIRE BACKGROUND */}
      <div className="cb-fire-background" />

      <div className="cb-fire-overlay" />

      {/* MAIN CONTENT */}
      <div className="relative z-10 mx-auto w-full max-w-[410px]">

        {/* CHITROBARI HEADER */}
        <header className="mb-7 text-center">

          <div className="cb-brand-logo mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-2xl">
            <Clapperboard
              size={34}
              strokeWidth={1.6}
              className="text-orange-100"
            />
          </div>

          <h1 className="cb-brand-title text-[30px] font-black tracking-[0.13em]">
            CHITRO<span className="text-orange-400">BARI</span>
          </h1>

        </header>

        {/* LOGIN PANEL */}
        <section className="cb-panel relative overflow-hidden rounded-[24px] border border-orange-300/20 p-5 sm:p-6">

          <div className="cb-panel-light" />

          {/* HEADING */}
          <div className="relative mb-6 text-center">

            <p className="text-[9px] font-bold tracking-[0.25em] text-orange-300">
              {mode === "admin"
                ? "SECURE ADMIN AREA"
                : mode === "guest"
                ? "PERSONAL ACCESS"
                : mode === "email"
                ? "REGISTERED USER"
                : "WELCOME TO CHITROBARI"}
            </p>

            <h2 className="mt-2 text-[22px] font-extrabold">
              {mode === "choose"
                ? "Choose Your Access"
                : mode === "guest"
                ? "Guest Account"
                : mode === "admin"
                ? "Admin Access"
                : "Welcome Back"}
            </h2>

            <p className="mt-1 text-[10px] text-gray-300">
              {mode === "choose"
                ? "Select how you want to continue"
                : mode === "guest"
                ? "Continue with your name"
                : mode === "admin"
                ? "Sign in with administrator credentials"
                : "Login with your registered account"}
            </p>

          </div>

          {/* MAIN OPTIONS */}
          {mode === "choose" && (
            <div className="relative space-y-3">

              {/* GOOGLE LOGIN */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="cb-option flex w-full items-center gap-3 rounded-xl border border-white/15 bg-white/[0.07] p-3.5 text-left disabled:opacity-60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-gray-900">
                  {googleLoading ? (
                    <LoaderCircle
                      size={21}
                      className="animate-spin"
                    />
                  ) : (
                    <Chrome size={22} />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-extrabold">
                    Continue with Google
                  </span>
                  <span className="mt-1 block text-[9px] text-gray-300">
                    Sign in using your Google account
                  </span>
                </span>

                <ArrowRight size={17} />
              </button>

              {/* EMAIL LOGIN */}
              <button
                type="button"
                onClick={() => {
                  setMode("email");
                  setError("");
                }}
                className="cb-option flex w-full items-center gap-3 rounded-xl border border-white/15 bg-white/[0.05] p-3.5 text-left"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-200">
                  <Mail size={21} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-extrabold">
                    Email & Password
                  </span>
                  <span className="mt-1 block text-[9px] text-gray-300">
                    Login with your registered account
                  </span>
                </span>

                <ArrowRight size={17} />
              </button>

              {/* CREATE ACCOUNT */}
              <Link
                href="/register"
                className="cb-option flex w-full items-center gap-3 rounded-xl border border-orange-300/20 bg-orange-500/[0.07] p-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-200">
                  <UserRound size={21} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-extrabold">
                    Create New Account
                  </span>
                  <span className="mt-1 block text-[9px] text-gray-300">
                    Register with email or Google
                  </span>
                </span>

                <ArrowRight size={17} />
              </Link>

              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[9px] font-bold tracking-widest text-gray-400">
                  OR
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* GUEST ACCOUNT */}
              <button
                type="button"
                onClick={() => {
                  setMode("guest");
                  setError("");
                }}
                className="cb-option flex w-full items-center gap-3 rounded-xl border border-violet-300/25 bg-violet-500/[0.10] p-3.5 text-left"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200">
                  <UserRound size={21} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-extrabold">
                    Guest Account
                  </span>
                  <span className="mt-1 block text-[9px] text-gray-300">
                    Explore without registration
                  </span>
                </span>

                <ArrowRight size={17} />
              </button>

              {/* ADMIN ACCESS */}
              <button
                type="button"
                onClick={() => {
                  setMode("admin");
                  setError("");
                }}
                className="cb-option flex w-full items-center gap-3 rounded-xl border border-amber-300/20 bg-amber-500/[0.07] p-3.5 text-left"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-200">
                  <ShieldCheck size={21} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-extrabold">
                    Admin Access
                  </span>
                  <span className="mt-1 block text-[9px] text-gray-300">
                    Secure administrator login
                  </span>
                </span>

                <ArrowRight size={17} />
              </button>

            </div>
          )}

          {/* EMAIL LOGIN FORM */}
          {mode === "email" && (
            <form
              onSubmit={handleEmailLogin}
              className="relative space-y-4"
            >

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold text-gray-200">
                  EMAIL ADDRESS
                </span>

                <div className="cb-input flex items-center gap-2 rounded-lg border px-3.5">
                  <Mail size={16} className="text-orange-200" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    className="w-full min-w-0 bg-transparent py-3 text-xs outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold text-gray-200">
                  PASSWORD
                </span>

                <div className="cb-input flex items-center rounded-lg border pr-3">
                  <LockKeyhole
                    size={16}
                    className="ml-3 text-orange-200"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full min-w-0 bg-transparent px-3 py-3 text-xs outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="text-gray-300"
                  >
                    {showPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </label>

              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-[10px] font-bold text-orange-200"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="cb-submit flex w-full items-center justify-center gap-2 rounded-lg py-3 text-[11px] font-extrabold disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />
                ) : (
                  <Play size={14} fill="currentColor" />
                )}
                {loading ? "PLEASE WAIT..." : "LOGIN TO CHITROBARI"}
              </button>

              <p className="text-center text-[10px] text-gray-300">
                New user?{" "}
                <Link
                  href="/register"
                  className="font-bold text-orange-200"
                >
                  Create Account
                </Link>
              </p>

              <button
                type="button"
                onClick={goBack}
                className="mx-auto flex items-center gap-1.5 py-2 text-[10px] text-gray-300"
              >
                <ArrowLeft size={13} />
                Back to Options
              </button>
            </form>
          )}

          {/* GUEST FORM */}
          {mode === "guest" && (
            <form
              onSubmit={handleGuestLogin}
              className="relative space-y-4"
            >

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold text-gray-200">
                  YOUR NAME
                </span>

                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  maxLength={40}
                  required
                  className="cb-input w-full rounded-lg border px-3.5 py-3 text-xs outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="cb-submit flex w-full items-center justify-center gap-2 rounded-lg py-3 text-[11px] font-extrabold disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Play size={14} fill="currentColor" />
                )}
                {loading ? "PLEASE WAIT..." : "CONTINUE AS GUEST"}
              </button>

              <button
                type="button"
                onClick={goBack}
                className="mx-auto flex items-center gap-1.5 py-2 text-[10px] text-gray-300"
              >
                <ArrowLeft size={13} />
                Back to Options
              </button>
            </form>
          )}

          {/* ADMIN FORM */}
          {mode === "admin" && (
            <form
              onSubmit={handleAdminLogin}
              className="relative space-y-4"
            >

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold text-gray-200">
                  ADMIN ID
                </span>

                <input
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Enter Admin ID"
                  autoComplete="username"
                  required
                  className="cb-input w-full rounded-lg border px-3.5 py-3 text-xs outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold text-gray-200">
                  PASSWORD
                </span>

                <div className="cb-input flex items-center rounded-lg border pr-3">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter Password"
                    autoComplete="current-password"
                    required
                    className="w-full min-w-0 bg-transparent px-3.5 py-3 text-xs outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="text-gray-300"
                  >
                    {showPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="cb-submit cb-admin-submit flex w-full items-center justify-center gap-2 rounded-lg py-3 text-[11px] font-extrabold disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <ShieldCheck size={15} />
                )}
                {loading ? "VERIFYING..." : "SECURE ADMIN LOGIN"}
              </button>

              <button
                type="button"
                onClick={goBack}
                className="mx-auto flex items-center gap-1.5 py-2 text-[10px] text-gray-300"
              >
                <ArrowLeft size={13} />
                Back to Options
              </button>
            </form>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2.5 text-center text-[10px] leading-5 text-red-200"
            >
              {error}
            </div>
          )}

        </section>

        {/* FOOTER */}
        <footer className="mt-6 text-center">
          <p className="text-[9px] font-bold tracking-[0.2em] text-gray-300">
            CHITROBARI ENTERTAINMENT
          </p>

          <p className="mt-2 text-[8px] text-gray-400">
            © {new Date().getFullYear()} ChitroBari. All rights reserved.
          </p>
        </footer>

      </div>

      {/* PAGE STYLES */}
      <style jsx global>{`
        .cb-login {
          isolation: isolate;
          background: #080403;
        }

        .cb-fire-background {
          position: fixed;
          inset: 0;
          z-index: -2;
          pointer-events: none;
          background-image: url("/chitrobari-fire-bg.png");
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;
          transform: scale(1.04);
          animation: cbFireMove 24s ease-in-out infinite alternate;
        }

        .cb-fire-overlay {
          position: fixed;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background:
            linear-gradient(
              180deg,
              rgba(0, 0, 0, 0.40),
              rgba(0, 0, 0, 0.64)
            );
        }

        .cb-brand-logo {
          border: 1px solid rgba(255, 170, 100, 0.40);
          background:
            linear-gradient(rgba(0,0,0,.15), rgba(0,0,0,.25)),
            url("/chitrobari-logo.png") center / contain no-repeat,
            rgba(20, 8, 5, 0.8);
          box-shadow:
            0 0 25px rgba(255, 75, 25, 0.22),
            inset 0 1px rgba(255,255,255,.15);
          animation: cbLogoFloat 5s ease-in-out infinite;
        }

        .cb-brand-title {
          text-shadow:
            0 0 18px rgba(255, 100, 40, 0.25),
            0 2px 12px rgba(0,0,0,.8);
        }

        .cb-panel {
          background: rgba(10, 6, 5, 0.88);
          box-shadow:
            0 24px 70px rgba(0,0,0,.65),
            0 0 25px rgba(255,65,25,.10),
            inset 0 1px rgba(255,255,255,.08);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          animation: cbPanelEnter 650ms ease both;
        }

        .cb-panel-light {
          position: absolute;
          top: 0;
          left: 12%;
          right: 12%;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,150,90,.8),
            transparent
          );
          box-shadow: 0 0 14px rgba(255,100,40,.4);
        }

        .cb-option {
          position: relative;
          overflow: hidden;
          transition:
            transform 200ms ease,
            border-color 200ms ease,
            background 200ms ease;
        }

        .cb-option:hover {
          transform: translateY(-2px);
          border-color: rgba(255,160,100,.55);
          background-color: rgba(255,100,40,.10);
        }

        .cb-input {
          border-color: rgba(255,255,255,.14);
          background: rgba(0,0,0,.38);
          color: white;
        }

        .cb-input:focus,
        .cb-input:focus-within {
          border-color: rgba(255,150,90,.65);
          box-shadow: 0 0 0 3px rgba(255,100,40,.10);
        }

        .cb-input::placeholder {
          color: #99918d;
        }

        .cb-submit {
          color: white;
          background: linear-gradient(
            105deg,
            #a52a12,
            #e65b22,
            #a52a12
          );
          box-shadow: 0 7px 24px rgba(190,55,20,.22);
          transition: filter 180ms ease, transform 180ms ease;
        }

        .cb-submit:hover:not(:disabled) {
          filter: brightness(1.12);
          transform: translateY(-1px);
        }

        .cb-admin-submit {
          color: #211006;
          background: linear-gradient(
            105deg,
            #e5a52e,
            #ffdc75,
            #e5a52e
          );
        }

        @keyframes cbFireMove {
          from {
            transform: scale(1.04);
            filter: brightness(.92);
          }
          to {
            transform: scale(1.08);
            filter: brightness(1.05);
          }
        }

        @keyframes cbLogoFloat {
          0%, 100% {
            transform: translateY(0);
            filter: drop-shadow(0 0 3px rgba(255,100,40,.15));
          }
          50% {
            transform: translateY(-4px);
            filter: drop-shadow(0 0 9px rgba(255,100,40,.35));
          }
        }

        @keyframes cbPanelEnter {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 380px) {
          .cb-panel {
            padding: 17px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-fire-background,
          .cb-brand-logo,
          .cb-panel {
            animation: none !important;
          }

          .cb-option,
          .cb-submit {
            transition: none !important;
          }
        }
      `}</style>

    </main>
  );
}
