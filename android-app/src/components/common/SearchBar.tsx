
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
      className={`cb-search-wrap ${focused ? "is-focused" : ""} ${className}`}
    >
      <div className="cb-search-aura" />

      <form
        onSubmit={handleSubmit}
        className="cb-search-box"
        role="search"
      >
        <span className="cb-search-spark">
          <Sparkles size={13} />
        </span>

        <span className="cb-search-icon">
          <Search size={21} />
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
          <span className="cb-search-button-shine" />
          <Search size={20} />
        </button>
      </form>

      <style>{`
        .cb-search-wrap {
          position: relative;
          isolation: isolate;
          width: 100%;
          max-width: 760px;
          min-width: 0;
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
            100deg,
            #00c8e8,
            #087caa,
            #37e7d0,
            #00c8e8
          );
          background-size: 300% 100%;
          filter: blur(15px);
          opacity: .24;
          animation: cbSearchAura 6s ease-in-out infinite;
          transition: opacity .3s ease;
        }

        .cb-search-wrap.is-focused .cb-search-aura {
          opacity: .55;
        }

        .cb-search-box {
          position: relative;
          display: flex;
          align-items: center;
          gap: 11px;
          width: 100%;
          min-height: 62px;
          padding: 7px 8px 7px 18px;
          border: 1.5px solid transparent;
          border-radius: 999px;
          background:
            linear-gradient(
              115deg,
              #073044,
              #042436 55%,
              #064258
            ) padding-box,
            linear-gradient(
              120deg,
              #087d9b,
              #35e5e0,
              #087d9b,
              #06445d
            ) border-box;
          box-shadow:
            0 8px 18px rgba(0, 0, 0, .32),
            0 3px 0 rgba(0, 0, 0, .35),
            inset 0 1px 0 rgba(255, 255, 255, .13),
            0 0 12px rgba(0, 190, 225, .12);
          overflow: hidden;
          transition:
            box-shadow .3s ease,
            transform .25s ease,
            border-color .3s ease;
          animation: cbSearchFloat 4s ease-in-out infinite;
        }

        .cb-search-box::before {
          content: "";
          position: absolute;
          z-index: 0;
          top: 0;
          left: -65%;
          width: 42%;
          height: 100%;
          pointer-events: none;
          background: linear-gradient(
            100deg,
            transparent,
            rgba(100, 240, 255, .06),
            rgba(255, 255, 255, .13),
            rgba(100, 240, 255, .06),
            transparent
          );
          transform: skewX(-20deg);
          animation: cbSearchSweep 6s ease-in-out infinite;
        }

        .cb-search-wrap.is-focused .cb-search-box {
          box-shadow:
            0 9px 22px rgba(0, 0, 0, .38),
            0 3px 0 rgba(0, 0, 0, .35),
            0 0 18px rgba(0, 210, 240, .28),
            inset 0 1px 0 rgba(255, 255, 255, .16);
        }

        .cb-search-spark {
          position: absolute;
          top: 7px;
          left: 50%;
          z-index: 2;
          display: grid;
          place-items: center;
          color: #9dfaff;
          opacity: .55;
          pointer-events: none;
          animation: cbSparkFloat 4s ease-in-out infinite;
        }

        .cb-search-icon {
          position: relative;
          z-index: 1;
          display: grid;
          flex: 0 0 24px;
          place-items: center;
          color: #4de7f5;
          filter: drop-shadow(0 0 6px rgba(35, 220, 245, .5));
          animation: cbSearchIconPulse 3s ease-in-out infinite;
        }

        .cb-search-box input {
          position: relative;
          z-index: 1;
          flex: 1;
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #f3fcff;
          font-size: 14px;
          font-weight: 500;
          caret-color: #55e9fa;
        }

        .cb-search-box input::placeholder {
          color: #a8c6d2;
          transition: opacity .2s ease;
        }

        .cb-search-box input:focus::placeholder {
          opacity: .5;
        }

        .cb-search-box button {
          position: relative;
          z-index: 1;
          display: grid;
          flex: 0 0 47px;
          width: 47px;
          height: 47px;
          place-items: center;
          overflow: hidden;
          border: 1px solid rgba(145, 245, 255, .48);
          border-radius: 50%;
          background: linear-gradient(
            145deg,
            #20cce5,
            #087caa 75%
          );
          color: #fff;
          box-shadow:
            0 5px 10px rgba(0, 0, 0, .35),
            0 2px 0 #03465e,
            inset 0 1px 0 rgba(255, 255, 255, .4),
            0 0 12px rgba(0, 210, 240, .28);
          transition:
            transform .2s ease,
            box-shadow .2s ease;
        }

        .cb-search-button-shine {
          position: absolute;
          inset: -50%;
          background: linear-gradient(
            110deg,
            transparent 35%,
            rgba(255, 255, 255, .42) 50%,
            transparent 65%
          );
          transform: translateX(-100%) rotate(25deg);
          animation: cbSearchButtonShine 4s ease-in-out infinite;
        }

        .cb-search-box button svg {
          position: relative;
          z-index: 1;
          transition: transform .2s ease;
        }

        .cb-search-box button:not(:disabled):active {
          transform: translateY(3px) scale(.94);
          box-shadow:
            0 1px 3px rgba(0, 0, 0, .3),
            inset 0 2px 5px rgba(0, 0, 0, .2);
        }

        .cb-search-box button:not(:disabled):active svg {
          transform: scale(.88) rotate(-10deg);
        }

        .cb-search-box button:not(:disabled):hover {
          box-shadow:
            0 5px 12px rgba(0, 0, 0, .35),
            0 2px 0 #03465e,
            0 0 18px rgba(35, 225, 255, .55);
        }

        .cb-search-box button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        @keyframes cbSearchAura {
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
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-1px);
          }
        }

        @keyframes cbSearchSweep {
          0%, 55% {
            transform: translateX(0) skewX(-20deg);
          }
          85%, 100% {
            transform: translateX(430%) skewX(-20deg);
          }
        }

        @keyframes cbSearchIconPulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }

        @keyframes cbSparkFloat {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-4px) rotate(18deg);
          }
        }

        @keyframes cbSearchButtonShine {
          0%, 55% {
            transform: translateX(-100%) rotate(25deg);
          }
          85%, 100% {
            transform: translateX(100%) rotate(25deg);
          }
        }

        @media (max-width: 480px) {
          .cb-search-box {
            min-height: 56px;
            gap: 9px;
            padding: 6px 7px 6px 14px;
          }

          .cb-search-box input {
            font-size: 12px;
          }

          .cb-search-box button {
            flex-basis: 43px;
            width: 43px;
            height: 43px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-search-box,
          .cb-search-box::before,
          .cb-search-aura,
          .cb-search-spark,
          .cb-search-icon,
          .cb-search-button-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
