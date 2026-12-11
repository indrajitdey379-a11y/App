
import Image from "next/image";
import Link from "next/link";
import {
  Send,
  Github,
  House,
  Search,
  Film,
  Clapperboard,
  ArrowUp,
  Sparkles,
} from "lucide-react";

const footerLinks = [
  { label: "Home", href: "/home", icon: House },
  { label: "Search", href: "/search", icon: Search },
  { label: "Movies", href: "/movies", icon: Film },
  { label: "Web Series", href: "/series", icon: Clapperboard },
];

export default function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-red-900/40 bg-black text-white">

      {/* Subtle red background glow */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-red-700/10 blur-[110px]" />
      <div className="pointer-events-none absolute -right-32 bottom-20 h-72 w-72 rounded-full bg-red-700/10 blur-[110px]" />

      <div className="relative mx-auto max-w-6xl px-3 py-8 sm:px-6">

        {/* ORIGINAL FOOTER IMAGE */}
        <div className="relative mx-auto w-full max-w-[760px] overflow-hidden rounded-lg bg-black">

          <Image
            src="/chitrobari-footer.png"
            alt="CHITROBARI - Your World of Entertainment"
            width={1024}
            height={1536}
            sizes="(max-width: 640px) 100vw, 760px"
            className="block h-auto w-full"
            priority={false}
          />

          {/* Transparent clickable area over Founder name */}
          <a
            href="https://t.me/INDRA99999"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open INDRAJIT DEY Telegram profile"
            title="Telegram: @INDRA99999"
            className="absolute left-[21.5%] top-[33.1%] z-10 h-[3.5%] w-[27%] rounded-sm outline-none transition hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-red-500"
          />
        </div>

        {/* ANIMATED BRAND MESSAGE */}
        <div className="mx-auto mt-7 max-w-3xl text-center">

          <div className="flex items-center justify-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-red-600" />

            <Sparkles className="h-5 w-5 animate-pulse text-yellow-400" />

            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-red-600" />
          </div>

          <h2 className="mt-5 text-xl font-black tracking-[0.12em] text-red-500 drop-shadow-[0_0_9px_rgba(239,35,35,0.35)] sm:text-2xl">
            CHITROBARI
          </h2>

          <p className="mt-2 animate-pulse text-sm font-bold tracking-[0.13em] text-white sm:text-base">
            WHERE EVERY STORY COMES ALIVE
          </p>

          <p className="mt-3 text-xs font-semibold tracking-[0.16em] text-red-300/90 sm:text-sm">
            MOVIES <span className="px-1 text-yellow-400">•</span>
            WEB SERIES <span className="px-1 text-yellow-400">•</span>
            ENTERTAINMENT
          </p>

          <div className="mx-auto mt-5 h-px w-3/4 bg-gradient-to-r from-transparent via-red-600/80 to-transparent" />
        </div>

        {/* FOOTER NAVIGATION */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          {footerLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition duration-300 hover:-translate-y-0.5 hover:text-red-400"
              >
                <Icon
                  size={16}
                  className="text-red-500 transition group-hover:scale-110"
                />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* SOCIAL LINKS */}
        <div className="mt-7 flex items-center justify-center gap-4">

          <a
            href="https://t.me/ChitroBari_Official"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ChitroBari Official Telegram"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-red-900/60 bg-red-950/30 text-red-300 transition duration-300 hover:scale-110 hover:border-red-500 hover:bg-red-900/40"
          >
            <Send size={18} />
          </a>

          <a
            href="https://github.com/indrajitdey379-a11y/App"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ChitroBari GitHub"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-red-900/60 bg-red-950/30 text-red-300 transition duration-300 hover:scale-110 hover:border-red-500 hover:bg-red-900/40"
          >
            <Github size={18} />
          </a>

        </div>

        {/* COPYRIGHT */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-5 text-center sm:flex-row">

          <p className="text-[11px] tracking-wide text-gray-500">
            © {new Date().getFullYear()} CHITROBARI. ALL RIGHTS RESERVED.
          </p>

          <Link
            href="/home"
            aria-label="Back to Home"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-900/50 bg-red-950/30 text-red-300 transition duration-300 hover:-translate-y-1 hover:border-red-500 hover:bg-red-900/50"
          >
            <ArrowUp size={18} />
          </Link>

        </div>
      </div>
    </footer>
  );
}
