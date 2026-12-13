
type ChitroBariLoaderProps = {
  fullScreen?: boolean;
};

export default function ChitroBariLoader({
  fullScreen = false,
}: ChitroBariLoaderProps) {
  const letters = "Loading...".split("");

  return (
    <main
      className={`cb-new-loader ${
        fullScreen ? "cb-loader-fullscreen" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading ChitroBari"
    >
      <div className="cb-loader-atmosphere">
        <span className="cb-loader-glow cb-loader-glow-left" />
        <span className="cb-loader-glow cb-loader-glow-right" />
        <span className="cb-loader-film cb-loader-film-left" />
        <span className="cb-loader-film cb-loader-film-right" />
      </div>

      <div className="cb-loader-content">

        {/* Crowned C Logo */}
        <div className="cb-loader-logo-wrap">
          <div className="cb-loader-orbit cb-loader-orbit-one" />
          <div className="cb-loader-orbit cb-loader-orbit-two" />

          <svg
            className="cb-loader-logo"
            viewBox="0 0 180 180"
            role="img"
            aria-label="ChitroBari logo"
          >
            <defs>
              <linearGradient id="cbGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff3a0" />
                <stop offset="45%" stopColor="#ffb51e" />
                <stop offset="100%" stopColor="#b65b08" />
              </linearGradient>
              <linearGradient id="cbRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff4b35" />
                <stop offset="100%" stopColor="#a90012" />
              </linearGradient>
            </defs>

            {/* Crown */}
            <path
              d="M48 37 L36 13 L61 25 L82 5 L101 25 L126 12 L118 39 Z"
              fill="url(#cbGold)"
              stroke="#ffe18a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="36" cy="12" r="5" fill="#fff0a3" />
            <circle cx="82" cy="5" r="5" fill="#fff0a3" />
            <circle cx="126" cy="12" r="5" fill="#fff0a3" />

            {/* Letter C */}
            <path
              d="M132 58
                 C116 43 96 38 75 43
                 C38 51 19 79 19 109
                 C19 143 45 164 78 164
                 C100 164 120 154 134 139
                 L111 116
                 C102 127 91 133 79 133
                 C61 133 49 123 49 106
                 C49 88 62 74 80 74
                 C93 74 104 79 113 88 Z"
              fill="url(#cbGold)"
              stroke="#ffe6a1"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            {/* Play Button */}
            <path
              d="M91 80 L91 130 L132 105 Z"
              fill="url(#cbRed)"
              stroke="#ffcf69"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Brand */}
        <h1 className="cb-loader-brand">
          <span>Chitro</span><strong>Bari</strong>
        </h1>

        <p className="cb-loader-tagline">
          ENTERTAINMENT BEYOND LIMITS
        </p>

        {/* Letter-by-letter Loading */}
        <div className="cb-loader-loading" aria-hidden="true">
          {letters.map((letter, index) => (
            <span
              key={index}
              style={{ animationDelay: `${index * 110}ms` }}
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Film Reel Progress Bar */}
        <div className="cb-loader-progress">
          <div className="cb-loader-reel">
            <svg viewBox="0 0 60 60" aria-hidden="true">
              <circle cx="30" cy="30" r="27" />
              <circle cx="30" cy="30" r="5" />
              <circle cx="30" cy="17" r="5" />
              <circle cx="42" cy="24" r="5" />
              <circle cx="38" cy="39" r="5" />
              <circle cx="22" cy="39" r="5" />
              <circle cx="18" cy="24" r="5" />
            </svg>
          </div>

          <div className="cb-loader-track">
            <div className="cb-loader-fill">
              <div className="cb-loader-chevrons">
                {Array.from({ length: 8 }).map((_, index) => (
                  <span key={index}>›</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="cb-loader-wait">
          <span>★</span> Please Wait... <span>★</span>
        </p>

      </div>
    </main>
  );
}
