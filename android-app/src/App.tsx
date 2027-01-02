
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  UserRound,
  ShieldCheck,
  WifiOff,
  Film,
  LogOut,
  LockKeyhole,
} from "lucide-react";

import {
  unlockAudio,
  playOpeningSound,
  playButtonSound,
} from "./lib/sound-manager";

import InternetStatus from "./components/InternetStatus";
import HomePage from "./components/HomePage";
import SearchPage from "./components/SearchPage";
import MediaDetailPage from "./components/media/MediaDetailPage";
import WatchActionPage from "./components/WatchActionPage";
import DownloadsPage from "./components/DownloadsPage";
import ProfilePage from "./components/ProfilePage";
import SettingsPage from "./components/SettingsPage";
import EditProfilePage from "./components/EditProfilePage";
import AppearancePage from "./components/AppearancePage";
import NotificationSettingsPage from "./components/NotificationSettingsPage";
import PrivacyDataPage from "./components/PrivacyDataPage";
import HelpSupportPage from "./components/HelpSupportPage";
import AboutPage from "./components/AboutPage";
import WatchlistPage from "./components/WatchlistPage";
import RecentlyViewedPage from "./components/RecentlyViewedPage";

import AppBottomNavigation, {
  type AppTab,
} from "./components/AppBottomNavigation";

import AppFooter from "./components/AppFooter";

import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { LiveUpdate } from "@capawesome/capacitor-live-update";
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

type AppStep = "checking" | "notice" | "name" | "home";

interface TabHistoryEntry {
  tab: AppTab;
  scrollY: number;
}

interface MediaHistoryEntry {
  media: Media | null;
  scrollY: number;
}

type ProfilePageName =
  | "settings"
  | "edit-profile"
  | "appearance"
  | "notifications"
  | "privacy"
  | "help"
  | "about"
  | "watchlist"
  | "history";

interface ProfileHistoryEntry {
  page: ProfilePageName;
  scrollY: number;
}

export default function App() {
  // Native Android Live Update readiness.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let active = true;

    LiveUpdate.ready()
      .then((result) => {
        if (!active) return;

        if (result.rollback) {
          console.warn(
            "[ChitroBari OTA] Previous update was rolled back."
          );
        } else {
          console.log(
            "[ChitroBari OTA] App is ready.",
            result.currentBundleId
          );
        }
      })
      .catch((error) => {
        console.error(
          "[ChitroBari OTA] Ready check failed:",
          error
        );
      });

    return () => {
      active = false;
    };
  }, []);

  const [step, setStep] = useState<AppStep>("checking");
  const [name, setName] = useState("");
  const [guest, setGuest] = useState<GuestSession | null>(null);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(navigator.onLine);

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [fileError, setFileError] = useState("");

  const [profilePage, setProfilePage] =
    useState<ProfilePageName | null>(null);

  const [visitedTabs, setVisitedTabs] = useState<Set<AppTab>>(
    () => new Set<AppTab>(["home"])
  );

  // Profile থেকে নাম পরিবর্তন হলে Guest session ও Header আপডেট হবে।
  useEffect(() => {
    const handleProfileNameChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ name?: string }>;
      const updatedName = customEvent.detail?.name?.trim();

      if (!updatedName) return;

      setGuest((previous) => {
        if (!previous) return previous;

        const updatedGuest = {
          ...previous,
          name: updatedName,
        };

        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(updatedGuest)
          );
        } catch {
          console.error("Unable to sync profile name.");
        }

        return updatedGuest;
      });
    };

    window.addEventListener(
      "chitrobari:profile-name-change",
      handleProfileNameChange
    );

    return () => {
      window.removeEventListener(
        "chitrobari:profile-name-change",
        handleProfileNameChange
      );
    };
  }, []);

  // প্রতিটি Tab-এর আগের অবস্থান।
  const tabHistory = useRef<TabHistoryEntry[]>([]);

  // Details page-এর navigation history।
  const mediaHistory = useRef<MediaHistoryEntry[]>([]);

  // Profile page-এর navigation history।
  const profileHistory = useRef<ProfileHistoryEntry[]>([]);

  // Back করার পর আগের scroll position restore হবে।
  const pendingScrollRestore = useRef<number | null>(null);

  useEffect(() => {
    if (pendingScrollRestore.current === null) return;

    const scrollY = pendingScrollRestore.current;
    pendingScrollRestore.current = null;

    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({
        top: scrollY,
        behavior: "instant",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [selectedMedia, activeTab, profilePage]);

  // Android notification থেকে Downloads খুলবে।
  useEffect(() => {
    let active = true;
    let listener: { remove: () => Promise<void> } | undefined;

    const openDownloads = (url?: string | null) => {
      if (!url?.startsWith("chitrobari://downloads")) return;

      setProfilePage(null);
      profileHistory.current = [];

      setSelectedFile(null);
      setSelectedMedia(null);
      setFileError("");
      setActiveTab("downloads");

      setVisitedTabs((previous) =>
        new Set(previous).add("downloads")
      );

      tabHistory.current = [];
      mediaHistory.current = [];
      pendingScrollRestore.current = null;

      window.scrollTo({ top: 0, behavior: "instant" });
    };

    CapacitorApp.getLaunchUrl()
      .then((result) => {
        if (active) openDownloads(result?.url);
      })
      .catch(() => {});

    CapacitorApp.addListener("appUrlOpen", (event) => {
      if (active) openDownloads(event.url);
    }).then((handle) => {
      if (active) listener = handle;
      else void handle.remove();
    });

    return () => {
      active = false;
      if (listener) void listener.remove();
    };
  }, []);

  // Guest session check.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const session = JSON.parse(saved) as GuestSession;

        if (
          session &&
          typeof session.id === "string" &&
          typeof session.name === "string" &&
          session.id.trim() &&
          session.name.trim()
        ) {
          setGuest(session);
          setStep("home");
          return;
        }
      }

      localStorage.removeItem(STORAGE_KEY);
      setStep("notice");
    } catch {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage cleanup errors.
      }

      setStep("notice");
    }
  }, []);

  // Opening sound.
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

  // Button sound.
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

  // Internet status.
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
      setActiveTab("home");
      setVisitedTabs(new Set<AppTab>(["home"]));
      setError("");
    } catch {
      setError("Unable to save Guest session on this device.");
    }
  }

  function logoutGuest() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      setError("Unable to clear the Guest session.");
      return;
    }

    setGuest(null);
    setName("");
    setSelectedMedia(null);
    setSelectedFile(null);
    setProfilePage(null);
    setFileError("");

    setActiveTab("home");
    setVisitedTabs(new Set<AppTab>(["home"]));

    tabHistory.current = [];
    mediaHistory.current = [];
    profileHistory.current = [];
    pendingScrollRestore.current = null;

    setError("");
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
    setSelectedFile({ variant, title, quality });

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openMedia(media: Media) {
    // আগের Details অথবা মূল Tab-এর অবস্থান stack-এ রাখবে।
    mediaHistory.current.push({
      media: selectedMedia,
      scrollY: window.scrollY,
    });

    pendingScrollRestore.current = null;

    setSelectedFile(null);
    setSelectedMedia(media);
    setFileError("");

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Profile-এর আলাদা পেজ খোলা।
  function openProfilePage(page: ProfilePageName) {
    if (profilePage) {
      profileHistory.current.push({
        page: profilePage,
        scrollY: window.scrollY,
      });
    } else {
      profileHistory.current = [];
    }

    setProfilePage(page);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Profile-এর আগের পেজে ফিরে যাওয়া।
  function closeProfilePage() {
    const previous = profileHistory.current.pop();

    if (previous) {
      pendingScrollRestore.current = previous.scrollY;
      setProfilePage(previous.page);
    } else {
      pendingScrollRestore.current = 0;
      setProfilePage(null);
    }
  }

  function goBack() {
    // Watch/Download action থেকে Details-এ।
    if (selectedFile) {
      setSelectedFile(null);
      setFileError("");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    // Details থেকে আগের Details অথবা আগের পেজে।
    if (selectedMedia) {
      const previous = mediaHistory.current.pop();

      if (previous) {
        pendingScrollRestore.current = previous.scrollY;
        setSelectedMedia(previous.media);
      } else {
        pendingScrollRestore.current = 0;
        setSelectedMedia(null);
      }

      setFileError("");
      return;
    }

    // Profile-এর ভিতরের পেজ থেকে আগের পেজে।
    if (profilePage) {
      closeProfilePage();
      return;
    }

    // Tab থেকে আগের Tab-এ।
    if (activeTab !== "home") {
      const previous = tabHistory.current.pop();

      if (previous) {
        pendingScrollRestore.current = previous.scrollY;
        setActiveTab(previous.tab);
      } else {
        pendingScrollRestore.current = 0;
        setActiveTab("home");
      }

      return;
    }
  }

  function changeTab(tab: AppTab) {
    if (tab === activeTab && !selectedMedia && !selectedFile) {
      setProfilePage(null);
      profileHistory.current = [];

      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // বর্তমান Tab ও তার scroll position সংরক্ষণ।
    if (tab !== activeTab) {
      tabHistory.current.push({
        tab: activeTab,
        scrollY: window.scrollY,
      });
    }

    setVisitedTabs((previous) => {
      const next = new Set(previous);
      next.add(tab);
      return next;
    });

    setProfilePage(null);
    profileHistory.current = [];

    setSelectedFile(null);
    setSelectedMedia(null);
    setFileError("");

    // নতুন Tab-এ গেলে আগের Details history আর ব্যবহার হবে না।
    mediaHistory.current = [];
    pendingScrollRestore.current = null;

    setActiveTab(tab);

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Android hardware Back button.
  useEffect(() => {
    if (step !== "home") return;

    let listener: { remove: () => Promise<void> } | undefined;

    CapacitorApp.addListener("backButton", () => {
      if (
        profilePage ||
        selectedFile ||
        selectedMedia ||
        activeTab !== "home"
      ) {
        goBack();
      } else {
        void CapacitorApp.minimizeApp();
      }
    }).then((handle) => {
      listener = handle;
    });

    return () => {
      if (listener) void listener.remove();
    };
  }, [step, selectedFile, selectedMedia, activeTab, profilePage]);

  const mediaId = selectedMedia
    ? String(selectedMedia._id || selectedMedia.slug || "")
    : "";

  // Initial loading screen.
  if (step === "checking") {
    return (
      <main className="fixed inset-0 flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#080611] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(112,49,160,0.22),transparent_65%)]" />

        <div className="relative flex flex-col items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-purple-400/30 bg-purple-500/10 shadow-[0_0_45px_rgba(139,92,246,0.2)]">
            <Film size={42} className="text-purple-200" />
          </div>

          <div className="text-center">
            <h1 className="text-xl font-black tracking-[0.22em]">
              CHITROBARI
            </h1>
            <p className="mt-2 text-xs tracking-widest text-purple-200/60">
              PREPARING YOUR CINEMATIC EXPERIENCE
            </p>
          </div>

          <div className="h-1 w-32 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-purple-400" />
          </div>
        </div>
      </main>
    );
  }

  // Guest entry screens.
  if (step !== "home") {
    return (
      <>
        <InternetStatus />

        <main className="relative flex min-h-[100svh] items-center justify-center overflow-x-hidden bg-[#080611] px-5 py-8 text-white">
          <div className="pointer-events-none fixed inset-0">
            <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(8,5,19,0.92),rgba(18,7,29,0.84),rgba(5,3,13,0.96))]" />
            <div className="absolute -left-28 top-10 h-72 w-72 rounded-full bg-purple-700/15 blur-[100px]" />
            <div className="absolute -right-28 bottom-10 h-72 w-72 rounded-full bg-fuchsia-700/10 blur-[100px]" />
            <div className="absolute inset-0 opacity-20 [background-image:url('/chitrobari-fire-bg.png')] [background-position:center] [background-size:cover]" />
          </div>

          <section className="relative z-10 mx-auto flex w-full max-w-md flex-col">
            <header className="mb-7 flex flex-col items-center text-center">
              <div className="mb-4 flex h-[68px] w-[68px] items-center justify-center rounded-[22px] border border-purple-300/30 bg-gradient-to-br from-purple-500/20 to-fuchsia-500/10 shadow-[0_0_35px_rgba(147,51,234,0.16)]">
                <Film size={38} strokeWidth={1.8} className="text-purple-100" />
              </div>

              <h1 className="text-2xl font-black tracking-[0.16em]">
                CHITROBARI
              </h1>

              <p className="mt-2 text-[10px] font-semibold tracking-[0.22em] text-purple-200/65">
                ENTER YOUR CINEMATIC UNIVERSE
              </p>

              <div className="mt-4 flex items-center gap-3">
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-purple-400/60" />
                <span className="h-1.5 w-1.5 rounded-full bg-purple-300" />
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-purple-400/60" />
              </div>
            </header>

            <div className="rounded-[25px] border border-purple-300/20 bg-[#100b1c]/90 p-6 shadow-[0_22px_65px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:p-7">
              {step === "notice" && (
                <>
                  <div className="mb-7 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-300/20 bg-purple-500/10">
                      <ShieldCheck size={25} className="text-purple-200" />
                    </div>

                    <p className="text-[10px] font-bold tracking-[0.24em] text-purple-300">
                      GUEST ACCESS
                    </p>

                    <h2 className="mt-2 text-xl font-extrabold">
                      Welcome to ChitroBari
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-purple-100/55">
                      Your entertainment experience starts here.
                    </p>
                  </div>

                  <div className="space-y-4 rounded-2xl border border-white/5 bg-black/20 p-4">
                    <div className="flex items-start gap-3">
                      <UserRound className="mt-0.5 shrink-0 text-purple-300" size={19} />
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Guest Account
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-gray-400">
                          Enter your name to access the Android app.
                        </p>
                      </div>
                    </div>

                    <div className="h-px bg-white/5" />

                    <div className="flex items-start gap-3">
                      <LockKeyhole className="mt-0.5 shrink-0 text-purple-300" size={19} />
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Local Device Session
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-gray-400">
                          Your Guest session is stored locally on this device.
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-center text-[11px] leading-5 text-gray-500">
                    Google authorization and website account login are not
                    available in the Android app.
                  </p>

                  <button
                    type="button"
                    onClick={() => setStep("name")}
                    className="mt-6 flex min-h-[54px] w-full items-center justify-center gap-3 rounded-xl border border-purple-300/40 bg-gradient-to-r from-[#7135a3] to-[#a044c5] px-4 text-sm font-extrabold tracking-wide text-white shadow-[0_8px_28px_rgba(147,51,234,0.22)] transition active:scale-[0.98]"
                  >
                    CONTINUE AS GUEST
                    <ArrowRight size={19} />
                  </button>
                </>
              )}

              {step === "name" && (
                <>
                  <div className="mb-7 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-300/20 bg-purple-500/10">
                      <UserRound size={24} className="text-purple-200" />
                    </div>

                    <p className="text-[10px] font-bold tracking-[0.24em] text-purple-300">
                      PERSONALIZE YOUR EXPERIENCE
                    </p>

                    <h2 className="mt-2 text-xl font-extrabold">
                      What should we call you?
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                      Enter your name to continue.
                    </p>
                  </div>

                  <form
                    className="space-y-4"
                    onSubmit={(event) => {
                      event.preventDefault();
                      continueAsGuest();
                    }}
                  >
                    <label
                      htmlFor="guest-name"
                      className="block text-xs font-bold text-purple-100/80"
                    >
                      YOUR NAME
                    </label>

                    <div className="flex h-[54px] items-center gap-3 rounded-xl border border-purple-300/20 bg-black/30 px-4 focus-within:border-purple-400/70">
                      <UserRound size={19} className="shrink-0 text-purple-300" />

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
                        className="h-full min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                        required
                      />
                    </div>

                    {error && (
                      <p className="rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-xs text-red-300">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="flex min-h-[54px] w-full items-center justify-center gap-3 rounded-xl border border-purple-300/40 bg-gradient-to-r from-[#7135a3] to-[#a044c5] px-4 text-sm font-extrabold tracking-wide text-white shadow-[0_8px_28px_rgba(147,51,234,0.22)] transition active:scale-[0.98]"
                    >
                      ENTER CHITROBARI
                      <ArrowRight size={19} />
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => {
                      setStep("notice");
                      setError("");
                    }}
                    className="mt-5 w-full py-2 text-xs font-semibold text-gray-400 transition hover:text-white"
                  >
                    ← Back
                  </button>
                </>
              )}
            </div>

            <footer className="mt-7 text-center">
              <p className="text-[11px] font-black tracking-[0.35em] text-purple-100/70">
                CHITROBARI
              </p>
              <p className="mt-2 text-[9px] tracking-wider text-gray-500">
                ENTERTAINMENT • MOVIES • WEB SERIES
              </p>
              <p className="mt-2 text-[9px] text-gray-600">
                © {new Date().getFullYear()} ChitroBari. All rights reserved.
              </p>
            </footer>
          </section>
        </main>
      </>
    );
  }

  const showHome =
    !selectedMedia &&
    !selectedFile &&
    (activeTab === "home" ||
      activeTab === "movies" ||
      activeTab === "series");

  const showSearch =
    activeTab === "search" &&
    !selectedMedia &&
    !selectedFile;

  const showProfile =
    activeTab === "profile" &&
    !selectedMedia &&
    !selectedFile &&
    !profilePage;

  const showProfileSubpage =
    !!profilePage &&
    !selectedMedia &&
    !selectedFile;

  return (
    <div className="min-h-[100svh] bg-[#090909] pb-28 text-white">
      <InternetStatus />

      <header
        className="sticky top-0 z-40 flex items-center justify-between border-b border-orange-500/20 bg-black/95 px-4 py-3 backdrop-blur-xl"
        style={{
          paddingTop: "max(env(safe-area-inset-top), 10px)",
        }}
      >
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

          {!online && <WifiOff size={15} className="text-red-400" />}
        </div>

        <button
          type="button"
          onClick={logoutGuest}
          className="flex shrink-0 items-center gap-2 rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-2 text-[10px] font-black text-red-200"
        >
          <LogOut size={14} />
          EXIT
        </button>
      </header>

      <div className="min-h-[70svh]">
        {visitedTabs.has("home") && (
          <div className={showHome && activeTab === "home" ? "block" : "hidden"}>
            <HomePage mode="home" onOpenMedia={openMedia} />
          </div>
        )}

        {visitedTabs.has("movies") && (
          <div className={showHome && activeTab === "movies" ? "block" : "hidden"}>
            <HomePage mode="movies" onOpenMedia={openMedia} />
          </div>
        )}

        {visitedTabs.has("series") && (
          <div className={showHome && activeTab === "series" ? "block" : "hidden"}>
            <HomePage mode="series" onOpenMedia={openMedia} />
          </div>
        )}

        {visitedTabs.has("search") && (
          <div className={showSearch ? "block" : "hidden"}>
            <SearchPage onOpenMedia={openMedia} />
          </div>
        )}

        {showProfile && (
          <ProfilePage
            guestName={guest?.name || "Guest"}
            online={online}
            onOpenMedia={openMedia}
            onOpenDownloads={() => changeTab("downloads")}
            onOpenSettings={() => openProfilePage("settings")}
            onOpenHelp={() => openProfilePage("help")}
            onOpenEditProfile={() => openProfilePage("edit-profile")}
            onOpenAbout={() => openProfilePage("about")}
            onOpenWatchlist={() => openProfilePage("watchlist")}
            onOpenHistory={() => openProfilePage("history")}
            onOpenAppearance={() => openProfilePage("appearance")}
            onOpenNotifications={() => openProfilePage("notifications")}
            onOpenPrivacy={() => openProfilePage("privacy")}
          />
        )}

        {showProfileSubpage && profilePage === "settings" && (
          <SettingsPage onBack={closeProfilePage} />
        )}

        {showProfileSubpage && profilePage === "edit-profile" && (
          <EditProfilePage onBack={closeProfilePage} />
        )}

        {showProfileSubpage && profilePage === "appearance" && (
          <AppearancePage onBack={closeProfilePage} />
        )}

        {showProfileSubpage && profilePage === "notifications" && (
          <NotificationSettingsPage onBack={closeProfilePage} />
        )}

        {showProfileSubpage && profilePage === "privacy" && (
          <PrivacyDataPage onBack={closeProfilePage} />
        )}

        {showProfileSubpage && profilePage === "help" && (
          <HelpSupportPage
            online={online}
            onBack={closeProfilePage}
            onOpenDownloads={() => changeTab("downloads")}
          />
        )}

        {showProfileSubpage && profilePage === "about" && (
          <AboutPage onBack={closeProfilePage} />
        )}

        {showProfileSubpage && profilePage === "watchlist" && (
          <WatchlistPage
            onBack={closeProfilePage}
            onOpenMedia={openMedia}
          />
        )}

        {showProfileSubpage && profilePage === "history" && (
          <RecentlyViewedPage
            onBack={closeProfilePage}
            onOpenMedia={openMedia}
          />
        )}

        {activeTab === "downloads" && !selectedFile && !selectedMedia && (
          <DownloadsPage onBack={goBack} />
        )}

        {selectedFile && (
          <WatchActionPage
            fileId={selectedFile.variant.id}
            title={selectedFile.title}
            quality={selectedFile.quality}
            onBack={goBack}
            onDownloadStarted={() => {
              changeTab("downloads");
            }}
          />
        )}

        {selectedMedia && (
          <>
            <MediaDetailPage
              id={mediaId}
              onBack={goBack}
              onSelectFile={openFile}
            />

            {fileError && (
              <div className="fixed inset-x-4 bottom-28 z-[120] mx-auto max-w-lg rounded-xl border border-red-500/30 bg-[#180d10] p-4 shadow-2xl">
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
        )}
      </div>

      <AppFooter onNavigate={changeTab} />

      <AppBottomNavigation
        activeTab={activeTab}
        onChange={changeTab}
      />
    </div>
  );
}
