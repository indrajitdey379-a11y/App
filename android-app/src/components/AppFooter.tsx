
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

import type { AppTab } from "./AppBottomNavigation";

interface Props {
  onNavigate: (tab: AppTab) => void;
}

const footerLinks: {
  label: string;
  tab: AppTab;
  icon: typeof House;
}[] = [
  { label: "Home", tab: "home", icon: House },
  { label: "Search", tab: "search", icon: Search },
  { label: "Movies", tab: "movies", icon: Film },
  { label: "Web Series", tab: "series", icon: Clapperboard },
];

export default function AppFooter({ onNavigate }: Props) {
  return (
    <footer className="cb-app-theme relative mt-12 w-full overflow-hidden border-t border-cyan-200/15 text-white">
      <div className="pointer-events-none absolute -left-28 top-16 h-64 w-64 rounded-full bg-cyan-400/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-28 bottom-10 h-64 w-64 rounded-full bg-blue-400/10 blur-[100px]" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-8">

        {/* Footer Banner */}
        <div className="relative mx-auto w-full max-w-[760px] overflow-hidden rounded-2xl border border-cyan-200/15 bg-[#06384e] shadow-[0_10px_25px_rgba(0,0,0,0.35)]">
          <img
            src="/chitrobari-footer.png"
            alt="ChitroBari - Your World of Entertainment"
            loading="lazy"
            className="block h-auto w-full"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />

          <a
            href="https://t.me/INDRA99999"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Founder Telegram profile"
            title="Telegram: @INDRA99999"
            className="absolute left-[21.5%] top-[33.1%] z-10 h-[3.5%] w-[27%] rounded-sm outline-none transition hover:bg-cyan-300/10 focus-visible:ring-2 focus-visible:ring-cyan-300"
          />
        </div>

        {/* Brand */}
        <div className="mx-auto mt-7 max-w-3xl text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-400/70" />
            <Sparkles className="h-5 w-5 animate-pulse text-cyan-300" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cyan-400/70" />
          </div>

          <h2 className="mt-5 text-xl font-black tracking-[0.16em] text-cyan-200 drop-shadow-[0_0_12px_rgba(22,199,232,0.30)]">
            CHITROBARI
          </h2>

          <p className="mt-2 text-sm font-bold tracking-[0.12em] text-white">
            WHERE EVERY STORY COMES ALIVE
          </p>

          <p className="mt-3 text-xs font-semibold tracking-[0.13em] text-cyan-100/65">
            MOVIES <span className="px-1 text-cyan-300">•</span>
            WEB SERIES <span className="px-1 text-cyan-300">•</span>
            ENTERTAINMENT
          </p>

          <div className="mx-auto mt-5 h-px w-3/4 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
        </div>

        {/* Navigation */}
        <nav
          aria-label="Footer navigation"
          className="mt-9 flex flex-wrap items-center justify-center gap-x-5 gap-y-4"
        >
          {footerLinks.map(({ label, tab, icon: Icon }) => (
            <button
              key={tab}
              type="button"
              onClick={() => onNavigate(tab)}
              className="group inline-flex items-center gap-2 rounded-xl border border-cyan-200/10 bg-[#06445b]/80 px-3 py-2 text-sm font-semibold text-cyan-100/75 shadow-[0_4px_0_#022638,0_7px_12px_rgba(0,0,0,0.25)] transition-all duration-150 hover:border-cyan-300/30 hover:text-white active:translate-y-1 active:shadow-[0_1px_0_#022638,0_3px_6px_rgba(0,0,0,0.2)]"
            >
              <Icon
                size={16}
                className="text-cyan-300 transition-transform duration-200 group-hover:scale-110"
              />
              {label}
            </button>
          ))}
        </nav>

        {/* Social Links */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <a
            href="https://t.me/ChitroBari_Official"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ChitroBari Official Telegram"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-200/20 bg-[#07506a] text-cyan-200 shadow-[0_5px_0_#022638,0_8px_14px_rgba(0,0,0,0.25)] transition-all duration-150 hover:border-cyan-300/50 hover:text-white active:translate-y-1 active:shadow-[0_1px_0_#022638,0_3px_6px_rgba(0,0,0,0.2)]"
          >
            <Send size={18} />
          </a>

          <a
            href="https://github.com/indrajitdey379-a11y/App"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ChitroBari GitHub"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-200/20 bg-[#07506a] text-cyan-200 shadow-[0_5px_0_#022638,0_8px_14px_rgba(0,0,0,0.25)] transition-all duration-150 hover:border-cyan-300/50 hover:text-white active:translate-y-1 active:shadow-[0_1px_0_#022638,0_3px_6px_rgba(0,0,0,0.2)]"
          >
            <Github size={18} />
          </a>
        </div>

        {/* Copyright */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-cyan-100/10 pt-5 text-center sm:flex-row">
          <p className="text-[11px] tracking-wide text-cyan-100/45">
            © {new Date().getFullYear()} CHITROBARI. ALL RIGHTS RESERVED.
          </p>

          <button
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
            aria-label="Back to top"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200/20 bg-[#07506a] text-cyan-200 shadow-[0_5px_0_#022638,0_8px_14px_rgba(0,0,0,0.25)] transition-all duration-150 hover:text-white active:translate-y-1 active:shadow-[0_1px_0_#022638,0_3px_6px_rgba(0,0,0,0.2)]"
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
