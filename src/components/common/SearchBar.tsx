
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
}

export default function SearchBar({
  placeholder = "Search movies and web series...",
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
    <div className={`cb-red-search-wrap ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="cb-red-search"
        role="search"
      >
        <span className="cb-red-search-icon">
          <Search size={22} />
        </span>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label="Search movies and web series"
        />

        <button
          type="submit"
          disabled={!query.trim()}
          aria-label="Search"
        >
          <Search size={22} />
        </button>
      </form>

      <style jsx>{`
        .cb-red-search-wrap {
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding: 5px;
          border-radius: 999px;
          background: rgba(255, 0, 0, .035);
        }

        .cb-red-search {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 64px;
          padding: 7px 8px 7px 19px;
          border: 1.5px solid #9e2028;
          border-radius: 999px;
          background: linear-gradient(
            110deg,
            #190909,
            #080606 55%,
            #1b0809
          );
          box-shadow:
            0 0 7px rgba(255, 25, 35, .45),
            0 0 20px rgba(210, 0, 15, .2),
            inset 0 1px rgba(255, 255, 255, .07);
          overflow: hidden;
          isolation: isolate;
          transition: box-shadow .3s ease, border-color .3s ease;
          animation: cbRedPulse 3s ease-in-out infinite;
        }

        .cb-red-search::before {
          content: "";
          position: absolute;
          z-index: -1;
          top: 0;
          left: -45%;
          width: 35%;
          height: 2px;
          background: linear-gradient(
            90deg,
            transparent,
            #ff3434,
            #fff,
            #ff3434,
            transparent
          );
          filter: blur(.5px);
          box-shadow: 0 0 12px #ff2525;
          animation: cbRedScan 4s linear infinite;
        }

        .cb-red-search:focus-within {
          border-color: #ff7777;
          box-shadow:
            0 0 12px rgba(255, 25, 35, .65),
            0 0 28px rgba(220, 0, 15, .35),
            inset 0 0 12px rgba(255, 20, 30, .06);
        }

        .cb-red-search-icon {
          display: grid;
          flex: 0 0 24px;
          place-items: center;
          color: #ff6666;
          filter: drop-shadow(0 0 5px rgba(255, 30, 30, .65));
        }

        .cb-red-search input {
          flex: 1;
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #fff;
          font-size: 14px;
          font-weight: 500;
        }

        .cb-red-search input::placeholder {
          color: #a99b9b;
        }

        .cb-red-search button {
          display: grid;
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          place-items: center;
          border: 1px solid rgba(255, 160, 160, .45);
          border-radius: 50%;
          background: linear-gradient(145deg, #ff4545, #c50017 75%);
          color: white;
          box-shadow:
            0 0 10px rgba(255, 20, 30, .6),
            inset 0 1px rgba(255, 255, 255, .25);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .cb-red-search button:not(:disabled):hover {
          transform: scale(1.08);
          box-shadow: 0 0 20px rgba(255, 25, 35, .85);
        }

        .cb-red-search button:active:not(:disabled) {
          transform: scale(.94);
        }

        .cb-red-search button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        @keyframes cbRedPulse {
          0%, 100% {
            box-shadow:
              0 0 7px rgba(255, 25, 35, .4),
              0 0 18px rgba(210, 0, 15, .18),
              inset 0 1px rgba(255, 255, 255, .07);
          }
          50% {
            box-shadow:
              0 0 12px rgba(255, 25, 35, .7),
              0 0 27px rgba(210, 0, 15, .32),
              inset 0 1px rgba(255, 255, 255, .07);
          }
        }

        @keyframes cbRedScan {
          0% { left: -45%; }
          100% { left: 115%; }
        }

        @media (max-width: 480px) {
          .cb-red-search {
            min-height: 57px;
            gap: 9px;
            padding: 6px 7px 6px 14px;
          }

          .cb-red-search input {
            font-size: 12px;
          }

          .cb-red-search button {
            flex-basis: 43px;
            width: 43px;
            height: 43px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-red-search,
          .cb-red-search::before {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
