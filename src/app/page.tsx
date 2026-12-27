
"use client";

import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Clapperboard,
  Loader2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getCapacitorAuthToken,
  isNativePlatform,
} from "better-auth-capacitor/client";
import NativeGuestLogin from "@/components/auth/NativeGuestLogin";

type LoginMode = "choose" | "email" | "admin";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<LoginMode>("choose");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nativeStatus, setNativeStatus] = useState("Checking...");

  useEffect(() => {
    const native = isNativePlatform();
    setNativeStatus(native ? "NATIVE: TRUE" : "NATIVE: FALSE");
  }, []);

  const clearError = () => setError("");

  async function handleGoogleLogin() {
    try {
      setLoading(true);
      clearError();

      if (isNativePlatform()) {
        const tokenBefore = await getCapacitorAuthToken({
          storagePrefix: "better-auth",
        });

        let attempts = 0;
        let poll: number | undefined;

        void authClient.signIn.social({
          provider: "google",
          callbackURL: "/auth/callback",
        }).catch((err: unknown) => {
          if (poll !== undefined) window.clearInterval(poll);
          console.error("Native Google login error:", err);
          setLoading(false);
          setError("Google Login শুরু করা যাচ্ছে না।");
        });

        poll = window.setInterval(async () => {
          attempts++;

          try {
            const token = await getCapacitorAuthToken({
              storagePrefix: "better-auth",
            });

            if (token && token !== tokenBefore) {
              if (poll !== undefined) window.clearInterval(poll);
              router.push("/home");
              return;
            }

            if (attempts >= 120) {
              if (poll !== undefined) window.clearInterval(poll);
              setLoading(false);
              setError("Google Login সম্পন্ন হয়নি। আবার চেষ্টা করুন।");
            }
          } catch (err) {
            if (poll !== undefined) window.clearInterval(poll);
            console.error("Native Google login error:", err);
            setLoading(false);
            setError("Google Login-এ সমস্যা হয়েছে।");
          }
        }, 500);

        return;
      }

      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/home",
      });

    } catch (err) {
      console.error("Google login error:", err);
      setError("Google Login করা যাচ্ছে না। আবার চেষ্টা করুন।");
      setLoading(false);
    }
  }

  async function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError("Email এবং Password দুটোই লিখুন।");
      return;
    }

    try {
      setLoading(true);
      clearError();

      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/home",
      });

      if (result.error) {
        setError(
          result.error.message || "Email অথবা Password সঠিক নয়।"
        );
        setLoading(false);
        return;
      }

      router.push("/home");
      router.refresh();
    } catch (err) {
      console.error("Email login error:", err);
      setError("Login ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
      setLoading(false);
    }
  }

  async function handleAdminLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!adminUsername.trim() || !adminPassword) {
      setError("Admin Username এবং Password লিখুন।");
      return;
    }

    try {
      setLoading(true);
      clearError();

      const response = await fetch("/api/account/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: adminUsername.trim(),
          password: adminPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Admin Login ব্যর্থ হয়েছে।");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      console.error("Admin login error:", err);
      setError("Server-এর সঙ্গে যোগাযোগ করা যাচ্ছে না।");
      setLoading(false);
    }
  }

  function backToChoose() {
    setMode("choose");
    clearError();
    setPassword("");
    setAdminPassword("");
  }
  if (isNativePlatform()) {
  return <NativeGuestLogin />;
  }
  return (
    <main className="cb-login">
      <div className="cb-background" />
      <div className="cb-overlay" />

      <div className="cb-stars">
        {Array.from({ length: 35 }).map((_, index) => (
          <span
            key={index}
            className="cb-star"
            style={{
              left: `${(index * 37) % 100}%`,
              top: `${(index * 19) % 100}%`,
              animationDelay: `${(index % 7) * 0.6}s`,
            }}
          />
        ))}
      </div>

      <section className="cb-content">
        <p
          style={{
            color: "yellow",
            textAlign: "center",
            fontWeight: "bold",
            marginBottom: "12px",
          }}
        >
          {nativeStatus}
        </p>

        <div className="cb-brand">
          <div className="cb-logo">
            <Image
              src="/chitrobari-logo.png"
              alt="ChitroBari Logo"
              width={300}
              height={120}
              priority
              className="cb-logo-image"
            />
          </div>

          <p className="cb-tagline">
            ENTER YOUR CINEMATIC UNIVERSE
          </p>

          <div className="cb-brand-line">
            <span />
            <Clapperboard size={15} />
            <span />
          </div>
        </div>

        <div className="cb-panel">
          {mode === "choose" && (
            <>
              <div className="cb-heading">
                <h1>WELCOME TO CHITROBARI</h1>
                <p>Choose how you want to continue</p>
              </div>

              <div className="cb-options">
                <button
                  type="button"
                  className="cb-google-button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="cb-spin" size={20} />
                  ) : (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 48 48"
                      aria-hidden="true"
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.73 6C44.44 38.05 46.98 31.9 46.98 24.55Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                      />
                    </svg>
                  )}

                  <span>Continue with Google</span>
                  <ArrowRight size={18} />
                </button>

                <button
                  type="button"
                  className="cb-secondary-button"
                  onClick={() => {
                    setMode("email");
                    clearError();
                  }}
                  disabled={loading}
                >
                  <Mail size={20} />
                  <span>Email & Password</span>
                  <ArrowRight size={18} />
                </button>

                <Link
                  href="/register"
                  className="cb-secondary-button"
                >
                  <User size={20} />
                  <span>Create New Account</span>
                  <ArrowRight size={18} />
                </Link>
              </div>

              <div className="cb-divider">
                <span />
                <p>OR</p>
                <span />
              </div>

              <button
                type="button"
                className="cb-admin-button"
                onClick={() => {
                  setMode("admin");
                  clearError();
                }}
              >
                <ShieldCheck size={19} />
                <span>ADMIN ACCESS</span>
              </button>

              <p className="cb-bottom-note">
                Your entertainment journey starts here.
              </p>
            </>
          )}

          {mode === "email" && (
            <>
              <div className="cb-heading">
                <h1>EMAIL LOGIN</h1>
                <p>Sign in to your ChitroBari account</p>
              </div>

              <form onSubmit={handleEmailLogin} className="cb-form">
                <label htmlFor="login-email">Email Address</label>

                <div className="cb-input-wrap">
                  <Mail size={19} />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearError();
                    }}
                    autoComplete="email"
                    required
                  />
                </div>

                <label htmlFor="login-password">Password</label>

                <div className="cb-input-wrap">
                  <Lock size={19} />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      clearError();
                    }}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="cb-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <div className="cb-forgot">
                  <Link href="/forgot-password">
                    Forgot Password?
                  </Link>
                </div>

                {error && <p className="cb-error">{error}</p>}

                <button
                  type="submit"
                  className="cb-submit-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="cb-spin" size={19} />
                      Signing in...
                    </>
                  ) : (
                    <>
                      SIGN IN
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </form>

              <p className="cb-register-note">
                Don't have an account?{" "}
                <Link href="/register">Create Account</Link>
              </p>

              <button
                type="button"
                className="cb-back-button"
                onClick={backToChoose}
              >
                ← Back to Login Options
              </button>
            </>
          )}

          {mode === "admin" && (
            <>
              <div className="cb-heading">
                <div className="cb-admin-icon">
                  <ShieldCheck size={30} />
                </div>
                <h1>ADMIN ACCESS</h1>
                <p>Authorized administrators only</p>
              </div>

              <form onSubmit={handleAdminLogin} className="cb-form">
                <label htmlFor="admin-username">Admin Username</label>

                <div className="cb-input-wrap">
                  <User size={19} />
                  <input
                    id="admin-username"
                    type="text"
                    placeholder="Enter admin username"
                    value={adminUsername}
                    onChange={(event) => {
                      setAdminUsername(event.target.value);
                      clearError();
                    }}
                    autoComplete="username"
                    required
                  />
                </div>

                <label htmlFor="admin-password">Admin Password</label>

                <div className="cb-input-wrap">
                  <Lock size={19} />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter admin password"
                    value={adminPassword}
                    onChange={(event) => {
                      setAdminPassword(event.target.value);
                      clearError();
                    }}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="cb-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {error && <p className="cb-error">{error}</p>}

                <button
                  type="submit"
                  className="cb-submit-button cb-admin-submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="cb-spin" size={19} />
                      Verifying...
                    </>
                  ) : (
                    <>
                      ADMIN SIGN IN
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </form>

              <button
                type="button"
                className="cb-back-button"
                onClick={backToChoose}
              >
                ← Back to Login Options
              </button>
            </>
          )}
        </div>

        <footer className="cb-footer">
          <p>CHITROBARI</p>
          <span>ENTERTAINMENT • MOVIES • WEB SERIES</span>
          <small>© {new Date().getFullYear()} ChitroBari. All rights reserved.</small>
        </footer>
      </section>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #080611;
        }

        .cb-login {
          position: relative;
          min-height: 100vh;
          min-height: 100svh;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 35px 16px;
          background: #080611;
          color: #fff;
          isolation: isolate;
        }

        .cb-background {
          position: fixed;
          inset: 0;
          z-index: -3;
          background-image:
            linear-gradient(
              110deg,
              rgba(8, 5, 19, 0.91),
              rgba(14, 5, 24, 0.73),
              rgba(8, 5, 19, 0.94)
            ),
            url("/chitrobari-fire-bg.png");
          background-size: cover;
          background-position: center;
          transform: scale(1.03);
        }

        .cb-overlay {
          position: fixed;
          inset: 0;
          z-index: -2;
          background:
            radial-gradient(
              circle at 50% 30%,
              rgba(142, 54, 190, 0.17),
              transparent 45%
            ),
            linear-gradient(
              180deg,
              rgba(5, 3, 13, 0.12),
              rgba(5, 3, 13, 0.76)
            );
        }

        .cb-stars {
          position: fixed;
          inset: 0;
          z-index: -1;
          pointer-events: none;
        }

        .cb-star {
          position: absolute;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #e9c8ff;
          opacity: 0.35;
          box-shadow: 0 0 9px #d28aff;
          animation: cb-twinkle 3s ease-in-out infinite;
        }

        @keyframes cb-twinkle {
          0%, 100% {
            opacity: 0.15;
            transform: scale(0.7);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.3);
          }
        }

        .cb-content {
          width: 100%;
          max-width: 465px;
          margin: auto;
        }

        .cb-brand {
          text-align: center;
          margin-bottom: 23px;
        }

        .cb-logo {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 85px;
        }

        .cb-logo-image {
          width: min(270px, 76vw);
          height: auto;
          object-fit: contain;
          filter: drop-shadow(0 0 17px rgba(186, 91, 255, 0.32));
        }

        .cb-tagline {
          margin: 9px 0 13px;
          color: #d9c5eb;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 4px;
        }

        .cb-brand-line {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 13px;
          color: #c58aff;
        }

        .cb-brand-line span {
          width: 65px;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(205, 139, 255, 0.75)
          );
        }

        .cb-brand-line span:last-child {
          transform: rotate(180deg);
        }

        .cb-panel {
          width: 100%;
          padding: 31px 29px;
          border: 1px solid rgba(206, 158, 255, 0.23);
          border-radius: 23px;
          background: rgba(15, 10, 28, 0.83);
          backdrop-filter: blur(19px);
          box-shadow:
            0 22px 75px rgba(0, 0, 0, 0.43),
            0 0 35px rgba(143, 60, 207, 0.11),
            inset 0 1px rgba(255, 255, 255, 0.06);
        }

        .cb-heading {
          text-align: center;
          margin-bottom: 27px;
        }

        .cb-heading h1 {
          margin: 0;
          color: #fff;
          font-size: 19px;
          font-weight: 900;
          letter-spacing: 1.8px;
        }

        .cb-heading p {
          margin: 9px 0 0;
          color: #a99bbd;
          font-size: 12px;
        }

        .cb-options {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .cb-google-button,
        .cb-secondary-button,
        .cb-admin-button,
        .cb-submit-button {
          width: 100%;
          min-height: 54px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          border-radius: 12px;
          padding: 0 17px;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.3px;
          text-decoration: none;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .cb-google-button {
          border: 1px solid rgba(255, 255, 255, 0.8);
          background: #fff;
          color: #20192b;
        }

        .cb-google-button span,
        .cb-secondary-button span {
          flex: 1;
          text-align: left;
        }

        .cb-google-button:hover {
          background: #eee8f7;
          transform: translateY(-2px);
        }

        .cb-secondary-button {
          border: 1px solid rgba(183, 137, 230, 0.34);
          background: rgba(114, 60, 155, 0.16);
          color: #f5eaff;
        }

        .cb-secondary-button:hover {
          border-color: #bd82ed;
          background: rgba(137, 70, 184, 0.28);
          transform: translateY(-2px);
        }

        .cb-divider {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 24px 0 20px;
        }

        .cb-divider span {
          height: 1px;
          flex: 1;
          background: rgba(202, 174, 230, 0.19);
        }

        .cb-divider p {
          margin: 0;
          color: #8d7b9e;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .cb-admin-button {
          min-height: 49px;
          border: 1px solid rgba(211, 170, 255, 0.3);
          background: rgba(30, 19, 48, 0.65);
          color: #d9b5ff;
          letter-spacing: 1.5px;
        }

        .cb-admin-button:hover {
          border-color: #bd82ed;
          background: rgba(112, 61, 152, 0.22);
        }

        .cb-bottom-note {
          margin: 22px 0 0;
          color: #80738f;
          font-size: 10px;
          text-align: center;
        }

        .cb-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .cb-form label {
          margin-top: 7px;
          color: #d7c8e6;
          font-size: 12px;
          font-weight: 700;
        }

        .cb-input-wrap {
          min-height: 51px;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 14px;
          border: 1px solid rgba(185, 143, 222, 0.27);
          border-radius: 11px;
          background: rgba(5, 4, 13, 0.57);
          color: #ad83d4;
        }

        .cb-input-wrap:focus-within {
          border-color: #b77be7;
          box-shadow: 0 0 0 3px rgba(177, 106, 229, 0.1);
        }

        .cb-input-wrap input {
          width: 100%;
          min-width: 0;
          height: 49px;
          border: 0;
          outline: 0;
          background: transparent;
          color: #fff;
          font-size: 13px;
        }

        .cb-input-wrap input::placeholder {
          color: #766984;
        }

        .cb-eye {
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          background: transparent;
          color: #a994ba;
          cursor: pointer;
        }

        .cb-forgot {
          display: flex;
          justify-content: flex-end;
          margin: 1px 0 7px;
        }

        .cb-forgot a,
        .cb-register-note a {
          color: #d3a2ff;
          font-size: 11px;
          text-decoration: none;
        }

        .cb-forgot a:hover,
        .cb-register-note a:hover {
          text-decoration: underline;
        }

        .cb-submit-button {
          min-height: 52px;
          margin-top: 8px;
          border: 1px solid #bd83ed;
          background: linear-gradient(110deg, #7435a5, #9d4bc6);
          color: #fff;
        }

        .cb-submit-button:hover:not(:disabled) {
          filter: brightness(1.13);
          transform: translateY(-2px);
        }

        .cb-submit-button:disabled,
        .cb-google-button:disabled {
          cursor: not-allowed;
          opacity: 0.65;
        }

        .cb-error {
          margin: 7px 0;
          padding: 11px 12px;
          border: 1px solid rgba(255, 91, 112, 0.3);
          border-radius: 9px;
          background: rgba(180, 38, 62, 0.12);
          color: #ff9eae;
          font-size: 11px;
          line-height: 1.5;
        }

        .cb-register-note {
          margin: 20px 0 0;
          color: #9b8ba9;
          font-size: 11px;
          text-align: center;
        }

        .cb-back-button {
          display: block;
          margin: 22px auto 0;
          padding: 8px 10px;
          border: 0;
          background: transparent;
          color: #bda6d0;
          font-size: 11px;
          cursor: pointer;
        }

        .cb-back-button:hover {
          color: #fff;
        }

        .cb-admin-icon {
          display: flex;
          justify-content: center;
          margin-bottom: 13px;
          color: #d2a1ff;
        }

        .cb-admin-submit {
          border-color: #9d7cbe;
          background: linear-gradient(110deg, #49336c, #75449a);
        }

        .cb-footer {
          margin-top: 23px;
          text-align: center;
        }

        .cb-footer p {
          margin: 0 0 5px;
          color: #d9c0f1;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .cb-footer span {
          display: block;
          color: #8e7e9d;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .cb-footer small {
          display: block;
          margin-top: 11px;
          color: #71647f;
          font-size: 9px;
        }

        .cb-spin {
          animation: cb-spin 1s linear infinite;
        }

        @keyframes cb-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 480px) {
          .cb-login {
            padding: 25px 14px;
          }

          .cb-panel {
            padding: 26px 20px;
            border-radius: 19px;
          }

          .cb-heading h1 {
            font-size: 17px;
          }

          .cb-tagline {
            font-size: 9px;
            letter-spacing: 3px;
          }
        }

        @media (max-width: 360px) {
          .cb-panel {
            padding: 23px 16px;
          }

          .cb-google-button,
          .cb-secondary-button {
            padding: 0 12px;
            font-size: 11px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-star,
          .cb-spin {
            animation: none;
          }

          .cb-google-button,
          .cb-secondary-button,
          .cb-submit-button {
            transition: none;
          }
        }
        
/* =========================================
   CHITROBARI NEW EMBER CINEMATIC LOGIN THEME
========================================= */

.cb-login {
  background: #080505;
  color: #fff;
}

.cb-background {
  background-image:
    linear-gradient(
      110deg,
      rgba(8, 2, 3, 0.88),
      rgba(24, 4, 5, 0.70),
      rgba(5, 3, 4, 0.91)
    ),
    url("/chitrobari-fire-bg.png");
  background-size: cover;
  background-position: center;
}

.cb-overlay {
  background:
    radial-gradient(
      circle at 50% 25%,
      rgba(255, 65, 35, 0.16),
      transparent 48%
    ),
    linear-gradient(
      180deg,
      rgba(5, 2, 2, 0.10),
      rgba(5, 2, 2, 0.82)
    );
}

.cb-star {
  background: #ffb18a;
  box-shadow: 0 0 10px #ff512f;
}

.cb-content {
  max-width: 475px;
}

.cb-brand {
  margin-bottom: 27px;
}

.cb-logo-image {
  width: min(285px, 78vw);
  filter:
    drop-shadow(0 0 12px rgba(255, 75, 45, 0.35))
    drop-shadow(0 0 28px rgba(180, 35, 20, 0.22));
}

.cb-tagline {
  color: #e8b8a6;
  letter-spacing: 4px;
}

.cb-brand-line {
  color: #ff9b65;
}

.cb-brand-line span {
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 120, 75, 0.85)
  );
}

.cb-panel {
  padding: 34px 30px;
  border: 1px solid rgba(255, 105, 70, 0.25);
  border-radius: 25px;
  background: rgba(16, 8, 8, 0.88);
  box-shadow:
    0 24px 75px rgba(0, 0, 0, 0.55),
    0 0 35px rgba(180, 35, 20, 0.12),
    inset 0 1px rgba(255, 255, 255, 0.07);
}

.cb-heading h1 {
  color: #fff4ef;
  letter-spacing: 2px;
}

.cb-heading p {
  color: #b99b91;
}

.cb-google-button,
.cb-secondary-button,
.cb-admin-button,
.cb-submit-button {
  min-height: 56px;
  border-radius: 14px;
  transition:
    transform 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.22s ease,
    background 0.22s ease;
}

.cb-google-button {
  background: #fff;
  color: #211715;
  border: 1px solid #fff;
}

.cb-google-button:hover {
  background: #f8eee9;
  box-shadow: 0 7px 24px rgba(255, 255, 255, 0.10);
}

.cb-secondary-button {
  background: linear-gradient(
    110deg,
    rgba(100, 25, 20, 0.50),
    rgba(45, 12, 12, 0.75)
  );
  border: 1px solid rgba(255, 105, 70, 0.27);
  color: #fff0e9;
}

.cb-secondary-button:hover {
  border-color: #ff7655;
  background: rgba(125, 35, 25, 0.40);
  box-shadow: 0 6px 22px rgba(220, 55, 30, 0.13);
}

.cb-divider span {
  background: rgba(255, 150, 110, 0.20);
}

.cb-divider p {
  color: #b68a7d;
}

.cb-admin-button {
  border: 1px solid rgba(255, 170, 105, 0.30);
  background: rgba(70, 30, 17, 0.35);
  color: #ffc18e;
}

.cb-admin-button:hover {
  border-color: #ffad70;
  background: rgba(100, 40, 20, 0.42);
}

.cb-input-wrap {
  border: 1px solid rgba(255, 125, 85, 0.25);
  background: rgba(7, 4, 4, 0.78);
  color: #ff9b75;
  border-radius: 13px;
}

.cb-input-wrap:focus-within {
  border-color: #ff7955;
  box-shadow: 0 0 0 3px rgba(255, 85, 50, 0.12);
}

.cb-input-wrap input::placeholder {
  color: #8c716a;
}

.cb-eye {
  color: #d69b83;
}

.cb-forgot a,
.cb-register-note a {
  color: #ffad82;
}

.cb-submit-button {
  border: 1px solid rgba(255, 145, 95, 0.65);
  background: linear-gradient(110deg, #9e241d, #e04b2d);
  color: #fff;
  box-shadow: 0 7px 22px rgba(180, 35, 20, 0.22);
}

.cb-submit-button:hover:not(:disabled) {
  background: linear-gradient(110deg, #b72d22, #f05b36);
  box-shadow: 0 9px 27px rgba(220, 55, 30, 0.28);
}

.cb-admin-submit {
  background: linear-gradient(110deg, #633018, #a94d24);
  border-color: rgba(255, 180, 110, 0.45);
}

.cb-admin-icon {
  color: #ffb17c;
}

.cb-back-button {
  color: #d0a99a;
}

.cb-back-button:hover {
  color: #fff;
}

.cb-bottom-note {
  color: #a78a80;
}

.cb-footer p {
  color: #ffd1b7;
}

.cb-footer span {
  color: #b18d80;
}

.cb-footer small {
  color: #80655d;
}

@media (max-width: 480px) {
  .cb-panel {
    padding: 27px 19px;
    border-radius: 21px;
  }

  .cb-logo-image {
    width: min(260px, 76vw);
  }

  .cb-heading h1 {
    font-size: 17px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cb-login *,
  .cb-login *::before,
  .cb-login *::after {
    animation: none !important;
    transition: none !important;
  }
}

      `}</style>
    </main>
  );
}
