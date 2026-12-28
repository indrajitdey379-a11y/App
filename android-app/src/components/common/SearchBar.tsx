
import { useState, type FormEvent } from "react";
import { Search, Sparkles } from "lucide-react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSearch?: (query: string) => void;
}

export default function SearchBar({
  placeholder = "Search movies and web series...",
  className = "",
  defaultValue = "",
  value,
  onChange,
  onSearch,
}: SearchBarProps) {
  const [internalQuery, setInternalQuery] = useState(defaultValue);
  const [focused, setFocused] = useState(false);

  const query = value !== undefined ? value : internalQuery;

  function handleChange(nextValue: string) {
    if (value === undefined) {
      setInternalQuery(nextValue);
    }

    onChange?.(nextValue);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanValue = query.trim();

    if (!cleanValue) return;

    onSearch?.(cleanValue);
  }

  return (
    <div
      className={`cb-red-search-wrap ${focused ? "is-focused" : ""} ${className}`}
    >
      <div className="cb-search-aura" />

      <form
        onSubmit={handleSubmit}
        className="cb-red-search"
        role="search"
      >
        <span className="cb-search-spark">
          <Sparkles size={13} />
        </span>

        <span className="cb-red-search-icon">
          <Search size={22} />
        </span>

        <input
          type="search"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          aria-label="Search movies and web series"
        />

        <button
          type="submit"
          disabled={!query.trim()}
          aria-label="Search"
        >
          <span className="cb-search-button-glow" />
          <Search size={21} />
        </button>
      </form>

      <style>{`
        .cb-red-search-wrap {
          position: relative;
          isolation: isolate;
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding: 4px;
          border-radius: 999px;
        }

        .cb-search-aura {
          position: absolute;
          z-index: -1;
          inset: 5px 12px;
          border-radius: inherit;
          background: linear-gradient(
            90deg,
            #ff1717,
            #ff8a35,
            #ff174f,
            #ff1717
          );
          background-size: 300% 100%;
          filter: blur(15px);
          opacity: .27;
          animation: cbAuraFlow 5s ease-in-out infinite;
          transition: opacity .3s ease;
        }

        .cb-red-search-wrap.is-focused .cb-search-aura {
          opacity: .62;
        }

        .cb-red-search {
          position: relative;
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 64px;
          padding: 7px 8px 7px 19px;
          border: 1.5px solid transparent;
          border-radius: 999px;
          background:
            linear-gradient(110deg, #190909, #080606 55%, #1b0809) padding-box,
            conic-gradient(
              from var(--cb-angle, 0deg),
              #721018,
              #ff3333,
              #ffc06a,
              #ff2448,
              #721018
            ) border-box;
          box-shadow:
            0 0 9px rgba(255, 25, 35, .24),
            inset 0 1px rgba(255, 255, 255, .07);
          overflow: hidden;
          transition: box-shadow .3s ease, transform .3s ease;
          animation: cbSearchFloat 4s ease-in-out infinite;
        }

        .cb-red-search::before {
          content: "";
          position: absolute;
          z-index: 0;
          top: 0;
          left: -60%;
          width: 40%;
          height: 100%;
          pointer-events: none;
          background: linear-gradient(
            100deg,
            transparent,
            rgba(255, 90, 90, .07),
            rgba(255, 255, 255, .12),
            rgba(255, 70, 70, .07),
            transparent
          );
          transform: skewX(-20deg);
          animation: cbSearchSweep 5s ease-in-out infinite;
        }

        .cb-red-search-wrap.is-focused .cb-red-search {
          box-shadow:
            0 0 13px rgba(255, 25, 35, .48),
            0 0 25px rgba(220, 0, 15, .19),
            inset 0 0 12px rgba(255, 20, 30, .07);
        }

        .cb-search-spark {
          position: absolute;
          top: 7px;
          left: 50%;
          z-index: 2;
          display: grid;
          place-items: center;
          color: #ffd18a;
          opacity: 0;
          pointer-events: none;
          animation: cbSparkFloat 3.8s ease-in-out infinite;
        }

        .cb-red-search-icon {
          position: relative;
          z-index: 1;
          display: grid;
          flex: 0 0 24px;
          place-items: center;
          color: #ff6868;
          filter: drop-shadow(0 0 5px rgba(255, 30, 30, .65));
          animation: cbSearchIconPulse 2.8s ease-in-out infinite;
        }

        .cb-red-search input {
          position: relative;
          z-index: 1;
          flex: 1;
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #fff;
          font-size: 14px;
          font-weight: 500;
          caret-color: #ff6262;
        }

        .cb-red-search input::placeholder {
          color: #a99b9b;
          transition: opacity .2s ease;
        }

        .cb-red-search input:focus::placeholder {
          opacity: .55;
        }

        .cb-red-search button {
          position: relative;
          z-index: 1;
          display: grid;
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          place-items: center;
          overflow: hidden;
          border: 1px solid rgba(255, 190, 190, .48);
          border-radius: 50%;
          background: linear-gradient(145deg, #ff5555, #d00019 75%);
          color: white;
          box-shadow:
            0 0 10px rgba(255, 20, 30, .48),
            inset 0 1px rgba(255, 255, 255, .3);
          transition: transform .22s ease, box-shadow .22s ease;
        }

        .cb-search-button-glow {
          position: absolute;
          inset: -50%;
          background: linear-gradient(
            110deg,
            transparent 35%,
            rgba(255, 255, 255, .45) 50%,
            transparent 65%
          );
          transform: translateX(-100%) rotate(25deg);
          animation: cbButtonShine 3.5s ease-in-out infinite;
        }

        .cb-red-search button svg {
          position: relative;
          z-index: 1;
          transition: transform .25s ease;
        }

        .cb-red-search button:not(:disabled):active {
          transform: scale(.91);
        }

        .cb-red-search button:not(:disabled):active svg {
          transform: scale(.88) rotate(-12deg);
        }

        .cb-red-search button:not(:disabled):hover {
          box-shadow: 0 0 18px rgba(255, 25, 35, .8);
        }

        .cb-red-search button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        @keyframes cbAuraFlow {
          0%, 100% {
            background-position: 0% 50%;
            transform: scale(.98);
          }
          50% {
            background-position: 100% 50%;
            transform: scale(1.02);
          }
        }

        @keyframes cbSearchFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-1px); }
        }

        @keyframes cbSearchSweep {
          0%, 55% { transform: translateX(0) skewX(-20deg); }
          85%, 100% { transform: translateX(430%) skewX(-20deg); }
        }

        @keyframes cbSearchIconPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }

        @keyframes cbSparkFloat {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(18deg); }
        }

        @keyframes cbButtonShine {
          0%, 55% { transform: translateX(-100%) rotate(25deg); }
          85%, 100% { transform: translateX(100%) rotate(25deg); }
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
          .cb-red-search::before,
          .cb-search-aura,
          .cb-search-spark,
          .cb-red-search-icon,
          .cb-search-button-glow {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
