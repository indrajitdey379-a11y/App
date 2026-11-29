
"use client";

import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import { useState, FormEvent } from "react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
}

export default function SearchBar({
  placeholder = "Search your favourite movies & series...",
  className = "",
  defaultValue = "",
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = query.trim();

    if (!value) return;

    router.push(`/search?q=${encodeURIComponent(value)}`);
  }

  return (
    <div className={`w-full ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="search-glow relative mx-auto flex w-full max-w-4xl items-center gap-3 rounded-2xl border border-white/10 bg-[#10131d] p-2.5 shadow-2xl transition-all duration-300 focus-within:border-purple-400/60 sm:gap-4 sm:rounded-3xl sm:p-3"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-400/20 to-purple-500/20 text-green-400 sm:h-16 sm:w-16 sm:rounded-2xl">
          <Search className="search-icon h-6 w-6 sm:h-8 sm:w-8" />
        </div>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label="Search movies and series"
          className="min-w-0 flex-1 bg-transparent py-3 text-base font-medium text-white outline-none placeholder:text-gray-500 sm:py-4 sm:text-lg"
        />

        <button
          type="submit"
          disabled={!query.trim()}
          className="group flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-3 font-bold text-white shadow-lg shadow-green-900/20 transition-all duration-300 hover:scale-105 hover:from-green-400 hover:to-emerald-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:rounded-2xl sm:px-7 sm:py-4"
        >
          <span className="hidden sm:inline">Search</span>
          <Sparkles className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
        </button>
      </form>

      <style jsx>{`
        .search-glow {
          animation: searchFloat 4s ease-in-out infinite;
        }

        .search-glow::before {
          content: "";
          position: absolute;
          inset: -2px;
          z-index: -1;
          border-radius: inherit;
          background: linear-gradient(
            120deg,
            rgba(34, 197, 94, 0.45),
            rgba(168, 85, 247, 0.45),
            rgba(34, 197, 94, 0.45)
          );
          background-size: 200% 200%;
          filter: blur(12px);
          opacity: 0.35;
          animation: borderFlow 5s linear infinite;
        }

        .search-icon {
          animation: iconPulse 2.5s ease-in-out infinite;
        }

        .search-glow:focus-within::before {
          opacity: 0.8;
          filter: blur(17px);
        }

        @keyframes borderFlow {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes iconPulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.12);
          }
        }

        @keyframes searchFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-2px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .search-glow,
          .search-glow::before,
          .search-icon {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
