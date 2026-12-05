
import Link from "next/link";
import {
  Film,
  Send,
  Github,
  House,
  Search,
  Clapperboard,
  ChevronRight,
  ArrowUp,
  ShieldCheck,
} from "lucide-react";

const footerLinks = [
  { label: "Home", href: "/home", icon: House },
  { label: "Search", href: "/search", icon: Search },
  { label: "Movies", href: "/movies", icon: Film },
  { label: "Web Series", href: "/series", icon: Clapperboard },
];

export default function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden border-t border-white/10 bg-[#090912] text-white">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-violet-600/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-purple-600/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">

          {/* Brand Section */}
          <div className="lg:col-span-2">

            <Link
              href="/home"
              className="mb-6 inline-flex items-center gap-3"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 shadow-lg shadow-violet-600/20">
                <Film size={29} className="text-white" />
              </span>

              <span className="text-3xl font-black tracking-tight">
                CHITRO
                <span className="text-violet-400">BARI</span>
              </span>
            </Link>

            <p className="max-w-md text-sm leading-7 text-gray-400">
              Welcome to ChitroBari — your entertainment destination.
              Explore movies and web series together in one place.
              Discover new titles and enjoy a simple browsing experience.
            </p>

            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              <span className="text-xs font-semibold text-violet-300">
                CHITROBARI OFFICIAL
              </span>
            </div>

          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-6 text-lg font-bold">
              Explore
            </h3>

            <div className="space-y-4">
              {footerLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex w-fit items-center gap-3 text-sm text-gray-400 transition hover:translate-x-1 hover:text-violet-400"
                  >
                    <Icon
                      size={17}
                      className="text-violet-400"
                    />

                    <span>{link.label}</span>

                    <ChevronRight
                      size={14}
                      className="opacity-0 transition group-hover:opacity-100"
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Connect */}
          <div>
            <h3 className="mb-6 text-lg font-bold">
              Connect With Us
            </h3>

            <p className="mb-5 text-sm leading-6 text-gray-400">
              Follow ChitroBari for official updates and announcements.
            </p>

            <div className="flex flex-wrap gap-3">

              <a
                href="https://t.me/ChitroBari_Official"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ChitroBari Telegram"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-300 transition hover:border-violet-500 hover:bg-violet-600 hover:text-white"
              >
                <Send size={20} />
              </a>

              <a
                href="https://github.com/indrajitdey379-a11y/App"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Repository"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-300 transition hover:border-violet-500 hover:bg-violet-600 hover:text-white"
              >
                <Github size={20} />
              </a>

            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-gray-500">
              <ShieldCheck size={15} className="text-violet-400" />
              Official ChitroBari Community
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="my-10 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Bottom Section */}
        <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">

          <div>
            <p className="text-sm font-semibold text-gray-300">
              © {new Date().getFullYear()} ChitroBari
            </p>

            <p className="mt-1 text-xs text-gray-500">
              All rights reserved.
            </p>
          </div>

          <p className="text-xs text-gray-500">
            Made with care for entertainment lovers.
          </p>

          <Link
            href="/home"
            aria-label="Back to Home"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-300 transition hover:border-violet-500 hover:bg-violet-600 hover:text-white"
          >
            <ArrowUp size={19} />
          </Link>

        </div>

      </div>
    </footer>
  );
}
