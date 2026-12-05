
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Clapperboard,
  Film,
  ShieldCheck,
  UserRound,
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Sparkles,
  Play,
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

  async function handleGuestLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter a name with at least 2 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/account/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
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

  async function handleAdminLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!adminId.trim() || !password) {
      setError("Enter your Admin ID and Password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/account/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: adminId.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Admin login failed.");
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

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#07060c] px-4 py-5 text-white">
      {/* Cinematic background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-violet-700/20 blur-[110px]" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-fuchsia-700/15 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[430px]">
        {/* Brand */}
        <header className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/25 bg-violet-500/15 shadow-[0_0_35px_rgba(139,92,246,.22)]">
            <Clapperboard size={32} className="text-violet-200" />
          </div>

          <h1 className="text-3xl font-black tracking-[0.16em]">
            CHITRO<span className="text-violet-400">BARI</span>
          </h1>

          <p className="mt-2 text-[10px] font-bold tracking-[0.25em] text-gray-500">
            YOUR WORLD OF MOVIES & SERIES
          </p>
        </header>

        {/* Login card */}
        <section className="overflow-hidden rounded-[26px] border border-white/10 bg-[#100d19]/95 shadow-[0_25px_90px_rgba(0,0,0,.6)] backdrop-blur-xl">
          <div className="h-1 bg-gradient-to-r from-violet-600 via-fuchsia-400 to-violet-600" />

          <div className="p-5 sm:p-7">
            <div className="mb-6 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[9px] font-black tracking-wider text-violet-200">
                <Sparkles size={12} />
                WELCOME TO CHITROBARI
              </div>

              <h2 className="text-2xl font-black">
                {mode === "choose"
                  ? "Choose Your Access"
                  : mode === "guest"
                  ? "Guest Account"
                  : "Admin Access"}
              </h2>

              <p className="mt-2 text-xs text-gray-400">
                {mode === "choose"
                  ? "Enter your entertainment world."
                  : mode === "guest"
                  ? "Create or continue your personal profile."
                  : "Sign in to your administrator account."}
              </p>
            </div>

            {mode === "choose" && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setMode("guest");
                    setError("");
                  }}
                  className="group flex w-full items-center gap-4 rounded-2xl border border-violet-400/20 bg-violet-500/[0.08] p-4 text-left transition hover:border-violet-300/50 hover:bg-violet-500/[0.15]"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200">
                    <UserRound size={25} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold">
                      Guest Account
                    </span>
                    <span className="mt-1 block text-[10px] text-gray-400">
                      Your own profile, watchlist and history
                    </span>
                  </span>

                  <ArrowRight size={19} className="text-violet-300 transition group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode("admin");
                    setError("");
                  }}
                  className="group flex w-full items-center gap-4 rounded-2xl border border-amber-400/20 bg-amber-500/[0.06] p-4 text-left transition hover:border-amber-300/50 hover:bg-amber-500/[0.12]"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                    <ShieldCheck size={25} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold">
                      Admin Access
                    </span>
                    <span className="mt-1 block text-[10px] text-gray-400">
                      Secure website management
                    </span>
                  </span>

                  <ArrowRight size={19} className="text-amber-300 transition group-hover:translate-x-1" />
                </button>

                <div className="mt-5 flex items-center justify-center gap-2 text-[9px] font-bold tracking-wider text-gray-600">
                  <Film size={13} />
                  MOVIES • SERIES • ENTERTAINMENT
                </div>
              </div>
            )}

            {mode === "guest" && (
              <form onSubmit={handleGuestLogin} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-gray-300">
                    Your Profile Name
                  </span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={40}
                    autoComplete="name"
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-400"
                    required
                  />
                </label>

                <p className="text-[10px] leading-5 text-gray-500">
                  Your Guest ID will be created automatically. Keep your
                  recovery details safe when they are provided.
                </p>

                <button
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-black transition hover:bg-violet-500 disabled:opacity-60"
                >
                  {loading ? (
                    <LoaderCircle className="animate-spin" size={18} />
                  ) : (
                    <Play size={17} fill="currentColor" />
                  )}
                  {loading ? "CREATING PROFILE..." : "CONTINUE AS GUEST"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode("choose");
                    setError("");
                  }}
                  className="w-full py-2 text-xs font-bold text-gray-400 transition hover:text-white"
                >
                  ← Back
                </button>
              </form>
            )}

            {mode === "admin" && (
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-gray-300">
                    Admin ID
                  </span>
                  <input
                    value={adminId}
                    onChange={(event) => setAdminId(event.target.value)}
                    autoComplete="username"
                    placeholder="Enter Admin ID"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-amber-400"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-gray-300">
                    Password
                  </span>

                  <div className="flex items-center rounded-xl border border-white/10 bg-black/30 pr-3 transition focus-within:border-amber-400">
                    <input
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter Admin Password"
                      className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-600"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="text-gray-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </label>

                <button
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 text-sm font-black text-black transition hover:bg-amber-400 disabled:opacity-60"
                >
                  {loading ? (
                    <LoaderCircle className="animate-spin" size={18} />
                  ) : (
                    <ShieldCheck size={18} />
                  )}
                  {loading ? "VERIFYING..." : "ADMIN LOGIN"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode("choose");
                    setError("");
                    setPassword("");
                  }}
                  className="w-full py-2 text-xs font-bold text-gray-400 transition hover:text-white"
                >
                  ← Back
                </button>
              </form>
            )}

            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-3 text-center text-xs text-red-300">
                {error}
              </p>
            )}
          </div>
        </section>

        <footer className="mt-5 text-center text-[9px] font-semibold tracking-wider text-gray-600">
          CHITROBARI © {new Date().getFullYear()} • ALL RIGHTS RESERVED
        </footer>
      </div>
    </main>
  );
}
