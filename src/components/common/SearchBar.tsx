
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
}

function RoyalCatLion() {
  return (
    <div className="cb-royal-mascot" aria-hidden="true">
      <svg
        viewBox="0 0 260 190"
        className="cb-royal-svg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Animated tail */}
        <g className="cb-royal-tail">
          <path
            d="M202 142 C238 135 246 105 230 86 C218 72 205 82 210 96"
            stroke="#9E1717"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <path
            d="M202 142 C238 135 246 105 230 86 C218 72 205 82 210 96"
            stroke="#FF6235"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M225 82 Q246 79 244 99 Q239 111 226 108 Q239 96 225 82Z"
            fill="#FF9B36"
          />
        </g>

        {/* Mane */}
        <path
          d="M47 117
             L24 95 L45 91 L32 68 L64 78
             L63 43 L91 64 L108 28 L128 58
             L151 27 L167 65 L199 43 L194 81
             L225 69 L208 99 L236 111
             L211 132 L218 157 L186 151
             L164 174 L137 158 L110 177
             L87 155 L55 164 L59 138Z"
          fill="#9B151B"
          stroke="#FF5436"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        <path
          d="M52 112
             L38 95 L65 101 L53 76 L82 91
             L83 53 L105 83 L124 48 L139 83
             L164 51 L169 88 L198 65 L188 103
             L222 91 L197 119 L214 140
             L181 137 L164 160 L137 143
             L110 160 L91 139 L62 148Z"
          fill="#F15A24"
        />

        {/* Ears */}
        <path
          d="M63 91 L49 39 Q45 23 61 35 L99 76Z"
          fill="#7D1118"
          stroke="#FF7043"
          strokeWidth="4"
        />
        <path
          d="M197 91 L213 39 Q217 23 201 35 L163 76Z"
          fill="#7D1118"
          stroke="#FF7043"
          strokeWidth="4"
        />
        <path
          d="M61 73 L57 47 L83 77Z"
          fill="#FF9A9A"
        />
        <path
          d="M199 73 L203 47 L177 77Z"
          fill="#FF9A9A"
        />

        {/* Face */}
        <g className="cb-royal-head">
          <path
            d="M75 75 Q130 43 185 75
               Q204 99 191 137
               Q178 173 130 177
               Q82 173 69 137
               Q56 99 75 75Z"
            fill="#E98A3C"
            stroke="#6E1517"
            strokeWidth="4"
          />

          {/* Forehead */}
          <path
            d="M91 83 Q130 57 169 83
               Q154 104 130 105
               Q106 104 91 83Z"
            fill="#FFBD64"
          />

          {/* Eye sockets */}
          <path
            d="M78 111 Q100 89 122 113 Q112 137 91 135 Q78 130 78 111Z"
            fill="#5A1115"
          />
          <path
            d="M182 111 Q160 89 138 113 Q148 137 169 135 Q182 130 182 111Z"
            fill="#5A1115"
          />

          {/* Eyes */}
          <g className="cb-royal-eyes">
            <ellipse cx="101" cy="119" rx="12" ry="15" fill="#FFCF42" />
            <ellipse cx="159" cy="119" rx="12" ry="15" fill="#FFCF42" />
            <ellipse cx="102" cy="120" rx="5" ry="10" fill="#190707" />
            <ellipse cx="158" cy="120" rx="5" ry="10" fill="#190707" />
            <circle cx="106" cy="114" r="3" fill="white" />
            <circle cx="162" cy="114" r="3" fill="white" />
          </g>

          {/* Cheeks */}
          <path
            d="M76 132 Q96 125 119 145 Q112 164 92 157 Q77 151 76 132Z"
            fill="#FFE0B0"
          />
          <path
            d="M184 132 Q164 125 141 145 Q148 164 168 157 Q183 151 184 132Z"
            fill="#FFE0B0"
          />

          {/* Muzzle */}
          <ellipse cx="130" cy="145" rx="24" ry="19" fill="#FFF0D5" />
          <path
            d="M123 137 Q130 131 137 137 Q136 145 130 146 Q124 145 123 137Z"
            fill="#A9272C"
          />
          <path
            d="M130 146 Q130 157 119 157 M130 146 Q130 157 141 157"
            stroke="#5B1717"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Whiskers */}
          <path
            d="M107 146 L76 139 M107 152 L78 154
               M153 146 L184 139 M153 152 L182 154"
            stroke="#FFF3DB"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Crown */}
        <g className="cb-royal-crown">
          <path
            d="M91 58 L82 24 L110 41 L130 8
               L150 41 L178 24 L169 58Z"
            fill="#F6B92E"
            stroke="#8E420A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M91 58 L169 58 L164 72 L96 72Z"
            fill="#D98214"
            stroke="#8E420A"
            strokeWidth="2"
          />
          <path
            d="M130 22 L139 43 L130 51 L121 43Z"
            fill="#E91D38"
            stroke="#7B1022"
            strokeWidth="2"
          />
          <circle cx="82" cy="22" r="5" fill="#FFD85A" />
          <circle cx="130" cy="8" r="6" fill="#FFF0A0" />
          <circle cx="178" cy="22" r="5" fill="#FFD85A" />
        </g>

        {/* Paws resting on search bar */}
        <g className="cb-royal-paws">
          <path
            d="M75 157 Q56 151 50 169
               Q48 185 78 185 Q104 185 109 169
               Q105 151 75 157Z"
            fill="#FFE3C4"
            stroke="#9C3426"
            strokeWidth="3"
          />
          <path
            d="M185 157 Q204 151 210 169
               Q212 185 182 185 Q156 185 151 169
               Q155 151 185 157Z"
            fill="#FFE3C4"
            stroke="#9C3426"
            strokeWidth="3"
          />
          <path
            d="M70 171 L70 178 M83 171 L83 179
               M177 171 L177 179 M190 171 L190 178"
            stroke="#D58C72"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

export default function SearchBar({
  placeholder = "Search movies and web series...",
  className: _className = "",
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
    <div className="cb-royal-search-wrap">
      <RoyalCatLion />

      <form
        onSubmit={handleSubmit}
        className="cb-royal-search-form"
        role="search"
      >
        <div className="cb-royal-search-symbol">
          <Search size={21} />
        </div>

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
        .cb-royal-search-wrap {
          position: relative;
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding-top: 76px;
          isolation: isolate;
        }

        .cb-royal-mascot {
          position: absolute;
          z-index: 3;
          width: 132px;
          height: 100px;
          top: -5px;
          left: 50%;
          transform: translateX(-50%);
          transform-origin: center bottom;
          pointer-events: none;
          animation: cbLionRest 6s ease-in-out infinite;
        }

        .cb-royal-svg {
          width: 100%;
          height: 100%;
          overflow: visible;
          filter:
            drop-shadow(0 0 8px rgba(255, 35, 35, .45))
            drop-shadow(0 5px 7px rgba(0, 0, 0, .7));
        }

        .cb-royal-head {
          transform-box: fill-box;
          transform-origin: center bottom;
          animation: cbLionHead 6s ease-in-out infinite;
        }

        .cb-royal-tail {
          transform-box: fill-box;
          transform-origin: 20% 80%;
          animation: cbLionTail 3s ease-in-out infinite;
        }

        .cb-royal-eyes {
          transform-box: fill-box;
          transform-origin: center;
          animation: cbLionBlink 5s infinite;
        }

        .cb-royal-crown {
          transform-box: fill-box;
          transform-origin: center bottom;
          animation: cbCrownMove 6s ease-in-out infinite;
        }

        .cb-royal-search-form {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 64px;
          padding: 7px 8px 7px 18px;
          border: 1.5px solid rgba(255, 49, 49, .85);
          border-radius: 999px;
          background:
            linear-gradient(110deg, #190909, #070707 55%, #1a0808);
          box-shadow:
            0 0 7px rgba(255, 20, 30, .6),
            0 0 18px rgba(220, 0, 0, .3),
            0 0 35px rgba(180, 0, 0, .13),
            inset 0 1px rgba(255, 255, 255, .08);
          animation: cbSearchGlow 3s ease-in-out infinite;
          transition: border-color .25s ease;
        }

        .cb-royal-search-form:focus-within {
          border-color: #ff8b8b;
          box-shadow:
            0 0 12px rgba(255, 30, 30, .75),
            0 0 28px rgba(220, 0, 0, .4),
            inset 0 0 12px rgba(255, 30, 30, .08);
        }

        .cb-royal-search-symbol {
          display: grid;
          flex: 0 0 24px;
          place-items: center;
          color: #ff7777;
        }

        .cb-royal-search-form input {
          flex: 1;
          min-width: 0;
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #fff;
          font-size: 14px;
          font-weight: 500;
        }

        .cb-royal-search-form input::placeholder {
          color: #a99a9a;
        }

        .cb-royal-search-form button {
          display: grid;
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          place-items: center;
          border: 1px solid rgba(255, 180, 180, .4);
          border-radius: 50%;
          background: linear-gradient(145deg, #ff4242, #bd0718 75%);
          color: #fff;
          box-shadow:
            0 0 10px rgba(255, 25, 35, .7),
            inset 0 1px rgba(255, 255, 255, .25);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .cb-royal-search-form button:not(:disabled):hover {
          transform: scale(1.08);
          box-shadow: 0 0 20px rgba(255, 30, 40, .9);
        }

        .cb-royal-search-form button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        @keyframes cbLionRest {
          0%, 65%, 100% {
            transform: translateX(-50%) translateY(0);
          }
          72% {
            transform: translateX(-50%) translateY(-4px);
          }
          80% {
            transform: translateX(-50%) translateY(-1px);
          }
        }

        @keyframes cbLionHead {
          0%, 65%, 100% {
            transform: rotate(0deg) translateY(0);
          }
          72% {
            transform: rotate(-3deg) translateY(-4px);
          }
          80% {
            transform: rotate(2deg) translateY(-1px);
          }
        }

        @keyframes cbLionTail {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(9deg); }
        }

        @keyframes cbLionBlink {
          0%, 43%, 47%, 100% { transform: scaleY(1); }
          45% { transform: scaleY(.08); }
        }

        @keyframes cbCrownMove {
          0%, 65%, 100% { transform: rotate(0deg); }
          72% { transform: rotate(-3deg); }
          80% { transform: rotate(2deg); }
        }

        @keyframes cbSearchGlow {
          0%, 100% {
            box-shadow:
              0 0 7px rgba(255, 20, 30, .5),
              0 0 18px rgba(220, 0, 0, .25),
              inset 0 1px rgba(255, 255, 255, .08);
          }
          50% {
            box-shadow:
              0 0 11px rgba(255, 20, 30, .75),
              0 0 26px rgba(220, 0, 0, .4),
              inset 0 1px rgba(255, 255, 255, .08);
          }
        }

        @media (max-width: 480px) {
          .cb-royal-search-wrap {
            padding-top: 65px;
          }

          .cb-royal-mascot {
            width: 112px;
            height: 86px;
            top: -3px;
          }

          .cb-royal-search-form {
            min-height: 57px;
            gap: 9px;
            padding: 6px 7px 6px 13px;
          }

          .cb-royal-search-form input {
            font-size: 12px;
          }

          .cb-royal-search-form button {
            flex-basis: 43px;
            width: 43px;
            height: 43px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-royal-mascot,
          .cb-royal-head,
          .cb-royal-tail,
          .cb-royal-eyes,
          .cb-royal-crown,
          .cb-royal-search-form {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
