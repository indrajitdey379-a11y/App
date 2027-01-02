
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
      className="
        fixed left-1/2 z-[200]
        w-[calc(100%-24px)] max-w-[540px]
        -translate-x-1/2
        overflow-hidden
        rounded-[25px]
        border border-cyan-200/25
        bg-[#032b40]/95
        px-1.5 py-2
        shadow-[0_10px_30px_rgba(0,0,0,0.50),inset_0_1px_0_rgba(255,255,255,0.12)]
        backdrop-blur-2xl
      "
      style={{
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
        paddingBottom: "8px",
        transform: "translateX(-50%)",
        isolation: "isolate",
      }}
    >
      <div className="grid grid-cols-6 items-center gap-0.5">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(id)}
              className={`
                group relative flex min-w-0
                min-h-[57px]
                flex-col items-center justify-center
                gap-1 overflow-hidden
                rounded-2xl px-0 py-1.5
                outline-none
                transition-all duration-200 ease-out
                active:scale-[0.94]
                ${
                  active
                    ? "text-cyan-200"
                    : "text-cyan-100/65 hover:text-cyan-100"
                }
              `}
              style={{
                boxShadow: active
                  ? "inset 0 1px 0 rgba(255,255,255,.16), 0 3px 8px rgba(0,0,0,.22)"
                  : "none",
              }}
            >
              {/* Selected background */}
              <span
                aria-hidden="true"
                className={`
                  pointer-events-none absolute
                  inset-x-1 inset-y-0
                  rounded-2xl border
                  transition-all duration-300
                  ${
                    active
                      ? "border-cyan-200/25 bg-cyan-300/15 opacity-100"
                      : "border-transparent bg-transparent opacity-0"
                  }
                `}
              />

              {/* Icon */}
              <span
                className={`
                  relative z-10 flex h-7
                  items-center justify-center
                  transition-transform duration-200
                  ${
                    active
                      ? "-translate-y-0.5 scale-110"
                      : "scale-100"
                  }
                  group-active:scale-90
                `}
              >
                <Icon
                  size={21}
                  strokeWidth={active ? 2.5 : 1.8}
                  className="shrink-0"
                />
              </span>

              {/* Label */}
              <span
                className={`
                  relative z-10 max-w-full truncate
                  text-[9px] font-bold leading-none
                  transition-all duration-200
                  ${
                    active
                      ? "text-cyan-200 opacity-100"
                      : "text-cyan-100/65 opacity-100"
                  }
                `}
              >
                {label}
              </span>

              {/* Active indicator */}
              <span
                aria-hidden="true"
                className={`
                  absolute bottom-1
                  h-1 w-1 rounded-full
                  bg-cyan-300
                  shadow-[0_0_9px_rgba(22,199,232,0.9)]
                  transition-all duration-300
                  ${
                    active
                      ? "scale-100 opacity-100"
                      : "scale-0 opacity-0"
                  }
                `}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
