
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Clapperboard,
  UserRound,
  ShieldCheck,
  ArrowLeft,
  Eye,
  EyeOff,
  LoaderCircle,
  Sparkles,
  Film,
  Play,
  LockKeyhole,
  ChevronRight,
} from "lucide-react";

type LoginMode = "choose" | "guest" | "admin";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<LoginMode>("choose");
  const [name, setName] = useState("");
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGuestLogin(e: FormEvent<HTMLFormElement>) {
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Guest login failed.");
      }

      router.replace("/home");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminLogin(e: FormEvent<HTMLFormElement>) {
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: adminId.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Invalid Admin credentials.");
      }

      router.replace("/admin");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    setMode("choose");
    setError("");
    setPassword("");
    setName("");
    setAdminId("");
  }

  return (
    <main className="cb-login relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 py-7 text-white">

      {/* CINEMATIC BACKGROUND */}
      <div className="cb-scene pointer-events-none absolute inset-0">
        <div className="cb-grid absolute inset-0" />

        <div className="cb-orb cb-orb-one" />
        <div className="cb-orb cb-orb-two" />
        <div className="cb-orb cb-orb-three" />

        <div className="cb-beam cb-beam-one" />
        <div className="cb-beam cb-beam-two" />

        <div className="cb-vignette absolute inset-0" />

        <div className="cb-film-grain absolute inset-0" />

        <div className="cb-background-mark">
          <Film size={210} strokeWidth={0.45} />
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 mx-auto w-full max-w-[390px]">

        {/* BRAND */}
        <header className="mb-7 text-center">
          <div className="cb-brand-icon relative mx-auto mb-4 flex h-[58px] w-[58px] items-center justify-center rounded-2xl">
            <div className="absolute inset-0 rounded-2xl bg-violet-500/20 blur-xl" />
            <Clapperboard
              size={29}
              strokeWidth={1.7}
              className="relative z-10 text-violet-200"
            />
            <span className="absolute -right-1 -top-1 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-[#171126] bg-violet-500">
              <Sparkles size={11} />
            </span>
          </div>

          <h1 className="cb-brand-title text-[29px] font-black tracking-[0.13em]">
            CHITRO<span className="text-violet-400">BARI</span>
          </h1>

          <p className="mt-2 text-[9px] font-semibold tracking-[0.28em] text-gray-400">
            YOUR CINEMATIC UNIVERSE
          </p>

          <div className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.035] px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_9px_#34d399]" />
            <span className="text-[8px] font-bold tracking-[0.18em] text-gray-300">
              ENTER THE EXPERIENCE
            </span>
          </div>
        </header>

        {/* LOGIN GLASS PANEL */}
        <section className="cb-panel relative overflow-hidden rounded-[23px] border border-white/[0.12] p-5 sm:p-6">

          <div className="cb-panel-topline absolute left-8 right-8 top-0 h-px" />

          <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-violet-600/[0.12] blur-[70px]" />

          {/* PANEL HEADING */}
          <div className="relative mb-6 text-center">
            <p className="text-[9px] font-bold tracking-[0.25em] text-violet-300">
              {mode === "choose"
                ? "WELCOME TO CHITROBARI"
                : mode === "guest"
                ? "PERSONAL ACCESS"
                : "SECURE ADMIN AREA"}
            </p>

            <h2 className="mt-2 text-[21px] font-extrabold tracking-tight">
              {mode === "choose"
                ? "Choose Your Access"
                : mode === "guest"
                ? "Guest Account"
                : "Admin Access"}
            </h2>

            <p className="mt-1 text-[10px] text-gray-400">
              {mode === "choose"
                ? "Select how you want to enter"
                : mode === "guest"
                ? "Create or continue your guest profile"
                : "Sign in with your administrator credentials"}
            </p>
          </div>

          {/* CHOICE SCREEN */}
          {mode === "choose" && (
            <>
              <div className="relative space-y-3">

                {/* GUEST BUTTON */}
                <button
                  type="button"
                  onClick={() => {
                    setMode("guest");
                    setError("");
                  }}
                  className="cb-access-card cb-guest-card group flex w-full items-center gap-3 rounded-xl border px-3.5 py-3.5 text-left"
                >
                  <span className="cb-access-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <UserRound size={20} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-extrabold tracking-wide">
                      Guest Account
                    </span>
                    <span className="mt-1 block text-[9px] text-gray-400">
                      Explore as a guest
                    </span>
                  </span>

                  <ChevronRight
                    size={17}
                    className="text-violet-300 transition-transform group-hover:translate-x-1"
                  />
                </button>

                {/* ADMIN BUTTON */}
                <button
                  type="button"
                  onClick={() => {
                    setMode("admin");
                    setError("");
                  }}
                  className="cb-access-card cb-admin-card group flex w-full items-center gap-3 rounded-xl border px-3.5 py-3.5 text-left"
                >
                  <span className="cb-access-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <ShieldCheck size={20} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-extrabold tracking-wide">
                      Admin Access
                    </span>
                    <span className="mt-1 block text-[9px] text-gray-400">
                      Secure administrator login
                    </span>
                  </span>

                  <ChevronRight
                    size={17}
                    className="text-amber-300 transition-transform group-hover:translate-x-1"
                  />
                </button>
              </div>

              {/* BILINGUAL LOGIN NOTICE */}
              <div className="cb-notice mt-5 rounded-xl border border-white/[0.09] px-3.5 py-3">
                <div className="mb-2 flex items-center gap-2">
                  <LockKeyhole size={13} className="text-violet-300" />
                  <span className="text-[9px] font-extrabold tracking-[0.16em] text-violet-200">
                    LOGIN GUIDE / লগইন নির্দেশিকা
                  </span>
                </div>

                <p className="text-[10px] leading-[1.75] text-gray-300">
                  <span className="font-bold text-white">English:</span>{" "}
                  Choose Guest Account to enter with your name. Choose Admin
                  Access to sign in using your Admin ID and Password.
                </p>

                <div className="my-2 border-t border-white/[0.07]" />

                <p className="text-[10px] leading-[1.85] text-gray-300">
                  <span className="font-bold text-white">বাংলা:</span>{" "}
                  আপনার নাম দিয়ে প্রবেশ করতে Guest Account নির্বাচন করুন।
                  Admin ID ও Password দিয়ে প্রবেশ করতে Admin Access নির্বাচন করুন।
                </p>
              </div>
            </>
          )}

          {/* GUEST FORM */}
          {mode === "guest" && (
            <form onSubmit={handleGuestLogin} className="relative space-y-4">

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold text-gray-300">
                  YOUR NAME / আপনার নাম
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
                className="cb-submit cb-submit-guest flex w-full items-center justify-center gap-2 rounded-lg py-3 text-[11px] font-extrabold tracking-[0.08em] disabled:cursor-not-allowed disabled:opacity-50"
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
                className="mx-auto flex items-center gap-1.5 py-2 text-[10px] font-semibold text-gray-400 transition hover:text-white"
              >
                <ArrowLeft size={13} />
                Back to Login
              </button>
            </form>
          )}

          {/* ADMIN FORM */}
          {mode === "admin" && (
            <form onSubmit={handleAdminLogin} className="relative space-y-4">

              <label className="block">
                <span className="mb-2 block text-[10px] font-bold text-gray-300">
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
                <span className="mb-2 block text-[10px] font-bold text-gray-300">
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
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label="Toggle password visibility"
                    className="text-gray-400 transition hover:text-white"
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
                className="cb-submit cb-submit-admin flex w-full items-center justify-center gap-2 rounded-lg py-3 text-[11px] font-extrabold tracking-[0.08em] disabled:cursor-not-allowed disabled:opacity-50"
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
                className="mx-auto flex items-center gap-1.5 py-2 text-[10px] font-semibold text-gray-400 transition hover:text-white"
              >
                <ArrowLeft size={13} />
                Back to Login
              </button>
            </form>
          )}

          {/* ERROR */}
          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-500/20 bg-red-500/[0.08] px-3 py-2.5 text-center text-[10px] leading-5 text-red-300"
            >
              {error}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-6 text-center">
          <div className="flex items-center justify-center gap-2 text-[8px] font-bold tracking-[0.2em] text-gray-500">
            <span className="h-px w-7 bg-white/10" />
            CHITROBARI ENTERTAINMENT
            <span className="h-px w-7 bg-white/10" />
          </div>

          <p className="mt-2 text-[8px] text-gray-600">
            © {new Date().getFullYear()} ChitroBari. All rights reserved.
          </p>
        </footer>
      </div>

      {/* CINEMATIC STYLES */}
      <style jsx global>{`
        .cb-login {
          isolation: isolate;
          background:
            radial-gradient(ellipse at 50% 0%, #21133e 0%, transparent 48%),
            radial-gradient(ellipse at 0% 100%, #17102a 0%, transparent 45%),
            #07070d;
        }

        .cb-scene {
          perspective: 900px;
          transform-style: preserve-3d;
        }

        .cb-grid {
          opacity: 0.16;
          background-image:
            linear-gradient(rgba(167, 139, 250, 0.13) 1px, transparent 1px),
            linear-gradient(90deg, rgba(167, 139, 250, 0.13) 1px, transparent 1px);
          background-size: 48px 48px;
          transform: perspective(500px) rotateX(62deg) scale(1.8);
          transform-origin: center bottom;
          mask-image: linear-gradient(to bottom, transparent 5%, black 100%);
          animation: cbGridMove 18s linear infinite;
        }

        .cb-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(75px);
          transform: translateZ(-80px);
          animation: cbOrbFloat 12s ease-in-out infinite alternate;
        }

        .cb-orb-one {
          width: 260px;
          height: 260px;
          top: 8%;
          left: -100px;
          background: rgba(124, 58, 237, 0.22);
        }

        .cb-orb-two {
          width: 300px;
          height: 300px;
          right: -120px;
          bottom: 8%;
          background: rgba(91, 33, 182, 0.20);
          animation-delay: -5s;
        }

        .cb-orb-three {
          width: 150px;
          height: 150px;
          left: 50%;
          top: 45%;
          background: rgba(192, 132, 252, 0.12);
          animation-delay: -3s;
        }

        .cb-beam {
          position: absolute;
          width: 1px;
          height: 65%;
          top: 10%;
          opacity: 0.25;
          background: linear-gradient(transparent, #a78bfa, transparent);
          transform: rotate(35deg);
          filter: blur(1px);
        }

        .cb-beam-one {
          left: 14%;
          animation: cbBeam 8s ease-in-out infinite alternate;
        }

        .cb-beam-two {
          right: 15%;
          transform: rotate(-35deg);
          animation: cbBeam 10s ease-in-out infinite alternate-reverse;
        }

        .cb-vignette {
          background: radial-gradient(ellipse, transparent 25%, rgba(0,0,0,0.65) 100%);
        }

        .cb-film-grain {
          opacity: 0.035;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E");
        }

        .cb-background-mark {
          position: absolute;
          right: -65px;
          top: 50%;
          color: rgba(167, 139, 250, 0.035);
          transform: translateY(-50%) rotate(-18deg);
        }

        .cb-brand-icon {
          border: 1px solid rgba(196, 181, 253, 0.24);
          background: linear-gradient(145deg, rgba(139, 92, 246, 0.22), rgba(40, 20, 70, 0.65));
          box-shadow:
            0 12px 35px rgba(109, 40, 217, 0.20),
            inset 0 1px rgba(255,255,255,0.15);
          animation: cbBrandFloat 4s ease-in-out infinite;
        }

        .cb-brand-title {
          text-shadow: 0 0 28px rgba(167, 139, 250, 0.22);
        }

        .cb-panel {
          background: linear-gradient(145deg, rgba(28, 23, 40, 0.94), rgba(13, 12, 21, 0.96));
          box-shadow:
            0 28px 80px rgba(0,0,0,0.55),
            0 0 45px rgba(109,40,217,0.10),
            inset 0 1px rgba(255,255,255,0.09);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          animation: cbPanelEnter 750ms cubic-bezier(.2,.8,.2,1) both;
        }

        .cb-panel-topline {
          background: linear-gradient(90deg, transparent, #a78bfa, #e9d5ff, transparent);
          box-shadow: 0 0 15px rgba(167,139,250,.5);
        }

        .cb-access-card {
          position: relative;
          overflow: hidden;
          transition: transform 220ms ease, border-color 220ms ease, background 220ms ease, box-shadow 220ms ease;
          box-shadow: inset 0 1px rgba(255,255,255,0.035);
        }

        .cb-access-card::after {
          content: "";
          position: absolute;
          top: -100%;
          left: -60%;
          width: 35%;
          height: 300%;
          transform: rotate(28deg);
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.09), transparent);
          transition: left 550ms ease;
        }

        .cb-access-card:hover::after {
          left: 130%;
        }

        .cb-access-card:hover {
          transform: translateY(-2px);
        }

        .cb-guest-card {
          border-color: rgba(167,139,250,.22);
          background: linear-gradient(110deg, rgba(124,58,237,.13), rgba(255,255,255,.025));
        }

        .cb-guest-card:hover {
          border-color: rgba(167,139,250,.65);
          box-shadow: 0 8px 28px rgba(109,40,217,.14);
        }

        .cb-admin-card {
          border-color: rgba(251,191,36,.18);
          background: linear-gradient(110deg, rgba(180,120,20,.10), rgba(255,255,255,.025));
        }

        .cb-admin-card:hover {
          border-color: rgba(251,191,36,.55);
          box-shadow: 0 8px 28px rgba(180,120,20,.10);
        }

        .cb-guest-card .cb-access-icon {
          color: #c4b5fd;
          background: rgba(139,92,246,.15);
          border: 1px solid rgba(167,139,250,.18);
        }

        .cb-admin-card .cb-access-icon {
          color: #fcd34d;
          background: rgba(245,158,11,.10);
          border: 1px solid rgba(251,191,36,.15);
        }

        .cb-notice {
          background: linear-gradient(120deg, rgba(139,92,246,.07), rgba(255,255,255,.018));
          box-shadow: inset 0 1px rgba(255,255,255,.035);
        }

        .cb-input {
          border-color: rgba(255,255,255,.11);
          background: rgba(0,0,0,.30);
          color: white;
          transition: border-color 180ms ease, box-shadow 180ms ease;
        }

        .cb-input:focus,
        .cb-input:focus-within {
          border-color: rgba(167,139,250,.65);
          box-shadow: 0 0 0 3px rgba(139,92,246,.10);
        }

        .cb-input::placeholder {
          color: #777383;
        }

        .cb-submit {
          transition: transform 180ms ease, filter 180ms ease, box-shadow 180ms ease;
        }

        .cb-submit:hover:not(:disabled) {
          transform: translateY(-1px);
          filter: brightness(1.1);
        }

        .cb-submit:active:not(:disabled) {
          transform: translateY(1px) scale(.99);
        }

        .cb-submit-guest {
          color: white;
          background: linear-gradient(105deg, #6d28d9, #8b5cf6, #6d28d9);
          background-size: 200% 100%;
          box-shadow: 0 8px 25px rgba(109,40,217,.24);
        }

        .cb-submit-admin {
          color: #17100a;
          background: linear-gradient(105deg, #f59e0b, #fcd34d, #f59e0b);
          background-size: 200% 100%;
          box-shadow: 0 8px 25px rgba(245,158,11,.17);
        }

        @keyframes cbGridMove {
          from { background-position: 0 0; }
          to { background-position: 0 48px; }
        }

        @keyframes cbOrbFloat {
          from { transform: translate3d(0, -12px, -80px) scale(.95); }
          to { transform: translate3d(18px, 18px, -80px) scale(1.08); }
        }

        @keyframes cbBeam {
          from { opacity: .08; }
          to { opacity: .35; }
        }

        @keyframes cbBrandFloat {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-5px) rotate(2deg); }
        }

        @keyframes cbPanelEnter {
          from { opacity: 0; transform: translateY(18px) scale(.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 380px) {
          .cb-panel {
            padding: 17px;
          }

          .cb-brand-title {
            font-size: 26px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-grid,
          .cb-orb,
          .cb-beam,
          .cb-brand-icon,
          .cb-panel {
            animation: none !important;
          }

          .cb-access-card,
          .cb-submit {
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
