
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
      setError("Enter a valid name.");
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

      if (!res.ok) throw new Error(data.error || "Guest login failed.");

      router.replace("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!adminId.trim() || !password) {
      setError("Enter Admin ID and Password.");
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

      if (!res.ok) throw new Error(data.error || "Invalid credentials.");

      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    setMode("choose");
    setError("");
    setPassword("");
  }

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#08070d] px-4 py-4 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-700/20 blur-[100px]" />
        <div className="absolute -bottom-32 right-0 h-72 w-72 rounded-full bg-fuchsia-700/10 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-[340px]">
        <header className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10">
            <Clapperboard size={24} className="text-violet-300" />
          </div>

          <h1 className="text-[25px] font-black tracking-[0.12em]">
            CHITRO<span className="text-violet-400">BARI</span>
          </h1>

          <p className="mt-1 text-[9px] tracking-[0.22em] text-gray-500">
            YOUR WORLD OF MOVIES & SERIES
          </p>
        </header>

        <section className="rounded-2xl border border-white/10 bg-[#13101b]/95 p-4 shadow-2xl">
          <div className="mb-5 text-center">
            <p className="text-[9px] font-bold tracking-[0.2em] text-violet-300">
              WELCOME TO CHITROBARI
            </p>

            <h2 className="mt-2 text-lg font-bold">
              {mode === "choose"
                ? "Login to Continue"
                : mode === "guest"
                ? "Guest Account"
                : "Admin Access"}
            </h2>
          </div>

          {mode === "choose" && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setMode("guest")}
                className="flex w-full items-center gap-3 rounded-xl border border-violet-400/20 bg-violet-500/[0.08] px-3 py-3 text-left transition hover:bg-violet-500/15"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                  <UserRound size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold">Guest Account</span>
                  <span className="mt-0.5 block text-[9px] text-gray-500">
                    Continue as a guest
                  </span>
                </span>
                <span className="text-sm text-violet-300">›</span>
              </button>

              <button
                type="button"
                onClick={() => setMode("admin")}
                className="flex w-full items-center gap-3 rounded-xl border border-amber-400/20 bg-amber-500/[0.06] px-3 py-3 text-left transition hover:bg-amber-500/10"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-300">
                  <ShieldCheck size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold">Admin Access</span>
                  <span className="mt-0.5 block text-[9px] text-gray-500">
                    Website administration
                  </span>
                </span>
                <span className="text-sm text-amber-300">›</span>
              </button>
            </div>
          )}

          {mode === "guest" && (
            <form onSubmit={handleGuestLogin} className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-semibold text-gray-300">
                  Your Name
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  maxLength={40}
                  required
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-xs outline-none focus:border-violet-400"
                />
              </label>

              <button
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-2.5 text-xs font-bold hover:bg-violet-500 disabled:opacity-50"
              >
                {loading && <LoaderCircle size={15} className="animate-spin" />}
                {loading ? "PLEASE WAIT..." : "CONTINUE AS GUEST"}
              </button>

              <button type="button" onClick={goBack} className="flex w-full items-center justify-center gap-1 py-1.5 text-[10px] text-gray-400 hover:text-white">
                <ArrowLeft size={12} /> Back
              </button>
            </form>
          )}

          {mode === "admin" && (
            <form onSubmit={handleAdminLogin} className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-semibold text-gray-300">
                  Admin ID
                </span>
                <input
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Enter Admin ID"
                  autoComplete="username"
                  required
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-xs outline-none focus:border-amber-400"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[10px] font-semibold text-gray-300">
                  Password
                </span>
                <div className="flex items-center rounded-lg border border-white/10 bg-black/30 pr-3 focus-within:border-amber-400">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter Password"
                    autoComplete="current-password"
                    required
                    className="w-full min-w-0 bg-transparent px-3 py-2.5 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="text-gray-400"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              <button
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 py-2.5 text-xs font-bold text-black hover:bg-amber-400 disabled:opacity-50"
              >
                {loading && <LoaderCircle size={15} className="animate-spin" />}
                {loading ? "VERIFYING..." : "ADMIN LOGIN"}
              </button>

              <button type="button" onClick={goBack} className="flex w-full items-center justify-center gap-1 py-1.5 text-[10px] text-gray-400 hover:text-white">
                <ArrowLeft size={12} /> Back
              </button>
            </form>
          )}

          {error && (
            <p role="alert" className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-center text-[10px] text-red-300">
              {error}
            </p>
          )}
        </section>

        <footer className="mt-4 text-center text-[8px] tracking-wider text-gray-600">
          CHITROBARI © {new Date().getFullYear()} • ALL RIGHTS RESERVED
        </footer>
      </div>
    </main>
  );
}
