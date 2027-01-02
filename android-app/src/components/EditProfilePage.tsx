
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  ImagePlus,
  Save,
  RotateCcw,
  UserRound,
  CheckCircle2,
  X,
} from "lucide-react";

const PROFILE_STORAGE_KEY = "chitrobari_local_profile";

interface LocalProfile {
  displayName: string;
  username: string;
  bio: string;
  avatar: string;
  cover: string;
  favouriteGenres: string[];
  favouriteLanguage: string;
  accent: string;
}

const DEFAULT_PROFILE: LocalProfile = {
  displayName: "",
  username: "",
  bio: "",
  avatar: "",
  cover: "",
  favouriteGenres: [],
  favouriteLanguage: "Hindi",
  accent: "orange",
};

const GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Crime",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Animation",
];

const LANGUAGES = [
  "Hindi",
  "Bengali",
  "English",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Other",
];

const ACCENTS = [
  { id: "orange", name: "Orange", color: "#f97316" },
  { id: "purple", name: "Purple", color: "#9333ea" },
  { id: "blue", name: "Blue", color: "#2563eb" },
];

interface Props {
  onBack: () => void;
}

function readProfile(): LocalProfile {
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);

    if (!saved) return { ...DEFAULT_PROFILE };

    const parsed = JSON.parse(saved) as Partial<LocalProfile>;

    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      favouriteGenres: Array.isArray(parsed.favouriteGenres)
        ? parsed.favouriteGenres.filter(
            (item): item is string => typeof item === "string"
          )
        : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function compressImage(
  file: File,
  maxSize: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select an image file."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const ratio = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Image processing is unavailable."));
          return;
        }

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };

      image.onerror = () => reject(new Error("Could not read image."));
      image.src = String(reader.result);
    };

    reader.onerror = () => reject(new Error("Could not open image."));
    reader.readAsDataURL(file);
  });
}

export default function EditProfilePage({ onBack }: Props) {
  const [profile, setProfile] = useState<LocalProfile>(readProfile);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const avatarInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProfile(readProfile());
  }, []);

  function updateField<K extends keyof LocalProfile>(
    key: K,
    value: LocalProfile[K]
  ) {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("");
    setError("");
  }

  async function handleImage(
    file: File | undefined,
    type: "avatar" | "cover"
  ) {
    if (!file) return;

    setMessage("");
    setError("");

    try {
      const compressed = await compressImage(
        file,
        type === "avatar" ? 420 : 1100
      );

      updateField(type, compressed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image could not be processed."
      );
    }
  }

  function toggleGenre(genre: string) {
    const exists = profile.favouriteGenres.includes(genre);

    updateField(
      "favouriteGenres",
      exists
        ? profile.favouriteGenres.filter((item) => item !== genre)
        : [...profile.favouriteGenres, genre]
    );
  }

  function saveProfile() {
    const name = profile.displayName.trim();
    const username = profile.username
      .trim()
      .replace(/^@+/, "")
      .slice(0, 24);

    if (name.length < 2 || name.length > 40) {
      setError("Name must be between 2 and 40 characters.");
      return;
    }

    if (profile.bio.length > 160) {
      setError("Bio cannot be longer than 160 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const updated: LocalProfile = {
      ...profile,
      displayName: name,
      username,
      bio: profile.bio.trim(),
    };

    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(updated)
      );

      setProfile(updated);

      window.dispatchEvent(
        new CustomEvent("chitrobari:profile-name-change", {
          detail: { name: updated.displayName },
        })
      );

      window.dispatchEvent(
        new Event("chitrobari:profile-updated")
      );

      setMessage("Profile saved successfully.");
    } catch {
      setError(
        "Could not save profile. Your device storage may be full."
      );
    } finally {
      setSaving(false);
    }
  }

  function resetProfile() {
    const confirmed = window.confirm(
      "Reset all profile information and images?"
    );

    if (!confirmed) return;

    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
      setProfile({ ...DEFAULT_PROFILE });

      window.dispatchEvent(
        new CustomEvent("chitrobari:profile-name-change", {
          detail: { name: "" },
        })
      );

      window.dispatchEvent(
        new Event("chitrobari:profile-updated")
      );

      setMessage("Profile has been reset.");
      setError("");
    } catch {
      setError("Could not reset profile.");
    }
  }

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-10 pt-4">
      <div className="relative z-10 mx-auto max-w-lg space-y-5">

        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-800"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <p className="text-[9px] font-black tracking-[0.22em] text-orange-600">
              CHITROBARI
            </p>
            <h1 className="text-xl font-black text-gray-900">
              Edit Profile
            </h1>
          </div>
        </header>

        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={17} />
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        {/* COVER IMAGE */}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="relative h-36 bg-gradient-to-r from-orange-100 via-amber-50 to-purple-100">
            {profile.cover && (
              <img
                src={profile.cover}
                alt="Profile cover"
                className="h-full w-full object-cover"
              />
            )}

            <button
              type="button"
              onClick={() => coverInput.current?.click()}
              className="absolute bottom-3 right-3 flex items-center gap-2 rounded-xl border border-white/70 bg-white/90 px-3 py-2 text-[10px] font-bold text-gray-800 shadow-sm"
            >
              <ImagePlus size={15} />
              Change Cover
            </button>

            <input
              ref={coverInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                void handleImage(event.target.files?.[0], "cover");
                event.target.value = "";
              }}
            />
          </div>

          <div className="px-4 pb-4">
            <div className="-mt-11 flex items-end gap-3">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-orange-50 shadow-sm">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt="Profile picture"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={40} className="text-orange-500" />
                )}
              </div>

              <button
                type="button"
                onClick={() => avatarInput.current?.click()}
                className="mb-1 flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-[10px] font-bold text-orange-700"
              >
                <Camera size={15} />
                Change Picture
              </button>

              <input
                ref={avatarInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  void handleImage(event.target.files?.[0], "avatar");
                  event.target.value = "";
                }}
              />
            </div>

            {profile.avatar && (
              <button
                type="button"
                onClick={() => updateField("avatar", "")}
                className="mt-3 flex items-center gap-1 text-[10px] font-bold text-red-500"
              >
                <X size={13} />
                Remove profile picture
              </button>
            )}
          </div>
        </section>

        {/* BASIC INFORMATION */}

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div>
            <h2 className="text-sm font-black text-gray-900">
              Personal Information
            </h2>
            <p className="mt-1 text-[10px] text-gray-500">
              Your profile information is stored locally on this device.
            </p>
          </div>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-gray-700">
              Display Name *
            </span>
            <input
              type="text"
              value={profile.displayName}
              maxLength={40}
              onChange={(event) =>
                updateField("displayName", event.target.value)
              }
              placeholder="Enter your name"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-900 outline-none focus:border-orange-400"
            />
            <span className="mt-1 block text-right text-[9px] text-gray-400">
              {profile.displayName.length}/40
            </span>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-gray-700">
              Username
            </span>
            <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50 px-3 focus-within:border-orange-400">
              <span className="text-sm text-orange-600">@</span>
              <input
                type="text"
                value={profile.username}
                maxLength={24}
                onChange={(event) =>
                  updateField("username", event.target.value)
                }
                placeholder="username"
                className="w-full bg-transparent px-2 py-3 text-sm text-gray-900 outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-gray-700">
              Bio
            </span>
            <textarea
              value={profile.bio}
              maxLength={160}
              rows={4}
              onChange={(event) =>
                updateField("bio", event.target.value)
              }
              placeholder="Write something about yourself..."
              className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-900 outline-none focus:border-orange-400"
            />
            <span className="mt-1 block text-right text-[9px] text-gray-400">
              {profile.bio.length}/160
            </span>
          </label>
        </section>

        {/* FAVOURITE GENRES */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-black text-gray-900">
            Favourite Genres
          </h2>

          <p className="mt-1 text-[10px] text-gray-500">
            Select the genres you enjoy.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {GENRES.map((genre) => {
              const selected =
                profile.favouriteGenres.includes(genre);

              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleGenre(genre)}
                  className={`rounded-full border px-3 py-2 text-[10px] font-bold transition ${
                    selected
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-gray-200 bg-gray-50 text-gray-600"
                  }`}
                >
                  {selected ? "✓ " : ""}
                  {genre}
                </button>
              );
            })}
          </div>
        </section>

        {/* LANGUAGE */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-black text-gray-900">
            Favourite Language
          </h2>

          <select
            value={profile.favouriteLanguage}
            onChange={(event) =>
              updateField("favouriteLanguage", event.target.value)
            }
            className="mt-3 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-900 outline-none focus:border-orange-400"
          >
            {LANGUAGES.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </section>

        {/* ACCENT COLOUR */}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-black text-gray-900">
            Profile Accent Colour
          </h2>

          <div className="mt-4 flex flex-wrap gap-3">
            {ACCENTS.map((accent) => {
              const selected = profile.accent === accent.id;

              return (
                <button
                  key={accent.id}
                  type="button"
                  onClick={() => updateField("accent", accent.id)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                    selected
                      ? "border-gray-500 bg-gray-50 text-gray-900"
                      : "border-gray-200 bg-white text-gray-600"
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: accent.color }}
                  />
                  {accent.name}
                  {selected && <CheckCircle2 size={14} />}
                </button>
              );
            })}
          </div>
        </section>

        {/* ACTIONS */}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={saveProfile}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-3 py-3 text-xs font-black text-white shadow-sm disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Profile"}
          </button>

          <button
            type="button"
            onClick={resetProfile}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-3 text-xs font-black text-red-600"
          >
            <RotateCcw size={16} />
            Reset Profile
          </button>
        </div>

        <p className="text-center text-[9px] leading-5 text-gray-400">
          CHITROBARI • YOUR PERSONAL SPACE
        </p>
      </div>
    </main>
  );
}
