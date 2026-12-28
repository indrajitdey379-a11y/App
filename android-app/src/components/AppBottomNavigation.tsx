
import {
  Home,
  Search,
  Film,
  Tv,
  Download,
  UserRound,
} from "lucide-react";

export type AppTab =
  | "home"
  | "search"
  | "movies"
  | "series"
  | "downloads"
  | "profile";

interface Props {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
}

const tabs: {
  id: AppTab;
  label: string;
  icon: typeof Home;
}[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "movies", label: "Movies", icon: Film },
  { id: "series", label: "Series", icon: Tv },
  { id: "downloads", label: "Downloads", icon: Download },
  { id: "profile", label: "Profile", icon: UserRound },
];

export default function AppBottomNavigation({
  activeTab,
  onChange,
}: Props) {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-[200] border-t border-orange-500/20 bg-[#090909]/95 px-1 pt-2 shadow-[0_-8px_30px_rgba(0,0,0,0.4)] backdrop-blur-xl"
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom), 8px)",
      }}
    >
      <div className="mx-auto grid max-w-2xl grid-cols-6">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(id)}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 transition-all duration-200 active:scale-95 ${
                active
                  ? "text-orange-400"
                  : "text-gray-500 hover:text-gray-200"
              }`}
            >
              {active && (
                <span className="absolute -top-2 h-[2px] w-7 rounded-full bg-gradient-to-r from-orange-400 to-yellow-300 shadow-[0_0_10px_rgba(251,146,60,0.65)]" />
              )}

              <Icon
                size={20}
                strokeWidth={active ? 2.5 : 1.8}
                className="shrink-0"
              />

              <span
                className={`max-w-full truncate text-[9px] font-bold ${
                  active ? "text-orange-300" : "text-gray-500"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      <footer className="pb-1 pt-2 text-center">
        <p className="text-[8px] font-black tracking-[0.24em] text-gray-600">
          ✤ CHITROBARI ✤
        </p>
      </footer>
    </nav>
  );
}
