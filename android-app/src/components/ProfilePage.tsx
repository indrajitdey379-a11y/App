
import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Bookmark,
  Clock3,
  Download,
  Settings,
  CircleHelp,
  Info,
  Trash2,
  ChevronRight,
  Wifi,
  ArrowLeft,
  Pencil,
  Camera,
  X,
  Save,
  Palette,
  Bell,
  ShieldCheck,
  MessageCircle,
  Send,
  Smartphone,
  Database,
  Heart,
  Film,
  Globe,
  RotateCcw,
  ImagePlus,
  CheckCircle2,
} from "lucide-react";

import {
  getWatchlist,
  getWatchHistory,
  removeFromWatchlist,
  type GuestMedia,
} from "../lib/guest-library";

import type { Media } from "../types/media";

interface Props {
  guestName: string;
  online: boolean;
  onOpenMedia: (media: Media) => void;
  onOpenDownloads: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
}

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

type ProfilePageView = "main" | "edit" | "help" | "about";

const PROFILE_STORAGE_KEY = "chitrobari_local_profile";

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
  "Comedy",
  "Drama",
  "Thriller",
  "Romance",
  "Horror",
  "Adventure",
  "Animation",
  "Mystery",
  "Sci-Fi",
];

function readProfile(): LocalProfile {
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);

    if (!saved) return DEFAULT_PROFILE;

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
    return DEFAULT_PROFILE;
  }
}

function toMedia(item: GuestMedia): Media {
  return {
    _id: item.id,
    title: item.title,
    poster: item.poster,
    type: item.type || "movie",
  };
}

function MediaRow({
  item,
  onOpen,
  onRemove,
}: {
  item: GuestMedia;
  onOpen: () => void;
  onRemove?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <div className="h-[68px] w-[48px] shrink-0 overflow-hidden rounded-lg bg-white/10">
          {item.poster ? (
            <img
              src={item.poster}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Bookmark size={20} className="text-orange-300" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-bold text-white">
            {item.title}
          </p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            {item.type || "Movie"}
          </p>
        </div>

        <ChevronRight size={17} className="shrink-0 text-gray-500" />
      </button>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove from watchlist"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300"
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: typeof Settings;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[68px] w-full items-center gap-3 rounded-xl border border-white/10 bg-[#151515] px-3 py-3 text-left transition active:scale-[0.98] hover:border-orange-400/30 hover:bg-[#1b1714]"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-400/20 bg-gradient-to-br from-orange-500/15 to-yellow-500/5 text-orange-300">
        <Icon size={20} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-white">
          {title}
        </span>
        <span className="mt-1 block text-[10px] leading-4 text-gray-500">
          {description}
        </span>
      </span>

      <ChevronRight
        size={18}
        className="shrink-0 text-gray-600 transition group-hover:text-orange-300"
      />
    </button>
  );
}

function PageHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle: string;
  onBack: () => void;
}) {
  return (
    <header className="mb-5 flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white active:scale-95"
      >
        <ArrowLeft size={19} />
      </button>

      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-black tracking-[0.22em] text-orange-300">
          CHITROBARI
        </p>
        <h1 className="text-xl font-black">{title}</h1>
        <p className="mt-0.5 text-[10px] text-gray-500">{subtitle}</p>
      </div>
    </header>
  );
}

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-black text-white">{title}</h2>
      {subtitle && (
        <p className="mt-1 text-[10px] text-gray-500">{subtitle}</p>
      )}
    </div>
  );
}

export default function ProfilePage({
  guestName,
  online,
  onOpenMedia,
  onOpenDownloads,
  onOpenSettings,
  onOpenHelp,
}: Props) {
  const [watchlist, setWatchlist] = useState<GuestMedia[]>([]);
  const [history, setHistory] = useState<GuestMedia[]>([]);

  const [profile, setProfile] = useState<LocalProfile>(() => {
    const saved = readProfile();

    return {
      ...saved,
      displayName: saved.displayName || guestName || "Guest",
    };
  });

  const [view, setView] = useState<ProfilePageView>("main");
  const [editData, setEditData] = useState<LocalProfile>(profile);
  const [savedMessage, setSavedMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const photoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  function refreshLibrary() {
    setWatchlist(getWatchlist());
    setHistory(getWatchHistory());
  }

  useEffect(() => {
    refreshLibrary();
  }, []);

  function openItem(item: GuestMedia) {
    onOpenMedia(toMedia(item));
  }

  function handleRemove(id: string) {
    removeFromWatchlist(id);
    refreshLibrary();
  }

  function updateEdit<K extends keyof LocalProfile>(
    key: K,
    value: LocalProfile[K]
  ) {
    setEditData((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function openEditProfile() {
    setEditData(profile);
    setSavedMessage("");
    setSaveError("");
    setView("edit");
  }

  function saveProfile() {
    const name = editData.displayName.trim();

    if (name.length < 2) {
      setSaveError("Name must contain at least 2 characters.");
      return;
    }

    if (name.length > 40) {
      setSaveError("Name cannot exceed 40 characters.");
      return;
    }

    if (editData.bio.length > 160) {
      setSaveError("About Me cannot exceed 160 characters.");
      return;
    }

    try {
      const nextProfile = {
        ...editData,
        displayName: name,
        username: editData.username
          .trim()
          .replace(/^@/, "")
          .slice(0, 24),
      };

      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(nextProfile)
      );

      setProfile(nextProfile);
      window.dispatchEvent(
  new CustomEvent("chitrobari:profile-name-change", {
    detail: {
      name: nextProfile.displayName
    }
  })
);
      setEditData(nextProfile);
      setSavedMessage("Profile saved on this device.");
      setSaveError("");
      setView("main");
    } catch {
      setSaveError(
        "Unable to save profile. The selected picture may be too large."
      );
    }
  }

  async function readImage(
    file: File,
    type: "avatar" | "cover"
  ) {
    if (!file.type.startsWith("image/")) {
      setSaveError("Please choose a valid image file.");
      return;
    }

    try {
      const imageUrl = URL.createObjectURL(file);

      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");

        const maxSize = type === "avatar" ? 420 : 1100;

        const ratio = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));

        const context = canvas.getContext("2d");

        if (!context) {
          URL.revokeObjectURL(imageUrl);
          setSaveError("Unable to process the selected picture.");
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const result = canvas.toDataURL("image/jpeg", 0.78);

        URL.revokeObjectURL(imageUrl);

        setEditData((previous) => ({
          ...previous,
          [type]: result,
        }));

        setSaveError("");
      };

      image.onerror = () => {
        URL.revokeObjectURL(imageUrl);
        setSaveError("Unable to open this picture.");
      };

      image.src = imageUrl;
    } catch {
      setSaveError("Unable to process this picture.");
    }
  }

  function toggleGenre(genre: string) {
    const selected = editData.favouriteGenres.includes(genre);

    updateEdit(
      "favouriteGenres",
      selected
        ? editData.favouriteGenres.filter((item) => item !== genre)
        : [...editData.favouriteGenres, genre]
    );
  }

  function resetProfile() {
    const confirmed = window.confirm(
      "Reset your profile picture and personal information?"
    );

    if (!confirmed) return;

    const reset = {
      ...DEFAULT_PROFILE,
      displayName: guestName || "Guest",
    };

    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(reset));
      setProfile(reset);
      window.dispatchEvent(
  new CustomEvent("chitrobari:profile-name-change", {
    detail: {
      name: reset.displayName
    }
  })
);
      setEditData(reset);
      setSavedMessage("Profile reset successfully.");
      setSaveError("");
      setView("main");
    } catch {
      setSaveError("Unable to reset profile.");
    }
  }

  const displayName = profile.displayName || guestName || "Guest";

  const accentClass =
    profile.accent === "purple"
      ? "border-purple-400/30 bg-purple-500/10 text-purple-300"
      : profile.accent === "blue"
        ? "border-blue-400/30 bg-blue-500/10 text-blue-300"
        : "border-orange-400/30 bg-orange-500/10 text-orange-300";

  // EDIT PROFILE
  if (view === "edit") {
    return (
      <main className="min-h-[70svh] bg-[#090909] px-4 pb-8 pt-5 text-white">
        <div className="mx-auto max-w-lg">
          <PageHeader
            title="Edit Profile"
            subtitle="Personalize your ChitroBari profile"
            onBack={() => setView("main")}
          />

          <section className="relative mb-5 overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#26170f] via-[#17110e] to-[#101010] p-4">
            {editData.cover && (
              <img
                src={editData.cover}
                alt="Profile cover"
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
            )}

            <div className="relative flex flex-col items-center gap-3">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-orange-300/50 bg-[#302016] shadow-xl">
                  {editData.avatar ? (
                    <img
                      src={editData.avatar}
                      alt="Profile picture"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={43} className="text-orange-300" />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  aria-label="Choose profile picture"
                  className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#15100d] bg-orange-500 text-black"
                >
                  <Camera size={17} />
                </button>
              </div>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void readImage(file, "avatar");
                  event.target.value = "";
                }}
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="rounded-lg border border-orange-400/30 bg-orange-500/15 px-3 py-2 text-[10px] font-black text-orange-200"
                >
                  CHOOSE PHOTO
                </button>

                <button
                  type="button"
                  onClick={() => updateEdit("avatar", "")}
                  className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[10px] font-bold text-gray-300"
                >
                  REMOVE
                </button>
              </div>

              <p className="text-[9px] text-gray-400">
                Picture is saved locally inside app storage.
              </p>
            </div>

            <div className="relative mt-5 border-t border-white/10 pt-4">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-[10px] font-black tracking-wider text-orange-200">
                  PROFILE COVER
                </label>
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="flex items-center gap-1 text-[10px] font-bold text-orange-300"
                >
                  <ImagePlus size={14} />
                  Choose Cover
                </button>
              </div>

              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void readImage(file, "cover");
                  event.target.value = "";
                }}
              />

              <div className="flex h-20 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/20">
                {editData.cover ? (
                  <img
                    src={editData.cover}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-[10px] text-gray-500">
                    No cover selected
                  </span>
                )}
              </div>

              {editData.cover && (
                <button
                  type="button"
                  onClick={() => updateEdit("cover", "")}
                  className="mt-2 text-[10px] font-bold text-red-300"
                >
                  Remove cover
                </button>
              )}
            </div>
          </section>

          <section className="mb-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
            <SectionTitle
              title="Personal Information"
              subtitle="These details stay on this device."
            />

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-[10px] font-bold text-gray-400">
                  DISPLAY NAME
                </label>
                <input
                  value={editData.displayName}
                  maxLength={40}
                  onChange={(event) =>
                    updateEdit("displayName", event.target.value)
                  }
                  placeholder="Enter your name"
                  className="h-12 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white outline-none focus:border-orange-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-bold text-gray-400">
                  USERNAME
                </label>
                <div className="flex h-12 items-center rounded-xl border border-white/10 bg-black/30 px-3 focus-within:border-orange-400/50">
                  <span className="text-sm text-orange-300">@</span>
                  <input
                    value={editData.username}
                    maxLength={24}
                    onChange={(event) =>
                      updateEdit("username", event.target.value)
                    }
                    placeholder="your_username"
                    className="min-w-0 flex-1 bg-transparent px-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[10px] font-bold text-gray-400">
                    ABOUT ME
                  </label>
                  <span className="text-[9px] text-gray-500">
                    {editData.bio.length}/160
                  </span>
                </div>
                <textarea
                  value={editData.bio}
                  maxLength={160}
                  rows={3}
                  onChange={(event) =>
                    updateEdit("bio", event.target.value)
                  }
                  placeholder="Write something about yourself..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/30 p-3 text-sm text-white outline-none focus:border-orange-400/50"
                />
              </div>
            </div>
          </section>

          <section className="mb-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
            <SectionTitle
              title="Entertainment Preferences"
              subtitle="Choose your favourite content categories."
            />

            <div className="flex flex-wrap gap-2">
              {GENRES.map((genre) => {
                const selected = editData.favouriteGenres.includes(genre);

                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`rounded-full border px-3 py-2 text-[10px] font-bold transition ${
                      selected
                        ? "border-orange-400/50 bg-orange-500/15 text-orange-200"
                        : "border-white/10 bg-white/[0.035] text-gray-400"
                    }`}
                  >
                    {selected ? "✓ " : ""}
                    {genre}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-[10px] font-bold text-gray-400">
                FAVOURITE LANGUAGE
              </label>

              <select
                value={editData.favouriteLanguage}
                onChange={(event) =>
                  updateEdit("favouriteLanguage", event.target.value)
                }
                className="h-12 w-full rounded-xl border border-white/10 bg-[#1b1b1b] px-3 text-sm text-white outline-none"
              >
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="English">English</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </section>

          <section className="mb-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
            <SectionTitle title="Profile Accent Colour" />

            <div className="flex flex-wrap gap-3">
              {[
                { id: "orange", color: "bg-orange-400" },
                { id: "purple", color: "bg-purple-400" },
                { id: "blue", color: "bg-blue-400" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    updateEdit(
                      "accent",
                      item.id as LocalProfile["accent"]
                    )
                  }
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 ${
                    editData.accent === item.id
                      ? "border-white"
                      : "border-transparent"
                  }`}
                  aria-label={`${item.id} accent`}
                >
                  <span className={`h-7 w-7 rounded-full ${item.color}`} />
                </button>
              ))}
            </div>
          </section>

          {saveError && (
            <div className="mb-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
              {saveError}
            </div>
          )}

          <button
            type="button"
            onClick={saveProfile}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-orange-300/40 bg-gradient-to-r from-[#a64d19] to-[#d17a25] text-xs font-black tracking-wider text-white shadow-lg active:scale-[0.98]"
          >
            <Save size={17} />
            SAVE PROFILE
          </button>

          <button
            type="button"
            onClick={resetProfile}
            className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 text-xs font-bold text-red-300"
          >
            <RotateCcw size={15} />
            RESET PROFILE
          </button>
        </div>
      </main>
    );
  }

  // HELP & SUPPORT
  if (view === "help") {
    return (
      <main className="min-h-[70svh] bg-[#090909] px-4 pb-8 pt-5 text-white">
        <div className="mx-auto max-w-lg">
          <PageHeader
            title="Help & Support"
            subtitle="ChitroBari assistance centre"
            onBack={() => setView("main")}
          />

          <section className="mb-5 rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#28180f] to-[#111010] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-500/10 text-orange-300">
              <MessageCircle size={24} />
            </div>
            <h2 className="mt-4 text-lg font-black">
              How can we help?
            </h2>
            <p className="mt-2 text-xs leading-5 text-gray-400">
              Find help with ChitroBari or contact the support owner directly.
            </p>

            <a
              href="https://t.me/Indra99999"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/15 text-xs font-black text-sky-200 active:scale-[0.98]"
            >
              <Send size={17} />
              MESSAGE ON TELEGRAM
            </a>

            <p className="mt-3 text-center text-[10px] text-gray-500">
              Telegram: @Indra99999
            </p>
          </section>

          <SectionTitle
            title="Frequently Asked Questions"
            subtitle="These help topics are available offline."
          />

          <div className="space-y-2">
            {[
              {
                title: "Why is a video not playing?",
                body: "Check your internet connection and try opening the title again. Some stream links may expire and need to be generated again.",
              },
              {
                title: "Why is a download not starting?",
                body: "Check available device storage and internet connectivity. Open Downloads to view completed files.",
              },
              {
                title: "Can I open Profile offline?",
                body: "Yes. Your local profile information and saved profile picture are stored on this device.",
              },
              {
                title: "Will clearing cache delete my profile?",
                body: "The profile uses a separate local storage key. Clearing the app cache should not intentionally clear profile information. Clearing app data or uninstalling may remove it.",
              },
              {
                title: "How can I contact support?",
                body: "Use the Telegram support button. Internet access and the Telegram app or a compatible Telegram client are required.",
              },
            ].map((item) => (
              <details
                key={item.title}
                className="rounded-xl border border-white/10 bg-[#141414] p-3"
              >
                <summary className="cursor-pointer text-xs font-bold text-white">
                  {item.title}
                </summary>
                <p className="mt-3 text-[11px] leading-5 text-gray-400">
                  {item.body}
                </p>
              </details>
            ))}
          </div>

          <section className="mt-5 rounded-xl border border-white/10 bg-[#141414] p-4">
            <div className="flex items-center gap-2">
              <Wifi
                size={17}
                className={online ? "text-emerald-400" : "text-red-400"}
              />
              <span className="text-xs font-bold">
                {online ? "Internet Connected" : "Offline Mode"}
              </span>
            </div>
            <p className="mt-2 text-[10px] leading-5 text-gray-500">
              The Help page is available offline. Telegram messaging requires internet.
            </p>
          </section>
        </div>
      </main>
    );
  }

  // ABOUT
  if (view === "about") {
    return (
      <main className="min-h-[70svh] bg-[#090909] px-4 pb-8 pt-5 text-white">
        <div className="mx-auto max-w-lg">
          <PageHeader
            title="About ChitroBari"
            subtitle="Entertainment, Movies & Web Series"
            onBack={() => setView("main")}
          />

          <section className="relative mb-5 overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#29170e] via-[#17100d] to-[#0d0d0d] p-5 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-orange-300/30 bg-orange-500/10">
              <Film size={40} className="text-orange-300" />
            </div>

            <h2 className="mt-4 text-xl font-black tracking-wider">
              CHITROBARI
            </h2>

            <p className="mt-2 text-[10px] tracking-[0.2em] text-orange-200/70">
              বিনোদনের এক নতুন ঠিকানা
            </p>

            <p className="mt-4 text-xs leading-6 text-gray-400">
              ChitroBari is an entertainment platform for discovering movies
              and web series.
            </p>
          </section>

          <section className="mb-4 rounded-2xl border border-white/10 bg-[#141414] p-4">
            <SectionTitle title="Creator Information" />

            <div className="flex items-center gap-3 border-b border-white/5 py-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 text-orange-300">
                <UserRound size={21} />
              </div>
              <div>
                <p className="text-[9px] font-black tracking-wider text-orange-300">
                  FOUNDER & CREATOR
                </p>
                <p className="mt-1 text-sm font-black">INDRAJIT DEY</p>
                <p className="text-[10px] text-gray-500">@INDRA99999</p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 text-orange-300">
                <Heart size={21} />
              </div>
              <div>
                <p className="text-[9px] font-black tracking-wider text-orange-300">
                  CO-CREATOR
                </p>
                <p className="mt-1 text-sm font-black">AKASH MALLICK</p>
              </div>
            </div>
          </section>

          <section className="mb-4 rounded-2xl border border-white/10 bg-[#141414] p-4">
            <SectionTitle title="App Information" />

            {[
              ["Application", "ChitroBari Android"],
              ["Package", "com.chitrobari.app"],
              ["Platform", "Android"],
              ["Support", "@Indra99999"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3 border-b border-white/5 py-3 last:border-0"
              >
                <span className="text-[10px] text-gray-500">{label}</span>
                <span className="text-right text-[10px] font-bold text-gray-200">
                  {value}
                </span>
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#141414] p-4">
            <SectionTitle title="Official Links" />

            <a
              href="https://t.me/Indra99999"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center gap-3 text-xs font-bold text-sky-300"
            >
              <Send size={17} />
              Telegram Support
              <ChevronRight size={16} className="ml-auto" />
            </a>
          </section>

          <p className="mt-5 text-center text-[9px] leading-5 text-gray-600">
            © {new Date().getFullYear()} ChitroBari.
            <br />
            All rights reserved.
          </p>
        </div>
      </main>
    );
  }

  // MAIN PROFILE DASHBOARD
  return (
    <main className="min-h-[70svh] bg-[#090909] px-4 pb-8 pt-5 text-white">
      <div className="mx-auto max-w-lg space-y-5">

        {savedMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 size={16} />
            {savedMessage}
          </div>
        )}

        {/* Premium Profile Card */}
        <section className="relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#28170f] via-[#18110e] to-[#0d0d0d] shadow-xl">
          {profile.cover && (
            <img
              src={profile.cover}
              alt="Profile cover"
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />
          )}

          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative p-4">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black tracking-[0.25em] text-orange-300">
                  CHITROBARI
                </p>
                <p className="mt-1 text-[10px] text-gray-400">
                  YOUR PERSONAL SPACE
                </p>
              </div>

              <button
                type="button"
                onClick={openEditProfile}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-500/10 text-orange-300"
                aria-label="Edit profile"
              >
                <Pencil size={17} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-orange-300/50 bg-[#302016] shadow-lg">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={35} className="text-orange-300" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="break-words text-xl font-black">
                  {displayName}
                </h1>

                {profile.username && (
                  <p className="mt-1 text-[10px] text-orange-200">
                    @{profile.username}
                  </p>
                )}

                <p className="mt-1 text-[10px] text-gray-400">
                  Local Guest Account
                </p>

                {profile.bio && (
                  <p className="mt-2 line-clamp-2 text-[10px] leading-4 text-gray-300">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                {
                  icon: Bookmark,
                  label: "WATCHLIST",
                  value: watchlist.length,
                },
                {
                  icon: Download,
                  label: "DOWNLOADS",
                  value: "OPEN",
                },
                {
                  icon: Clock3,
                  label: "HISTORY",
                  value: history.length,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-black/25 p-3 text-center"
                >
                  <item.icon
                    size={17}
                    className="mx-auto text-orange-300"
                  />
                  <p className="mt-2 text-sm font-black text-white">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[8px] font-bold tracking-wider text-gray-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-3">
              <span className="flex items-center gap-2 text-[10px] font-bold text-gray-300">
                <Wifi
                  size={14}
                  className={online ? "text-emerald-400" : "text-red-400"}
                />
                CONNECTION
              </span>

              <span
                className={`text-[9px] font-black ${
                  online ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {online ? "CONNECTED" : "OFFLINE"}
              </span>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-orange-300">
                QUICK ACCESS
              </p>
              <h2 className="mt-1 text-lg font-black">Your Space</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("profile-watchlist")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="rounded-xl border border-orange-500/20 bg-gradient-to-br from-[#21150f] to-[#12100f] p-4 text-left active:scale-[0.98]"
            >
              <Bookmark size={21} className="text-orange-300" />
              <p className="mt-3 text-xs font-black">My Watchlist</p>
              <p className="mt-1 text-[9px] text-gray-500">
                {watchlist.length} saved titles
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenDownloads}
              className="rounded-xl border border-red-500/20 bg-gradient-to-br from-[#21110f] to-[#12100f] p-4 text-left active:scale-[0.98]"
            >
              <Download size={21} className="text-red-300" />
              <p className="mt-3 text-xs font-black">My Downloads</p>
              <p className="mt-1 text-[9px] text-gray-500">
                Manage downloaded files
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("profile-history")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-[#101a22] to-[#111111] p-4 text-left active:scale-[0.98]"
            >
              <Clock3 size={21} className="text-blue-300" />
              <p className="mt-3 text-xs font-black">Recently Viewed</p>
              <p className="mt-1 text-[9px] text-gray-500">
                {history.length} recent items
              </p>
            </button>

            <button
              type="button"
              onClick={openEditProfile}
              className="rounded-xl border border-purple-500/20 bg-gradient-to-br from-[#1b1224] to-[#111111] p-4 text-left active:scale-[0.98]"
            >
              <UserRound size={21} className="text-purple-300" />
              <p className="mt-3 text-xs font-black">Edit Profile</p>
              <p className="mt-1 text-[9px] text-gray-500">
                Picture and information
              </p>
            </button>
          </div>
        </section>

        {/* Watchlist */}
        <section id="profile-watchlist">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-orange-300">
                YOUR LIBRARY
              </p>
              <h2 className="mt-1 text-lg font-black">My Watchlist</h2>
            </div>

            <span className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-[10px] font-black text-orange-300">
              {watchlist.length} SAVED
            </span>
          </div>

          {watchlist.length > 0 ? (
            <div className="space-y-2">
              {watchlist.map((item) => (
                <MediaRow
                  key={item.id}
                  item={item}
                  onOpen={() => openItem(item)}
                  onRemove={() => handleRemove(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.025] px-4 py-7 text-center">
              <Bookmark size={25} className="mx-auto text-gray-600" />
              <p className="mt-3 text-sm font-bold text-gray-300">
                Your Watchlist is empty
              </p>
              <p className="mt-1 text-[10px] text-gray-500">
                Add movies or series to your Watchlist.
              </p>
            </div>
          )}
        </section>

        {/* History */}
        <section id="profile-history">
          <div className="mb-3 flex items-center gap-2">
            <Clock3 size={17} className="text-orange-300" />
            <h2 className="text-lg font-black">Recently Viewed</h2>
          </div>

          {history.length > 0 ? (
            <div className="space-y-2">
              {history.slice(0, 10).map((item) => (
                <MediaRow
                  key={item.id}
                  item={item}
                  onOpen={() => openItem(item)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.025] px-4 py-6 text-center">
              <p className="text-xs font-semibold text-gray-400">
                No recently viewed content.
              </p>
            </div>
          )}
        </section>

        {/* Preferences */}
        <section>
          <SectionTitle
            title="Your Preferences"
            subtitle="Your locally saved entertainment preferences."
          />

          <div className="rounded-xl border border-white/10 bg-[#141414] p-3">
            <div className="flex items-center gap-3">
              <Globe size={18} className="text-orange-300" />
              <div className="flex-1">
                <p className="text-xs font-bold">Favourite Language</p>
                <p className="mt-1 text-[10px] text-gray-500">
                  {profile.favouriteLanguage}
                </p>
              </div>
            </div>

            {profile.favouriteGenres.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.favouriteGenres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-1.5 text-[9px] font-bold text-orange-200"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={openEditProfile}
              className="mt-4 text-[10px] font-black text-orange-300"
            >
              EDIT PREFERENCES →
            </button>
          </div>
        </section>

        {/* App & Support */}
        <section>
          <p className="mb-3 text-[9px] font-black tracking-[0.2em] text-orange-300">
            APP & SUPPORT
          </p>

          <div className="space-y-2">
            <MenuItem
              icon={Settings}
              title="App Settings"
              description="Live update, cache and storage management"
              onClick={onOpenSettings}
            />

            <MenuItem
              icon={CircleHelp}
              title="Help & Support"
              description="FAQ, troubleshooting and direct Telegram support"
              onClick={() => setView("help")}
            />

            <MenuItem
              icon={Info}
              title="About ChitroBari"
              description="Creators, app details and official links"
              onClick={() => setView("about")}
            />
          </div>
        </section>

        {/* More Options */}
        <section>
          <p className="mb-3 text-[9px] font-black tracking-[0.2em] text-orange-300">
            MORE OPTIONS
          </p>

          <div className="space-y-2">
            <MenuItem
              icon={Palette}
              title="Appearance"
              description="Profile accent and visual preferences"
              onClick={openEditProfile}
            />

            <MenuItem
              icon={Bell}
              title="Notification Settings"
              description="Manage app notification preferences"
              onClick={onOpenSettings}
            />

            <MenuItem
              icon={ShieldCheck}
              title="Privacy & Local Data"
              description="Understand where your profile data is stored"
              onClick={() => setView("about")}
            />

            <MenuItem
              icon={Database}
              title="Local Profile Storage"
              description="Profile information stays on this device"
              onClick={openEditProfile}
            />
          </div>
        </section>

        <section className="rounded-xl border border-orange-500/15 bg-[#17110e] p-4">
          <p className="text-[9px] font-black tracking-[0.22em] text-orange-300">
            FOUNDER & CREATOR
          </p>
          <h3 className="mt-2 text-base font-black text-white">
            INDRAJIT DEY
          </h3>
          <p className="mt-1 text-[10px] leading-5 text-gray-500">
            ChitroBari — Entertainment, Movies & Web Series.
          </p>
        </section>

        <p className="pb-2 text-center text-[9px] text-gray-600">
          CHITROBARI • YOUR ENTERTAINMENT SPACE
        </p>
      </div>
    </main>
  );
}
