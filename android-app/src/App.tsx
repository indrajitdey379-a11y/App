
import { useEffect, useState } from "react";
import {
  ArrowRight,
  UserRound,
  ShieldCheck,
  WifiOff,
  Film,
  LogOut,
} from "lucide-react";

import {
  unlockAudio,
  playOpeningSound,
  playButtonSound,
} from "./lib/sound-manager";

import InternetStatus from "./components/InternetStatus";
import HomePage from "./components/HomePage";
import MediaDetailPage from "./components/media/MediaDetailPage";
import WatchActionPage from "./components/WatchActionPage";

import type { Media } from "./types/media";
import type { Variant } from "./lib/android-detail-api";

const STORAGE_KEY = "chitrobari_guest_session";

interface GuestSession {
  id: string;
  name: string;
  createdAt: string;
}

interface SelectedFile {
  variant: Variant;
  title: string;
  quality: string;
}

export default function App() {
  const [step, setStep] = useState<"notice" | "name" | "home">("notice");
  const [name, setName] = useState("");
  const [guest, setGuest] = useState<GuestSession | null>(null);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(navigator.onLine);

  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [fileError, setFileError] = useState("");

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
    setSelectedFile(null);
    setFileError("");
    setStep("notice");
  }

  function openFile(
    variant: Variant,
    title: string,
    quality: string
  ) {
    if (!online) {
      setFileError(
        "You are offline. Connect to the internet to generate a Stream or Download link."
      );
      return;
    }

    if (!variant.id) {
      setFileError("This file does not have a valid file ID.");
      return;
    }

    setFileError("");
    setSelectedFile({
      variant,
      title,
      quality,
    });
  }

  function backToDetails() {
    setSelectedFile(null);
    setFileError("");
  }

  function backToHome() {
    setSelectedFile(null);
    setSelectedMedia(null);
    setFileError("");
  }

  const mediaId = selectedMedia
    ? String(selectedMedia._id || selectedMedia.slug || "")
    : "";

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

          {selectedFile ? (
            <WatchActionPage
              fileId={selectedFile.variant.id}
              title={selectedFile.title}
              quality={selectedFile.quality}
              onBack={backToDetails}
            />
          ) : selectedMedia ? (
            <>
              <MediaDetailPage
                id={mediaId}
                onBack={backToHome}
                onSelectFile={openFile}
              />

              {fileError && (
                <div className="fixed inset-x-4 bottom-5 z-[120] mx-auto max-w-lg rounded-xl border border-red-500/30 bg-[#180d10] p-4 shadow-2xl">
                  <p className="text-sm leading-6 text-red-200">
                    {fileError}
                  </p>

                  <button
                    type="button"
                    onClick={() => setFileError("")}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-black text-white"
                  >
                    CLOSE
                  </button>
                </div>
              )}
            </>
          ) : (
            <HomePage onOpenMedia={setSelectedMedia} />
          )}
        </div>
      )}
    </>
  );
}
