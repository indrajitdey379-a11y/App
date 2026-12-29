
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
        fixed
        inset-x-0
        z-[200]
        mx-auto
        w-[calc(100%-36px)]
        max-w-[540px]
        rounded-full
        border border-orange-400/20
        bg-[#111111]/95
        px-2
        py-2
        shadow-[0_8px_35px_rgba(0,0,0,0.65),0_0_18px_rgba(220,38,38,0.10)]
        backdrop-blur-2xl
      "
      style={{
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
      }}
    >
      <div className="grid grid-cols-6 items-center gap-0">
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
                group
                relative
                flex
                min-w-0
                min-h-[57px]
                flex-col
                items-center
                justify-center
                gap-1
                overflow-hidden
                rounded-full
                px-0
                py-1.5
                outline-none
                transition-all
                duration-200
                ease-out
                active:scale-[0.88]
                active:brightness-125
                ${
                  active
                    ? "text-orange-400"
                    : "text-gray-500 hover:text-gray-200"
                }
              `}
            >
              {/* Selected background animation */}
              <span
                aria-hidden="true"
                className={`
                  pointer-events-none
                  absolute
                  inset-x-1.5
                  inset-y-0
                  rounded-full
                  transition-all
                  duration-300
                  ease-out
                  ${
                    active
                      ? "scale-100 bg-orange-500/15 opacity-100"
                      : "scale-75 bg-transparent opacity-0"
                  }
                `}
              />

              {/* Icon animation */}
              <span
                className={`
                  relative
                  z-10
                  flex
                  h-7
                  items-center
                  justify-center
                  transition-transform
                  duration-200
                  ease-out
                  ${
                    active
                      ? "-translate-y-0.5 scale-110"
                      : "translate-y-0 scale-100"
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
                  relative
                  z-10
                  max-w-full
                  truncate
                  text-[9px]
                  font-bold
                  leading-none
                  transition-all
                  duration-200
                  ${
                    active
                      ? "translate-y-0 text-orange-300 opacity-100"
                      : "translate-y-0.5 text-gray-500 opacity-80"
                  }
                `}
              >
                {label}
              </span>

              {/* Active indicator */}
              <span
                aria-hidden="true"
                className={`
                  absolute
                  bottom-1
                  h-1
                  w-1
                  rounded-full
                  bg-orange-400
                  shadow-[0_0_8px_rgba(251,146,60,0.9)]
                  transition-all
                  duration-300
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
