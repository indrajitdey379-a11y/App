"use client";

import { useState } from "react";
import Link from "next/link";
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

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#090910]/95 text-white backdrop-blur-xl">
        <div className="mx-auto flex h-[62px] max-w-7xl items-center justify-between px-3 sm:px-6">

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(true);
                setProfileOpen(false);
              }}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-200 hover:bg-violet-600/20"
            >
              <Menu size={23} />
            </button>

            <Link
              href="/home"
              className="flex items-center gap-2"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600">
                <Film size={21} />
              </span>

              <span className="text-lg font-black tracking-tight">
                CHITRO<span className="text-violet-400">BARI</span>
              </span>
            </Link>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((value) => !value);
                setDrawerOpen(false);
              }}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20"
            >
              <UserRound size={21} />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-12 z-[70] w-56 overflow-hidden rounded-xl border border-white/10 bg-[#171522] p-2 shadow-2xl">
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
                  onClick={() => setProfileOpen(false)}
                  className="mt-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-200 hover:bg-white/5"
                >
                  <ShieldCheck size={17} className="text-amber-300" />
                  Admin Access
                </Link>

                <Link
                  href="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-200 hover:bg-white/5"
                >
                  <LogIn size={17} className="text-violet-300" />
                  Login / Change Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* BACKDROP */}
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-[2px]"
        />
      )}

      {/* SIDE DRAWER */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] flex w-[82%] max-w-[340px] flex-col border-r border-white/10 bg-[#10101a] shadow-2xl transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-5">
          <Link
            href="/home"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600">
              <Film size={21} />
            </span>
            <span className="text-lg font-black">
              CHITRO<span className="text-violet-400">BARI</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-gray-300 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-white/10 bg-violet-500/[0.06] px-5 py-5">
          <p className="text-[10px] font-bold tracking-[0.2em] text-violet-300">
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
                className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-300 transition hover:bg-violet-500/10 hover:text-white"
              >
                <Icon size={19} className="text-violet-300" />
                <span className="flex-1">{item.label}</span>
                <ChevronRight size={16} className="text-gray-600" />
              </Link>
            );
          })}

          <div className="my-3 border-t border-white/10" />

          <Link
            href="/"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-300 transition hover:bg-amber-500/10 hover:text-white"
          >
            <ShieldCheck size={19} className="text-amber-300" />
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

      {/* CLOSE PROFILE MENU ON OUTSIDE CLICK */}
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
