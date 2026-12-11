
"use client";

import { useState } from "react";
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
} from "lucide-react";

const menuItems = [
  { label: "Home", href: "/home", icon: House },
  { label: "Search", href: "/search", icon: Search },
  { label: "Movies", href: "/movies", icon: Film },
  { label: "Web Series", href: "/series", icon: Clapperboard },
  { label: "Requests", href: "/requests", icon: MessageSquare },
];

function ChitroBariLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/home"
      aria-label="CHITROBARI Home"
      className={`cb-logo-link ${compact ? "cb-logo-compact" : ""}`}
    >
      <Image
        src="/chitrobari-logo.png"
        alt="CHITROBARI"
        width={1536}
        height={432}
        priority
        sizes={compact ? "165px" : "(max-width: 640px) 185px, 230px"}
        className="cb-logo-image"
      />
    </Link>
  );
}

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const closeMenus = () => {
    setDrawerOpen(false);
    setProfileOpen(false);
  };

  return (
    <>
      {/* MAIN HEADER */}
      <header className="cb-site-header sticky top-0 z-50 text-white">
        <div className="cb-header-inner mx-auto flex h-[68px] max-w-7xl items-center justify-between px-3 sm:px-6">

          {/* LEFT MENU BUTTON */}
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(true);
              setProfileOpen(false);
            }}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className="cb-menu-button flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/80 bg-black text-white"
          >
            <Menu size={25} strokeWidth={2.2} />
          </button>

          {/* CENTER CHITROBARI LOGO */}
          <div className="cb-header-brand">
            <ChitroBariLogo />
          </div>

          {/* RIGHT PROFILE BUTTON */}
          <div className="relative z-[80]">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((value) => !value);
                setDrawerOpen(false);
              }}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-white transition hover:bg-white/10"
            >
              <UserRound size={21} />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-12 z-[90] w-56 overflow-hidden rounded-xl border border-white/15 bg-[#111111] p-2 shadow-2xl">
                <div className="border-b border-white/10 px-3 py-3">
                  <p className="text-sm font-bold text-white">
                    ChitroBari Account
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    Account & website access
                  </p>
                </div>

                <Link
                  href="/"
                  onClick={closeMenus}
                  className="mt-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-200 hover:bg-white/5"
                >
                  <ShieldCheck size={17} className="text-yellow-400" />
                  Admin Access
                </Link>

                <Link
                  href="/"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-200 hover:bg-white/5"
                >
                  <LogIn size={17} className="text-red-400" />
                  Login / Change Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* DRAWER BACKDROP */}
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-[2px]"
        />
      )}

      {/* SIDE DRAWER */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] flex w-[82%] max-w-[340px] flex-col border-r border-white/10 bg-[#090909] shadow-2xl transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* DRAWER HEADER */}
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-4">
          <ChitroBariLogo compact />

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-200 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* DRAWER INTRO */}
        <div className="border-b border-white/10 bg-white/[0.03] px-5 py-5">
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

        {/* NAVIGATION */}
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

        {/* DRAWER FOOTER */}
        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-center text-[10px] tracking-wider text-gray-500">
            © {new Date().getFullYear()} CHITROBARI
          </p>
        </div>
      </aside>

      {/* PROFILE OUTSIDE CLICK */}
      {profileOpen && (
        <button
          type="button"
          aria-label="Close profile menu"
          onClick={() => setProfileOpen(false)}
          className="fixed inset-0 z-40 cursor-default"
        />
      )}
    </>
  );
}
