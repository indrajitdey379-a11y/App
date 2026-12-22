
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Film,
  User,
  Mail,
  LockKeyhole,
  UserPlus,
  Chrome,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getCapacitorAuthToken,
  isNativePlatform,
} from "better-auth-capacitor/client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password.length > 128) {
      setError("Password cannot exceed 128 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: "/home",
      });

      if (result.error) {
        setError(result.error.message || "Account creation failed.");
        return;
      }

      router.push("/home");
      router.refresh();
    } catch (err) {
      console.error("Registration error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleRegister() {
    setError("");
    setGoogleLoading(true);

    try {
      if (isNativePlatform()) {
        const tokenBefore = await getCapacitorAuthToken({
          storagePrefix: "better-auth",
        });

        void authClient.signIn.social({
          provider: "google",
          callbackURL: "/auth/callback",
        });

        let attempts = 0;

        const poll = window.setInterval(async () => {
          attempts++;

          try {
            const token = await getCapacitorAuthToken({
              storagePrefix: "better-auth",
            });

            if (token && token !== tokenBefore) {
              window.clearInterval(poll);
              window.location.href = "/home";
              return;
            }

            if (attempts >= 120) {
              window.clearInterval(poll);
              setGoogleLoading(false);
              setError(
                "Google Registration সম্পন্ন হয়নি। আবার চেষ্টা করুন।"
              );
            }
          } catch (error) {
            window.clearInterval(poll);
            console.error("Native Google registration error:", error);
            setGoogleLoading(false);
            setError("Google Registration-এ সমস্যা হয়েছে।");
          }
        }, 500);

        return;
      }

      // Normal Website Google Registration
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/home",
      });

      if (result.error) {
        setError(
          result.error.message || "Google registration failed."
        );
        setGoogleLoading(false);
      }
    } catch (err) {
      console.error("Google registration error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Google registration could not start."
      );

      setGoogleLoading(false);
    }
  }

  return (
    <main className="cb-register relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden px-3 py-7 text-white sm:px-5">

      <div className="cb-register-bg" />
      <div className="cb-register-overlay" />

      <div className="cb-register-stars" />
      <div className="cb-register-glow cb-glow-one" />
      <div className="cb-register-glow cb-glow-two" />

      <section className="cb-register-card relative z-10 w-full max-w-[460px] overflow-hidden rounded-[26px] border border-violet-200/25 p-5 shadow-2xl backdrop-blur-2xl sm:p-8">

        <div className="cb-register-card-glow" />

        <div className="relative z-10">

          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-gray-300 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            BACK TO LOGIN
          </Link>

          <div className="mb-5 text-center">

            <div className="cb-register-icon mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
              <Film size={29} className="text-violet-100" />
            </div>

            <h1 className="cb-register-title text-3xl font-black tracking-wider">
              CHITROBARI
            </h1>

            <p className="mt-2 text-[10px] font-bold tracking-[.2em] text-gray-300">
              CREATE YOUR ACCOUNT
            </p>

            <h2 className="mt-5 text-2xl font-black">
              Join ChitroBari
            </h2>

            <p className="mt-1 text-xs text-gray-300">
              Create your account and enjoy your entertainment.
            </p>
          </div>

          {/* GOOGLE SIGN UP */}
          <button
            type="button"
            onClick={handleGoogleRegister}
            disabled={googleLoading || loading}
            className="cb-register-button mb-5 flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-sm font-bold transition hover:border-violet-300/60 hover:bg-white/10 disabled:opacity-60"
          >
            {googleLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-400 border-t-white" />
            ) : (
              <Chrome size={19} />
            )}
            Continue with Google
          </button>

          <div className="mb-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/15" />

            <span className="text-[10px] font-bold text-gray-400">
              OR REGISTER WITH EMAIL
            </span>

            <div className="h-px flex-1 bg-white/15" />
          </div>

          <form onSubmit={handleRegister} className="space-y-4">

            {/* NAME */}
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-xs font-bold text-gray-100"
              >
                Full Name
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-black/35 px-3.5 focus-within:border-violet-300">
                <User size={17} className="text-gray-300" />

                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your full name"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold text-gray-100"
              >
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-black/35 px-3.5 focus-within:border-violet-300">
                <Mail size={17} className="text-gray-300" />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your email"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold text-gray-100"
              >
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-black/35 px-3.5 focus-within:border-violet-300">
                <LockKeyhole size={17} className="text-gray-300" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="At least 8 characters"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="text-gray-300 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-bold text-gray-100"
              >
                Confirm Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-black/35 px-3.5 focus-within:border-violet-300">
                <LockKeyhole size={17} className="text-gray-300" />

                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter password again"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle confirm password visibility"
                  className="text-gray-300 hover:text-white"
                >
                  {showConfirm ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-300/25 bg-red-500/15 p-3 text-xs leading-5 text-red-100"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="cb-register-submit flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3.5 text-sm font-black shadow-lg shadow-violet-900/40 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <UserPlus size={18} />
              )}

              {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-gray-300">
            Already have an account?{" "}
            <Link
              href="/"
              className="font-black text-violet-200 hover:text-white"
            >
              Login
            </Link>
          </p>

          <p className="mt-5 text-center text-[9px] leading-5 text-gray-400">
            By creating an account, you agree to use ChitroBari responsibly.
          </p>
        </div>
      </section>

      <style jsx global>{`
        .cb-register {
          background: #080511;
        }

        .cb-register-bg {
          position: fixed;
          inset: 0;
          z-index: -3;
          background-image: url("/chitrobari-fire-bg.png");
          background-position: center;
          background-size: cover;
          animation: registerBgMove 28s ease-in-out infinite alternate;
        }

        .cb-register-overlay {
          position: fixed;
          inset: 0;
          z-index: -2;
          background: linear-gradient(
            120deg,
            rgba(5,3,12,.82),
            rgba(15,5,28,.60),
            rgba(4,3,10,.85)
          );
        }

        .cb-register-stars {
          position: fixed;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: .35;
          background-image:
            radial-gradient(2px 2px at 20% 30%, #e9d5ff 50%, transparent),
            radial-gradient(2px 2px at 70% 20%, #fff 50%, transparent),
            radial-gradient(2px 2px at 80% 65%, #c4b5fd 50%, transparent);
          background-size: 190px 190px;
          animation: registerStars 36s linear infinite;
        }

        .cb-register-glow {
          position: fixed;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          filter: blur(90px);
          opacity: .2;
          pointer-events: none;
          animation: registerFloat 13s ease-in-out infinite alternate;
        }

        .cb-glow-one {
          top: -130px;
          left: -100px;
          background: #7c3aed;
        }

        .cb-glow-two {
          right: -130px;
          bottom: -140px;
          background: #c026d3;
          animation-direction: alternate-reverse;
        }

        .cb-register-card {
          background: linear-gradient(
            145deg,
            rgba(24,13,42,.88),
            rgba(8,7,17,.91)
          );
        }

        .cb-register-card-glow {
          position: absolute;
          top: -100px;
          left: 25%;
          width: 250px;
          height: 200px;
          border-radius: 50%;
          background: rgba(139,92,246,.2);
          filter: blur(65px);
          pointer-events: none;
        }

        .cb-register-icon {
          border: 1px solid rgba(221,214,254,.35);
          background: linear-gradient(
            145deg,
            rgba(139,92,246,.35),
            rgba(40,20,70,.65)
          );
          box-shadow: 0 0 35px rgba(139,92,246,.35);
          animation: registerIconFloat 4s ease-in-out infinite;
        }

        .cb-register-title {
          background: linear-gradient(
            100deg,
            #ddd6fe,
            #e879f9,
            #818cf8,
            #c4b5fd
          );
          background-size: 250% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: registerTitle 7s linear infinite;
        }

        .cb-register-submit {
          transition: transform .2s ease, filter .2s ease;
        }

        .cb-register-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          filter: brightness(1.12);
        }

        @keyframes registerBgMove {
          from { transform: scale(1.04); }
          to { transform: scale(1.12) translate3d(-1%,1%,0); }
        }

        @keyframes registerStars {
          to { background-position: 190px 190px; }
        }

        @keyframes registerFloat {
          from { transform: translate3d(-12px,0,0) scale(.92); }
          to { transform: translate3d(24px,-18px,0) scale(1.12); }
        }

        @keyframes registerIconFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes registerTitle {
          to { background-position: 250% center; }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-register *,
          .cb-register *::before,
          .cb-register *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
