
import { useEffect, useState } from "react";
import {
  ArrowRight,
  UserRound,
  ShieldCheck,
  WifiOff,
  Film,
} from "lucide-react";

import {
  unlockAudio,
  playOpeningSound,
  playButtonSound,
} from "./lib/sound-manager";

import InternetStatus from "./components/InternetStatus";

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
    setStep("notice");
  }

  return (
    <>
      <InternetStatus />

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

            {step === "home" && (
              <div className="cb-home-welcome">
                <Film size={42} />

                <h2>WELCOME TO CHITROBARI</h2>

                <p>Hello, {guest?.name || "Guest"}!</p>

                <div className="cb-network-status">
                  {online ? (
                    <span>Internet connected</span>
                  ) : (
                    <>
                      <WifiOff size={18} />
                      <span>Offline mode</span>
                    </>
                  )}
                </div>

                <p className="cb-home-message">
                  Your Guest session is saved on this device.
                </p>

                <button
                  className="cb-back-button"
                  onClick={logoutGuest}
                >
                  EXIT GUEST SESSION
                </button>
              </div>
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
    </>
  );
}
