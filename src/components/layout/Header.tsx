
import Link from "next/link";
import {
  Film,
  House,
  Clapperboard,
  Search,
  LogIn,
} from "lucide-react";

const navigation = [
  { label: "Home", href: "/", icon: House },
  { label: "Movies", href: "/movies", icon: Film },
  { label: "Series", href: "/series", icon: Clapperboard },
  { label: "Search", href: "/search", icon: Search },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090f]/95 backdrop-blur-xl">
      <div className="container flex min-h-[72px] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
            <Film size={23} className="text-white" />
          </span>

          <span className="text-xl font-extrabold tracking-tight">
            Chitro<span className="text-violet-400">Bari</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 text-sm font-medium text-gray-300 transition hover:text-violet-400"
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/login"
          className="flex shrink-0 items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          <LogIn size={17} />
          <span>Login</span>
        </Link>
      </div>

      <nav className="flex items-center justify-around border-t border-white/5 px-2 py-3 md:hidden">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 text-xs text-gray-300 transition hover:text-violet-400"
            >
              <Icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
