
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState, FormEvent } from "react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
}

export default function SearchBar({
  placeholder = "Search movies, series...",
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
    <div className={`cb-king-search-wrap ${className}`}>
      <div className="cb-king-mascot" aria-hidden="true">
        <Image
          src="/chitrobari-king-cat.png"
          alt=""
          width={420}
          height={280}
          priority={false}
          draggable={false}
          className="cb-king-mascot-image"
        />
      </div>

      <form onSubmit={handleSubmit} className="cb-king-search">
        <Search className="cb-king-search-icon" />

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label="Search movies and series"
        />

        <button type="submit" disabled={!query.trim()} aria-label="Search">
          <Search />
        </button>
      </form>

      <style jsx>{`
        .cb-king-search-wrap {
          position: relative;
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding-top: 65px;
          isolation: isolate;
        }

        .cb-king-mascot {
          position: absolute;
          z-index: 3;
          top: -2px;
          left: 50%;
          width: 132px;
          height: 105px;
          transform: translateX(-50%);
          pointer-events: none;
          animation: cbKingRest 5s ease-in-out infinite;
          transform-origin: center bottom;
        }

        .cb-king-mascot-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter:
            drop-shadow(0 0 8px rgba(255, 35, 35, .45))
            drop-shadow(0 5px 9px rgba(0, 0, 0, .8));
          user-select: none;
        }

        .cb-king-search {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 62px;
          padding: 7px 8px 7px 17px;
          border: 1px solid rgba(255, 50, 50, .8);
          border-radius: 999px;
          background: linear-gradient(110deg, #100909, #050505 65%, #160707);
          box-shadow:
            0 0 8px rgba(255, 25, 25, .45),
            0 0 22px rgba(180, 0, 0, .22),
            inset 0 1px rgba(255, 255, 255, .07);
          transition: border-color .25s ease, box-shadow .25s ease;
        }

        .cb-king-search:focus-within {
          border-color: #ff7777;
          box-shadow:
            0 0 12px rgba(255, 30, 30, .65),
            0 0 30px rgba(200, 0, 0, .3);
        }

        .cb-king-search-icon {
          flex: 0 0 21px;
          width: 21px;
          height: 21px;
          color: #ff7777;
        }

        .cb-king-search input {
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

        .cb-king-search input::placeholder {
          color: #938787;
        }

        .cb-king-search button {
          display: grid;
          flex: 0 0 47px;
          width: 47px;
          height: 47px;
          place-items: center;
          border: 1px solid rgba(255, 150, 150, .4);
          border-radius: 50%;
          background: linear-gradient(145deg, #ff4444, #b90012);
          color: white;
          box-shadow: 0 0 13px rgba(255, 20, 30, .55);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .cb-king-search button:not(:disabled):hover {
          transform: scale(1.06);
          box-shadow: 0 0 20px rgba(255, 25, 35, .8);
        }

        .cb-king-search button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .cb-king-search button svg {
          width: 21px;
          height: 21px;
        }

        @keyframes cbKingRest {
          0%, 72%, 100% {
            transform: translate(-50%, 0) rotate(0deg);
          }
          78% {
            transform: translate(-50%, -5px) rotate(-2deg);
          }
          85% {
            transform: translate(-50%, -2px) rotate(1deg);
          }
          92% {
            transform: translate(-50%, 0) rotate(0deg);
          }
        }

        @media (max-width: 480px) {
          .cb-king-search-wrap {
            padding-top: 55px;
          }

          .cb-king-mascot {
            width: 108px;
            height: 86px;
          }

          .cb-king-search {
            min-height: 55px;
            gap: 9px;
            padding: 6px 7px 6px 13px;
          }

          .cb-king-search input {
            font-size: 12px;
          }

          .cb-king-search button {
            flex-basis: 42px;
            width: 42px;
            height: 42px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-king-mascot {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
