
import { useEffect, useState } from "react";
import {
  ArrowRight,
  UserRound,
  ShieldCheck,
  WifiOff,
  Film,
  X,
  LogOut,
  Star,
  Calendar,
} from "lucide-react";

import {
  unlockAudio,
  playOpeningSound,
  playButtonSound,
} from "./lib/sound-manager";

import InternetStatus from "./components/InternetStatus";
import HomePage from "./components/HomePage";
import type { Media } from "./types/media";

const STORAGE_KEY = "chitrobari_guest_session";

interface GuestSession {
  id: string;
  name: string;
  createdAt: string;
}

export default function App() {
  const [step, setStep] = useState<"notice" | "name" | "home">("notice");
  const [name, setName] = useState("");
  const [guest, setGuest] = useState<GuestSession | null>(null);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(navigator.onLine);
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const session = JSON.parse(saved) as GuestSession;

        if (session.id && session.name) {
          setGuest(session);
          setStep("home");
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    playOpeningSound();

    const handleFirstInteraction = () => {
      void unlockAudio();
    };

    document.addEventListener("pointerdown", handleFirstInteraction, {
      passive: true,
    });

    document.addEventListener("keydown", handleFirstInteraction);

    return () => {
      document.removeEventListener("pointerdown", handleFirstInteraction);
      document.removeEventListener("keydown", handleFirstInteraction);
    };
  }, []);

  useEffect(() => {
    const handleButtonClick = (event: MouseEvent) => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const button = target.closest("button");

      if (!button || button.disabled) return;
      if (button.dataset.noSound === "true") return;

      playButtonSound();
    };

    document.addEventListener("click", handleButtonClick, true);

    return () => {
      document.removeEventListener("click", handleButtonClick, true);
    };
  }, []);

  useEffect(() => {
    const updateStatus = () => setOnline(navigator.onLine);

    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);

    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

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

    try {
      const session: GuestSession = {
        id:
          typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: guestName,
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));

      setGuest(session);
      setStep("home");
      setError("");
    } catch {
      setError("Unable to save Guest session on this device.");
    }
  }

  function logoutGuest() {
    localStorage.removeItem(STORAGE_KEY);
    setGuest(null);
    setName("");
    setSelectedMedia(null);
    setStep("notice");
  }

  return (
    <>
      <InternetStatus />

      {step !== "home" ? (
        <main className="cb-login">
          <div className="cb-background" />
          <div className="cb-overlay" />

          <section className="cb-content">
            <div className="cb-brand">
              <div className="cb-logo">
                <Film size={52} />
              </div>

              <h1 className="cb-brand-title">CHITROBARI</h1>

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
              {step === "notice" && (
                <>
                  <div className="cb-heading">
                    <h2>IMPORTANT NOTICE</h2>
                    <p>Before continuing to ChitroBari</p>
                  </div>

                  <div className="cb-notice">
                    <div className="cb-notice-title">
                      <ShieldCheck size={20} />
                      <strong>Guest Access Information</strong>
                    </div>

                    <p>
                      Please continue as a Guest and enter your name
                      to access the ChitroBari Android app.
                    </p>

                    <p>
                      Google authorization and website account login
                      are not available in the Android app.
                    </p>

                    <p>
                      Your Guest session and personal activity will
                      be stored locally on this device.
                    </p>
                  </div>

                  <button
                    className="cb-submit-button"
                    onClick={() => setStep("name")}
                  >
                    CONTINUE AS GUEST
                    <ArrowRight size={19} />
                  </button>
                </>
              )}

              {step === "name" && (
                <>
                  <div className="cb-heading">
                    <h2>GUEST ACCESS</h2>
                    <p>Enter your name to continue</p>
                  </div>

                  <form
                    className="cb-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      continueAsGuest();
                    }}
                  >
                    <label htmlFor="guest-name">Your Name</label>

                    <div className="cb-input-wrap">
                      <UserRound size={19} />

                      <input
                        id="guest-name"
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        maxLength={40}
                        onChange={(event) => {
                          setName(event.target.value);
                          setError("");
                        }}
                        required
                      />
                    </div>

                    {error && <p className="cb-error">{error}</p>}

                    <button type="submit" className="cb-submit-button">
                      ENTER CHITROBARI
                      <ArrowRight size={19} />
                    </button>
                  </form>

                  <button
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
      ) : (
        <div className="min-h-screen bg-[#090909]">
          {/* GUEST TOP BAR */}
          <div className="relative z-40 flex items-center justify-between border-b border-orange-500/20 bg-black px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <UserRound size={19} className="shrink-0 text-orange-400" />

              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">
                  {guest?.name || "Guest"}
                </p>

                <p className="text-[9px] text-gray-400">
                  {online ? "INTERNET CONNECTED" : "OFFLINE MODE"}
                </p>
              </div>

              {!online && (
                <WifiOff size={15} className="text-red-400" />
              )}
            </div>

            <button
              type="button"
              onClick={logoutGuest}
              className="flex shrink-0 items-center gap-2 rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-2 text-[10px] font-black text-red-200"
            >
              <LogOut size={14} />
              EXIT
            </button>
          </div>

          {/* WEBSITE HOME PAGE */}
          <HomePage onOpenMedia={setSelectedMedia} />

          {/* TEMPORARY MEDIA DETAILS PANEL */}
          {selectedMedia && (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/90 p-4 backdrop-blur-sm"
              onClick={() => setSelectedMedia(null)}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-label={`${selectedMedia.title} details`}
                className="relative my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-orange-500/30 bg-[#111014] shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedMedia(null)}
                  aria-label="Close details"
                  className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white"
                >
                  <X size={21} />
                </button>

                {(selectedMedia.backdrop || selectedMedia.poster) && (
                  <img
                    src={selectedMedia.backdrop || selectedMedia.poster}
                    alt={selectedMedia.title}
                    className="h-52 w-full object-cover"
                  />
                )}

                <div className="p-5">
                  <span className="text-[10px] font-black tracking-widest text-orange-400">
                    {selectedMedia.type === "series" ? "WEB SERIES" : "MOVIE"}
                  </span>

                  <h2 className="mt-2 text-2xl font-black text-white">
                    {selectedMedia.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-300">
                    {selectedMedia.releaseYear && (
                      <span className="flex items-center gap-1.5">
                        <Calendar size={14} />
                        {selectedMedia.releaseYear}
                      </span>
                    )}

                    {typeof selectedMedia.rating === "number" && (
                      <span className="flex items-center gap-1.5 text-yellow-400">
                        <Star size={14} fill="currentColor" />
                        {selectedMedia.rating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  {selectedMedia.overview && (
                    <p className="mt-4 text-sm leading-7 text-gray-300">
                      {selectedMedia.overview}
                    </p>
                  )}

                  {selectedMedia.qualities?.length ? (
                    <div className="mt-5">
                      <p className="mb-2 text-[10px] font-black tracking-widest text-orange-300">
                        AVAILABLE QUALITIES
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {selectedMedia.qualities.map((quality) => (
                          <span
                            key={quality}
                            className="rounded-lg border border-orange-500/30 bg-orange-950/30 px-3 py-2 text-xs font-bold text-orange-200"
                          >
                            {quality}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <p className="mt-5 rounded-lg border border-white/10 bg-black/40 p-3 text-xs leading-6 text-gray-400">
                    This is a temporary details preview. The original
                    ChitroBari movie and series details screen will be
                    integrated separately.
                  </p>
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </>
  );
}
