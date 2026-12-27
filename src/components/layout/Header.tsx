
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  Film,
  House,
  Search,
  Clapperboard,
  UserRound,
  ShieldCheck,
  MessageSquare,
  ChevronRight,
  LogIn,
  LogOut,
  Bookmark,
  History,
  CircleHelp,
  Info,
  Settings,
  UserPlus,
  Mail,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const menuItems = [
  { label: "Home", href: "/home", icon: House },
  { label: "Search", href: "/search", icon: Search },
  { label: "Movies", href: "/movies", icon: Film },
  { label: "Web Series", href: "/series", icon: Clapperboard },
  { label: "Requests", href: "/request", icon: MessageSquare },
];

const profileItems = [
  { label: "My Watchlist", href: "/watchlist", icon: Bookmark },
  { label: "Watch History", href: "/history", icon: History },
  { label: "My Requests", href: "/request", icon: MessageSquare },
  { label: "Help & Support", href: "/contact", icon: CircleHelp },
  { label: "About ChitroBari", href: "/about", icon: Info },
];

function ChitroBariLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/home"
      aria-label="CHITROBARI Home"
      className={`block shrink-0 ${
        compact ? "w-[165px]" : "w-[210px] sm:w-[260px]"
      }`}
    >
      <Image
        src="/chitrobari-logo.png"
        alt="CHITROBARI"
        width={1536}
        height={432}
        priority
        sizes={compact ? "165px" : "(max-width: 640px) 210px, 260px"}
        className="!block !h-auto !w-full object-contain"
      />
    </Link>
  );
}

function ProfileAvatar({
  image,
  name,
  size = "normal",
}: {
  image?: string | null;
  name?: string | null;
  size?: "normal" | "large";
}) {
  const [imageError, setImageError] = useState(false);
  const dimension =
    size === "large" ? "h-[68px] w-[68px]" : "h-10 w-10";

  const initial =
    name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div
      className={`relative ${dimension} flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-orange-400/70 bg-gradient-to-br from-red-700 via-red-950 to-black font-black text-white shadow-[0_0_20px_rgba(249,80,20,0.35)]`}
    >
      {image && !imageError ? (
        <img
          src={image}
          alt={name || "Profile"}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span className="text-2xl">{initial}</span>
      )}
    </div>
  );
}

export default function Header() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = (
  session as unknown as {
    user?: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  } | null
)?.user;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const lastScrollY = useRef(0);

  const displayName =
    user?.name?.trim() ||
    user?.email?.split("@")[0] ||
    "ChitroBari User";

  const email = user?.email || "";
  const profileImage = user?.image || null;

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);
      const difference = currentScrollY - lastScrollY.current;

      if (currentScrollY < 100) {
        setHeaderVisible(true);
      } else if (drawerOpen || profileOpen) {
        setHeaderVisible(true);
      } else if (difference > 5) {
        setHeaderVisible(false);
      } else if (difference < -5) {
        setHeaderVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [drawerOpen, profileOpen]);

  const closeMenus = () => {
    setDrawerOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await authClient.signOut();
      closeMenus();
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("[ChitroBari] Logout failed:", error);
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* MAIN HEADER */}
      <header
        className={`cb-site-header fixed left-0 right-0 top-0 z-50 text-white transition-transform duration-300 ease-in-out ${
          headerVisible || drawerOpen || profileOpen
            ? "translate-y-0"
            : "-translate-y-full"
        }`}
      >
        <div className="cb-header-inner mx-auto flex h-[76px] max-w-7xl items-center justify-between px-3 sm:h-[84px] sm:px-6">
          {/* LEFT MENU */}
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(true);
              setProfileOpen(false);
              setHeaderVisible(true);
            }}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-500/50 bg-black/80 text-white transition hover:border-red-500 hover:bg-red-950/50 sm:h-12 sm:w-12"
          >
            <Menu size={27} strokeWidth={2.2} />
          </button>

          {/* CENTER LOGO */}
          <div className="flex min-w-0 flex-1 items-center justify-center px-2">
            <ChitroBariLogo />
          </div>

          {/* PROFILE BUTTON */}
          <button
            type="button"
            onClick={() => {
              setProfileOpen(true);
              setDrawerOpen(false);
              setHeaderVisible(true);
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-orange-400/60 bg-black/80 shadow-[0_0_15px_rgba(249,80,20,0.18)] transition hover:border-orange-300 sm:h-12 sm:w-12"
          >
            {user ? (
              <ProfileAvatar
                image={profileImage}
                name={displayName}
              />
            ) : (
              <UserRound size={23} className="text-orange-300" />
            )}
          </button>
        </div>
      </header>

      {/* HEADER SPACE */}
      <div
        aria-hidden="true"
        className="h-[76px] sm:h-[84px]"
      />

      {/* LEFT DRAWER BACKDROP */}
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm"
        />
      )}

      {/* LEFT NAVIGATION DRAWER */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] flex w-[82%] max-w-[340px] flex-col border-r border-orange-900/50 bg-[#090909] shadow-2xl transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-orange-500/20 px-4">
          <ChitroBariLogo compact />

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-500/30 bg-black text-white hover:border-red-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-orange-500/20 bg-gradient-to-r from-red-950/50 via-orange-950/20 to-black px-5 py-5">
          <p className="text-[10px] font-bold tracking-[0.2em] text-orange-400">
            ENTERTAINMENT
          </p>
          <h2 className="mt-2 text-xl font-black text-white">
            Explore ChitroBari
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Your entertainment destination
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-300 transition hover:bg-gradient-to-r hover:from-red-950/60 hover:to-orange-950/20 hover:text-white"
              >
                <Icon size={19} className="text-orange-400" />
                <span className="flex-1">{item.label}</span>
                <ChevronRight size={16} className="text-gray-600" />
              </Link>
            );
          })}

          <div className="my-3 border-t border-white/10" />

          <Link
            href="/"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-300 transition hover:bg-yellow-500/10 hover:text-white"
          >
            <ShieldCheck size={19} className="text-yellow-400" />
            Admin Access
            <ChevronRight size={16} className="ml-auto text-gray-600" />
          </Link>
        </nav>

        <div className="border-t border-orange-500/20 px-5 py-4">
          <p className="text-center text-[10px] tracking-wider text-gray-500">
            © {new Date().getFullYear()} CHITROBARI
          </p>
        </div>
      </aside>

      {/* PROFILE BACKDROP */}
      {profileOpen && (
        <button
          type="button"
          aria-label="Close profile panel"
          onClick={() => setProfileOpen(false)}
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-[3px]"
        />
      )}

      {/* RIGHT PROFILE SIDEBAR */}
      <aside
        aria-label="Profile menu"
        aria-hidden={!profileOpen}
        className={`fixed right-0 top-0 z-[90] flex h-[100dvh] w-[60vw] min-w-[240px] max-w-[420px] flex-col overflow-hidden border-l border-orange-600/40 bg-[#090909] shadow-2xl transition-transform duration-300 ease-in-out ${
          profileOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          backgroundImage:
            "linear-gradient(rgba(5,5,5,0.70), rgba(5,5,5,0.94)), url('/chitrobari-fire-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* SIDEBAR LOGO */}
        <div className="relative flex min-h-[88px] items-center justify-between border-b border-orange-500/30 bg-black/65 px-3 py-3 sm:px-4">
          <ChitroBariLogo compact />

          <button
            type="button"
            onClick={() => setProfileOpen(false)}
            aria-label="Close profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-orange-500/40 bg-black/70 text-white transition hover:border-red-400 hover:bg-red-950/60"
          >
            <X size={20} />
          </button>
        </div>

        {/* PROFILE INFORMATION */}
        <div className="border-b border-orange-500/25 bg-gradient-to-br from-red-950/70 via-black/70 to-orange-950/30 px-4 py-6">
          <div className="flex min-w-0 items-center gap-3">
            <ProfileAvatar
              image={profileImage}
              name={displayName}
              size="large"
            />

            <div className="min-w-0 flex-1">
              {isPending ? (
                <p className="text-sm text-gray-300">
                  Loading account...
                </p>
              ) : user ? (
                <>
                  <h2 className="break-words text-base font-extrabold leading-snug text-white">
                    {displayName}
                  </h2>

                  <div className="mt-2 flex min-w-0 items-start gap-1.5 text-orange-200">
                    <Mail
                      size={13}
                      className="mt-0.5 shrink-0"
                    />
                    <p className="break-all text-[11px] leading-relaxed text-gray-300">
                      {email}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-base font-extrabold text-white">
                    Welcome to ChitroBari
                  </h2>
                  <p className="mt-1 text-xs text-gray-300">
                    Login to access your account
                  </p>
                </>
              )}
            </div>
          </div>

          {/* ACCOUNT STATUS */}
          {!isPending && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-orange-500/25 bg-black/50 px-3 py-2">
              <Sparkles size={15} className="text-orange-400" />
              <span className="text-[11px] font-semibold text-orange-100">
                {user ? "ChitroBari Member" : "Guest Visitor"}
              </span>
            </div>
          )}

          {/* LOGIN / REGISTER */}
          {!isPending && !user && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={closeMenus}
                className="flex items-center justify-center gap-2 rounded-lg border border-orange-400/60 bg-gradient-to-r from-red-700 to-orange-600 px-2 py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
              >
                <LogIn size={15} />
                Login
              </Link>

              <Link
                href="/register"
                onClick={closeMenus}
                className="flex items-center justify-center gap-2 rounded-lg border border-orange-400/40 bg-black/60 px-2 py-3 text-xs font-bold text-white transition hover:bg-orange-950/50"
              >
                <UserPlus size={15} />
                Register
              </Link>
            </div>
          )}
        </div>

        {/* ACCOUNT MENU */}
        <div className="flex-1 overflow-y-auto bg-black/45 p-3">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-orange-300">
            MY ACCOUNT
          </p>

          <nav className="space-y-1">
            {profileItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeMenus}
                  className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-3.5 text-sm font-semibold text-gray-200 transition hover:border-orange-500/20 hover:bg-gradient-to-r hover:from-red-950/70 hover:to-orange-950/30 hover:text-white"
                >
                  <Icon
                    size={18}
                    className="shrink-0 text-orange-400 transition group-hover:text-orange-300"
                  />
                  <span className="min-w-0 flex-1 text-xs sm:text-sm">
                    {item.label}
                  </span>
                  <ChevronRight
                    size={15}
                    className="shrink-0 text-gray-600"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="my-4 border-t border-orange-500/20" />

          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-orange-300">
            WEBSITE
          </p>

          <Link
            href="/"
            onClick={closeMenus}
            className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-semibold text-gray-200 transition hover:bg-yellow-500/10"
          >
            <ShieldCheck size={18} className="text-yellow-400" />
            <span className="flex-1 text-xs sm:text-sm">
              Admin Access
            </span>
            <ChevronRight size={15} className="text-gray-600" />
          </Link>

          <Link
            href="/"
            onClick={closeMenus}
            className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-semibold text-gray-200 transition hover:bg-orange-500/10"
          >
            <Settings size={18} className="text-orange-300" />
            <span className="flex-1 text-xs sm:text-sm">
              Settings
            </span>
            <ChevronRight size={15} className="text-gray-600" />
          </Link>

          {/* LOGOUT */}
          {!isPending && user && (
            <>
              <div className="my-4 border-t border-orange-500/20" />

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 rounded-xl border border-red-500/30 bg-red-950/30 px-3 py-3.5 text-left text-sm font-bold text-red-200 transition hover:border-red-400/60 hover:bg-red-900/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut size={18} />
                <span className="flex-1 text-xs sm:text-sm">
                  {loggingOut ? "Logging out..." : "Logout"}
                </span>
                <ChevronRight size={15} className="text-red-400" />
              </button>
            </>
          )}
        </div>

        {/* SIDEBAR FOOTER */}
        <div className="border-t border-orange-500/25 bg-black/75 px-4 py-4">
          <p className="text-center text-[10px] font-bold tracking-wider text-orange-300">
            © {new Date().getFullYear()} CHITROBARI
          </p>
          <p className="mt-1 text-center text-[10px] text-gray-400">
            Entertainment • Movies • Web Series
          </p>
        </div>
      </aside>
    </>
  );
}
