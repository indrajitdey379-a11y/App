
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Palette,
  Check,
  Sun,
  RotateCcw,
  Smartphone,
} from "lucide-react";

interface Props {
  onBack: () => void;
}

interface LocalProfile {
  displayName?: string;
  username?: string;
  bio?: string;
  avatar?: string;
  cover?: string;
  favouriteGenres?: string[];
  favouriteLanguage?: string;
  accent?: string;
}

const STORAGE_KEY = "chitrobari_local_profile";

const ACCENT_OPTIONS = [
  {
    id: "orange",
    name: "Orange",
    color: "#f97316",
    light: "#fff7ed",
  },
  {
    id: "purple",
    name: "Purple",
    color: "#9333ea",
    light: "#faf5ff",
  },
  {
    id: "blue",
    name: "Blue",
    color: "#2563eb",
    light: "#eff6ff",
  },
  {
    id: "green",
    name: "Green",
    color: "#16a34a",
    light: "#f0fdf4",
  },
  {
    id: "red",
    name: "Red",
    color: "#dc2626",
    light: "#fef2f2",
  },
];

function readProfile(): LocalProfile {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return {};

    const parsed = JSON.parse(saved);

    if (!parsed || typeof parsed !== "object") {
      return {};
    }

    return parsed as LocalProfile;
  } catch {
    return {};
  }
}

function readAccent(): string {
  const profile = readProfile();

  const savedAccent = profile.accent;

  if (
    savedAccent &&
    ACCENT_OPTIONS.some((option) => option.id === savedAccent)
  ) {
    return savedAccent;
  }

  return "orange";
}

export default function AppearancePage({ onBack }: Props) {
  const [accent, setAccent] = useState(readAccent);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const handleProfileUpdate = () => {
      setAccent(readAccent());
    };

    window.addEventListener(
      "chitrobari:profile-updated",
      handleProfileUpdate
    );

    return () => {
      window.removeEventListener(
        "chitrobari:profile-updated",
        handleProfileUpdate
      );
    };
  }, []);

  const saveAccent = (value: string) => {
    const isValid = ACCENT_OPTIONS.some(
      (option) => option.id === value
    );

    if (!isValid) return;

    try {
      const profile = readProfile();

      const updatedProfile: LocalProfile = {
        ...profile,
        accent: value,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedProfile)
      );

      setAccent(value);
      setMessage("Appearance saved successfully.");

      window.dispatchEvent(
        new Event("chitrobari:profile-updated")
      );
    } catch {
      setMessage("Could not save appearance.");
    }
  };

  const resetAccent = () => {
    saveAccent("orange");
  };

  const selectedOption =
    ACCENT_OPTIONS.find((option) => option.id === accent) ||
    ACCENT_OPTIONS[0];

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-10 pt-5">
      <div className="relative z-10 mx-auto max-w-lg">

        {/* Header */}
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm transition active:scale-95"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Appearance
            </h1>

            <p className="text-xs text-gray-500">
              অ্যাপের রঙ ও ডিজাইন পছন্দ করুন
            </p>
          </div>
        </header>

        {/* Live Preview */}
        <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Smartphone
              size={19}
              className="text-orange-500"
            />

            <h2 className="text-sm font-bold text-gray-900">
              Live Preview
            </h2>
          </div>

          <div
            className="overflow-hidden rounded-2xl border border-gray-200 p-4 transition-colors duration-300"
            style={{
              backgroundColor: selectedOption.light,
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-extrabold text-gray-900">
                  ChitroBari
                </p>

                <p className="mt-0.5 text-xs text-gray-500">
                  Entertainment Platform
                </p>
              </div>

              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                style={{
                  backgroundColor: selectedOption.color,
                }}
              >
                <Palette size={20} />
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <span
                className="rounded-lg px-4 py-2 text-xs font-bold text-white"
                style={{
                  backgroundColor: selectedOption.color,
                }}
              >
                Selected
              </span>

              <span className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600">
                Preview
              </span>
            </div>
          </div>
        </section>

        {/* Accent Colours */}
        <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Palette
              size={19}
              className="text-orange-500"
            />

            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Accent Colour
              </h2>

              <p className="text-xs text-gray-500">
                আপনার পছন্দের রঙ নির্বাচন করুন
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {ACCENT_OPTIONS.map((option) => {
              const selected = accent === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => saveAccent(option.id)}
                  aria-pressed={selected}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition active:scale-[0.99] ${
                    selected
                      ? "border-gray-400 bg-gray-50"
                      : "border-gray-100 bg-white"
                  }`}
                >
                  <span
                    className="h-9 w-9 shrink-0 rounded-xl"
                    style={{
                      backgroundColor: option.color,
                    }}
                  />

                  <span className="flex-1 text-sm font-semibold text-gray-800">
                    {option.name}
                  </span>

                  {selected && (
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-white"
                      style={{
                        backgroundColor: option.color,
                      }}
                    >
                      <Check size={16} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Interface Theme */}
        <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Sun
              size={19}
              className="text-orange-500"
            />

            <h2 className="text-sm font-bold text-gray-900">
              Interface Theme
            </h2>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
              <Sun size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-800">
                Light Interface
              </p>

              <p className="mt-0.5 text-xs text-gray-500">
                Common White Theme
              </p>
            </div>

            <Check
              size={18}
              className="text-green-600"
            />
          </div>

          <p className="mt-3 text-xs leading-5 text-gray-400">
            এই ভার্সনে Light Theme রাখা হয়েছে।
            Dark Theme চালু করতে আলাদা UI পরিবর্তন প্রয়োজন।
          </p>
        </section>

        {/* Reset */}
        <button
          type="button"
          onClick={resetAccent}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition active:scale-[0.98]"
        >
          <RotateCcw size={17} />
          Reset Default Appearance
        </button>

        {/* Save Message */}
        {message && (
          <p
            role="status"
            className={`mt-4 rounded-xl px-4 py-3 text-center text-xs font-semibold ${
              message.includes("successfully")
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message}
          </p>
        )}

        <p className="mt-5 text-center text-xs text-gray-400">
          Your appearance preference is saved locally.
        </p>

      </div>
    </main>
  );
}
