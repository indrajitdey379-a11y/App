
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, UserRound, ShieldCheck } from "lucide-react";

const STORAGE_KEY = "chitrobari_guest_session";

interface GuestSession {
  id: string;
  name: string;
  createdAt: string;
}

export default function NativeGuestLogin() {
  const router = useRouter();

  const [step, setStep] = useState<"notice" | "name">("notice");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const guest = JSON.parse(saved) as GuestSession;

        if (
          guest &&
          typeof guest.id === "string" &&
          guest.id.length > 0 &&
          typeof guest.name === "string" &&
          guest.name.trim().length > 0
        ) {
          router.replace("/home");
          return;
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }

    setCheckingSession(false);
  }, [router]);

  function continueAsGuest() {
    const guestName = name.trim();

    if (guestName.length < 2) {
      setError("Please enter a name with at least 2 characters.");
      return;
    }

    if (guestName.length > 40) {
      setError("Name cannot be longer than 40 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const guest: GuestSession = {
        id: crypto.randomUUID(),
        name: guestName,
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(guest));

      router.replace("/home");
    } catch {
      setError("Unable to save Guest session on this device.");
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <main className="cb-login">
        <div className="cb-background" />
        <div className="cb-overlay" />

        <section className="cb-content">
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
          </div>

          <p className="text-center text-white">
            Loading ChitroBari...
          </p>
        </section>
      </main>
    );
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
            <UserRound size={15} />
            <span />
          </div>
        </div>

        <div className="cb-panel">
          {step === "notice" ? (
            <>
              <div className="cb-heading">
                <h1>IMPORTANT NOTICE</h1>
                <p>Before continuing to ChitroBari</p>
              </div>

              <div className="rounded-xl border border-orange-500/25 bg-black/30 p-4">
                <div className="mb-3 flex items-center gap-2 text-orange-300">
                  <ShieldCheck size={20} />
                  <strong className="text-sm">
                    Guest Access Information
                  </strong>
                </div>

                <p className="text-sm leading-7 text-gray-300">
                  If you are using the ChitroBari Android app,
                  please continue as a Guest and enter your name
                  to access the app.
                </p>

                <p className="mt-3 text-sm leading-7 text-gray-300">
                  Google authorization is currently not supported
                  in the app.
                </p>

                <p className="mt-3 text-sm leading-7 text-gray-300">
                  Your Guest session and personal activity will
                  be stored locally on this device and will not
                  be saved to the website database.
                </p>
              </div>

              <button
                type="button"
                className="cb-submit-button"
                onClick={() => setStep("name")}
              >
                CONTINUE AS GUEST
                <ArrowRight size={19} />
              </button>
            </>
          ) : (
            <>
              <div className="cb-heading">
                <h1>GUEST ACCESS</h1>
                <p>Enter your name to continue</p>
              </div>

              <form
                className="cb-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  continueAsGuest();
                }}
              >
                <label htmlFor="guest-name">
                  Your Name
                </label>

                <div className="cb-input-wrap">
                  <UserRound size={19} />

                  <input
                    id="guest-name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    maxLength={40}
                    autoComplete="name"
                    onChange={(event) => {
                      setName(event.target.value);
                      setError("");
                    }}
                    required
                  />
                </div>

                {error && (
                  <p className="cb-error">{error}</p>
                )}

                <button
                  type="submit"
                  className="cb-submit-button"
                  disabled={loading}
                >
                  {loading ? "PLEASE WAIT..." : "ENTER CHITROBARI"}
                  {!loading && <ArrowRight size={19} />}
                </button>
              </form>

              <button
                type="button"
                className="cb-back-button"
                onClick={() => {
                  setStep("notice");
                  setError("");
                }}
              >
                ← Back
              </button>
            </>
          )}
        </div>

        <footer className="cb-footer">
          <p>CHITROBARI</p>
          <span>ENTERTAINMENT • MOVIES • WEB SERIES</span>
          <small>
            © {new Date().getFullYear()} ChitroBari. All rights reserved.
          </small>
        </footer>
      </section>
    </main>
  );
}
