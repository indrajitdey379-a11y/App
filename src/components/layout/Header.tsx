
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  Bookmark,
  History,
  CircleHelp,
  Info,
  Settings,
  UserPlus,
} from "lucide-react";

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
  { label: "Report a Problem", href: "/contact", icon: CircleHelp },
  { label: "About ChitroBari", href: "/about", icon: Info },
];

function ChitroBariLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/home"
      aria-label="CHITROBARI Home"
      className={`block shrink-0 ${
        compact ? "w-[175px]" : "w-[210px] sm:w-[260px]"
      }`}
    >
      <Image
        src="/chitrobari-logo.png"
        alt="CHITROBARI"
        width={1536}
        height={432}
        priority
        sizes={compact ? "175px" : "(max-width: 640px) 210px, 260px"}
        className="!block !h-auto !w-full object-contain"
      />
    </Link>
  );
}

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);

  const lastScrollY = useRef(0);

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

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [drawerOpen, profileOpen]);

  const closeMenus = () => {
    setDrawerOpen(false);
    setProfileOpen(false);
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

          {/* LEFT MENU BUTTON */}
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(true);
              setProfileOpen(false);
              setHeaderVisible(true);
            }}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className="cb-menu-button flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/80 bg-black text-white transition hover:border-red-500 hover:bg-red-950/30 sm:h-12 sm:w-12"
          >
            <Menu size={27} strokeWidth={2.2} />
          </button>

          {/* CENTER LOGO */}
          <div className="cb-header-brand flex min-w-0 flex-1 items-center justify-center px-2">
            <ChitroBariLogo />
          </div>

          {/* RIGHT PROFILE BUTTON */}
          <button
            type="button"
            onClick={() => {
              setProfileOpen(true);
              setDrawerOpen(false);
              setHeaderVisible(true);
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-white transition hover:border-red-500 hover:bg-red-950/30 sm:h-12 sm:w-12"
          >
            <UserRound size={23} />
          </button>
        </div>
      </header>

      {/* HEADER SPACING */}
      <div aria-hidden="true" className="h-[76px] sm:h-[84px]" />

      {/* LEFT DRAWER BACKDROP */}
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-[2px]"
        />
      )}

      {/* LEFT NAVIGATION DRAWER */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] flex w-[82%] max-w-[340px] flex-col border-r border-red-950/50 bg-[#090909] shadow-2xl transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-4">
          <ChitroBariLogo compact />

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-200 transition hover:border-red-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-white/10 bg-red-950/10 px-5 py-5">
          <p className="text-[10px] font-bold tracking-[0.2em] text-red-400">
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
                className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-300 transition hover:bg-red-500/10 hover:text-white"
              >
                <Icon size={19} className="text-red-400" />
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

        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-center text-[10px] tracking-wider text-gray-500">
            © {new Date().getFullYear()} CHITROBARI
          </p>
        </div>
      </aside>

      {/* PROFILE DRAWER BACKDROP */}
      {profileOpen && (
        <button
          type="button"
          aria-label="Close profile panel"
          onClick={() => setProfileOpen(false)}
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-[3px]"
        />
      )}

      {/* RIGHT PROFILE DRAWER */}
      <aside
        aria-label="Profile menu"
        aria-hidden={!profileOpen}
        className={`fixed right-0 top-0 z-[90] flex h-[100dvh] w-[min(60vw,420px)] min-w-[280px] max-w-[420px] flex-col overflow-hidden border-l border-red-900/50 bg-[#090909] shadow-2xl transition-transform duration-300 ease-in-out ${
          profileOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          backgroundImage:
            "linear-gradient(rgba(5,5,5,0.78), rgba(5,5,5,0.94)), url('/chitrobari-fire-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* PROFILE TOP HEADER */}
        <div className="relative flex min-h-[90px] items-center justify-between border-b border-white/15 bg-black/45 px-4 py-3">
          <ChitroBariLogo compact />

          <button
            type="button"
            onClick={() => setProfileOpen(false)}
            aria-label="Close profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-red-500 hover:bg-red-950/60"
          >
            <X size={21} />
          </button>
        </div>

        {/* PROFILE INTRO */}
        <div className="border-b border-white/10 bg-black/40 px-5 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-red-400/50 bg-black/70">
              <UserRound size={29} className="text-red-300" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-white">
                ChitroBari Account
              </h2>
              <p className="mt-1 text-xs text-gray-300">
                Your personal entertainment space
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              href="/login"
              onClick={closeMenus}
              className="flex items-center justify-center gap-2 rounded-lg border border-red-400/50 bg-red-600/20 px-3 py-3 text-xs font-bold text-white transition hover:bg-red-600/40"
            >
              <LogIn size={16} />
              Login
            </Link>

            <Link
              href="/login"
              onClick={closeMenus}
              className="flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-black/50 px-3 py-3 text-xs font-bold text-white transition hover:bg-white/10"
            >
              <UserPlus size={16} />
              Create Account
            </Link>
          </div>
        </div>

        {/* PROFILE MENU */}
        <div className="flex-1 overflow-y-auto bg-black/35 p-3">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-red-300">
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
                  className="flex items-center gap-3 rounded-xl border border-transparent px-4 py-3.5 text-sm font-semibold text-gray-200 transition hover:border-red-500/20 hover:bg-red-500/15 hover:text-white"
                >
                  <Icon size={19} className="text-red-300" />
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight size={16} className="text-gray-500" />
                </Link>
              );
            })}
          </nav>

          <div className="my-4 border-t border-white/15" />

          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-red-300">
            WEBSITE
          </p>

          <Link
            href="/"
            onClick={closeMenus}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-200 transition hover:bg-yellow-500/10"
          >
            <ShieldCheck size={19} className="text-yellow-400" />
            <span className="flex-1">Admin Access</span>
            <ChevronRight size={16} className="text-gray-500" />
          </Link>

          <Link
            href="/"
            onClick={closeMenus}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-200 transition hover:bg-white/10"
          >
            <Settings size={19} className="text-gray-300" />
            <span className="flex-1">Settings</span>
            <ChevronRight size={16} className="text-gray-500" />
          </Link>
        </div>

        {/* PROFILE FOOTER */}
        <div className="border-t border-white/15 bg-black/65 px-5 py-4">
          <p className="text-center text-[10px] tracking-wider text-gray-400">
            © {new Date().getFullYear()} CHITROBARI
          </p>
          <p className="mt-1 text-center text-[10px] text-gray-500">
            Entertainment • Movies • Web Series
          </p>
        </div>
      </aside>
    </>
  );
}
