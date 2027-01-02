
type ChitroBariLoaderProps = {
  fullScreen?: boolean;
};

const snowParticles = Array.from({ length: 90 }, (_, i) => ({
  id: i,
  left: (i * 37.7) % 100,
  size: 1.5 + ((i * 13) % 4),
  delay: -((i * 17) % 240) / 10,
  duration: 7 + ((i * 11) % 100) / 10,
  drift: ((i * 29) % 70) - 35,
  opacity: 0.3 + ((i * 7) % 60) / 100,
}));

export default function ChitroBariLoader({
  fullScreen = false,
}: ChitroBariLoaderProps) {
  const letters = "Loading...".split("");

  return (
    <main
      className={`cb-new-loader cb-app-theme ${
        fullScreen ? "cb-loader-fullscreen" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading ChitroBari"
    >
      {/* Snowfall background */}
      <div className="cb-loader-snow" aria-hidden="true">
        {snowParticles.map((snow) => (
          <span
            key={snow.id}
            className="cb-snow-particle"
            style={{
              left: `${snow.left}%`,
              width: `${snow.size}px`,
              height: `${snow.size}px`,
              opacity: snow.opacity,
              animationDelay: `${snow.delay}s`,
              animationDuration: `${snow.duration}s`,
              ["--snow-drift" as string]: `${snow.drift}px`,
            }}
          />
        ))}
      </div>

      <div className="cb-loader-atmosphere">
        <span className="cb-loader-glow cb-loader-glow-left" />
        <span className="cb-loader-glow cb-loader-glow-right" />
        <span className="cb-loader-light" />
      </div>

      <div className="cb-loader-content">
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
              <linearGradient
                id="cbLoaderGold"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#d9ffff" />
                <stop offset="45%" stopColor="#42dff0" />
                <stop offset="100%" stopColor="#087caa" />
              </linearGradient>

              <linearGradient
                id="cbLoaderBlue"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#5df5ff" />
                <stop offset="100%" stopColor="#075b88" />
              </linearGradient>
            </defs>

            <path
              d="M48 37 L36 13 L61 25 L82 5 L101 25 L126 12 L118 39 Z"
              fill="url(#cbLoaderGold)"
              stroke="#c4fbff"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            <circle cx="36" cy="12" r="5" fill="#e1ffff" />
            <circle cx="82" cy="5" r="5" fill="#e1ffff" />
            <circle cx="126" cy="12" r="5" fill="#e1ffff" />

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
              fill="url(#cbLoaderGold)"
              stroke="#c4fbff"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            <path
              d="M91 80 L91 130 L132 105 Z"
              fill="url(#cbLoaderBlue)"
              stroke="#b8faff"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="cb-loader-brand">
          <span>Chitro</span>
          <strong>Bari</strong>
        </h1>

        <p className="cb-loader-tagline">
          ENTERTAINMENT BEYOND LIMITS
        </p>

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

      <style>{`
        .cb-new-loader {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: 360px;
          padding: 35px 16px;
          overflow: hidden;
          color: #f3fcff;
          background:
            radial-gradient(
              circle at 50% 40%,
              rgba(14, 118, 150, .25),
              transparent 48%
            ),
            linear-gradient(
              145deg,
              #032b40,
              #041f32 55%,
              #063d50
            );
        }

        .cb-loader-fullscreen {
          position: fixed;
          inset: 0;
          z-index: 9999;
          width: 100%;
          min-height: 100dvh;
        }

        /* Snow particles */
        .cb-loader-snow {
          position: absolute;
          z-index: 1;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .cb-snow-particle {
          position: absolute;
          top: -12px;
          display: block;
          border-radius: 50%;
          background: #efffff;
          box-shadow:
            0 0 4px rgba(210, 250, 255, .85),
            0 0 9px rgba(120, 225, 255, .35);
          animation-name: cbSnowFall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }

        .cb-loader-atmosphere {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .cb-loader-glow {
          position: absolute;
          width: 220px;
          height: 220px;
          border-radius: 50%;
          filter: blur(65px);
          opacity: .2;
          animation: cbLoaderGlow 7s ease-in-out infinite alternate;
        }

        .cb-loader-glow-left {
          top: 10%;
          left: -100px;
          background: #05c6e8;
        }

        .cb-loader-glow-right {
          right: -100px;
          bottom: 5%;
          background: #087cb4;
          animation-delay: 2s;
        }

        .cb-loader-light {
          position: absolute;
          top: -50%;
          left: -40%;
          width: 35%;
          height: 200%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(120, 240, 255, .08),
            transparent
          );
          transform: rotate(25deg);
          animation: cbLoaderLight 8s ease-in-out infinite;
        }

        .cb-loader-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 420px;
          text-align: center;
        }

        .cb-loader-logo-wrap {
          position: relative;
          display: grid;
          width: 180px;
          height: 180px;
          place-items: center;
          margin-bottom: 12px;
          animation: cbLoaderFloat 3s ease-in-out infinite;
        }

        .cb-loader-logo {
          position: relative;
          z-index: 2;
          width: 145px;
          height: 145px;
          overflow: visible;
          filter:
            drop-shadow(0 8px 12px rgba(0, 0, 0, .45))
            drop-shadow(0 0 16px rgba(51, 225, 245, .3));
          animation: cbLoaderLogoGlow 3s ease-in-out infinite;
        }

        .cb-loader-orbit {
          position: absolute;
          border: 1px solid rgba(100, 235, 255, .3);
          border-radius: 50%;
          pointer-events: none;
        }

        .cb-loader-orbit-one {
          inset: 8px;
          animation: cbLoaderOrbit 12s linear infinite;
        }

        .cb-loader-orbit-two {
          inset: 22px;
          border-style: dashed;
          opacity: .6;
          animation: cbLoaderOrbit 18s linear infinite reverse;
        }

        .cb-loader-brand {
          margin: 8px 0 0;
          color: #eafaff;
          font-size: 34px;
          font-weight: 800;
          letter-spacing: 1px;
          text-shadow: 0 4px 12px rgba(0, 0, 0, .4);
        }

        .cb-loader-brand span {
          color: #eafaff;
        }

        .cb-loader-brand strong {
          color: #43e5f1;
          text-shadow: 0 0 14px rgba(45, 220, 245, .35);
        }

        .cb-loader-tagline {
          margin-top: 7px;
          color: #9bcbd9;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .cb-loader-loading {
          display: flex;
          gap: 3px;
          margin-top: 32px;
          color: #d9faff;
          font-size: 16px;
          font-weight: 600;
          letter-spacing: 2px;
        }

        .cb-loader-loading span {
          display: inline-block;
          animation: cbLoaderLetter 1.2s ease-in-out infinite;
        }

        .cb-loader-progress {
          display: flex;
          align-items: center;
          gap: 12px;
          width: min(290px, 85%);
          margin-top: 23px;
        }

        .cb-loader-reel {
          flex: 0 0 35px;
          width: 35px;
          height: 35px;
          color: #56e8f5;
          filter: drop-shadow(0 0 7px rgba(50, 220, 245, .4));
          animation: cbLoaderReel 3s linear infinite;
        }

        .cb-loader-reel svg {
          width: 100%;
          height: 100%;
          fill: none;
          stroke: currentColor;
          stroke-width: 3;
        }

        .cb-loader-track {
          position: relative;
          flex: 1;
          height: 10px;
          overflow: hidden;
          border: 1px solid rgba(120, 225, 245, .3);
          border-radius: 999px;
          background: rgba(0, 15, 28, .65);
          box-shadow:
            inset 0 2px 4px rgba(0, 0, 0, .5),
            0 2px 5px rgba(0, 0, 0, .2);
        }

        .cb-loader-fill {
          position: relative;
          width: 42%;
          height: 100%;
          overflow: hidden;
          border-radius: inherit;
          background: linear-gradient(
            90deg,
            #087da8,
            #47e8f4,
            #a2ffff
          );
          box-shadow: 0 0 10px rgba(60, 225, 245, .55);
          animation: cbLoaderProgress 2s ease-in-out infinite;
        }

        .cb-loader-chevrons {
          display: flex;
          justify-content: space-around;
          width: 100%;
          height: 100%;
          color: rgba(0, 45, 65, .8);
          font-size: 12px;
          font-weight: 900;
          line-height: 8px;
        }

        .cb-loader-wait {
          margin-top: 23px;
          color: #b5dce7;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 1px;
        }

        .cb-loader-wait span {
          color: #56e8f5;
          animation: cbLoaderStar 1.8s ease-in-out infinite;
        }

        @keyframes cbSnowFall {
          0% {
            transform: translate3d(0, -15px, 0);
          }
          25% {
            transform: translate3d(
              calc(var(--snow-drift) * .25),
              25vh,
              0
            );
          }
          50% {
            transform: translate3d(
              calc(var(--snow-drift) * -.2),
              50vh,
              0
            );
          }
          75% {
            transform: translate3d(
              calc(var(--snow-drift) * .6),
              75vh,
              0
            );
          }
          100% {
            transform: translate3d(
              var(--snow-drift),
              110vh,
              0
            );
          }
        }

        @keyframes cbLoaderFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }

        @keyframes cbLoaderLogoGlow {
          0%, 100% {
            filter: drop-shadow(0 8px 12px rgba(0,0,0,.45))
              drop-shadow(0 0 12px rgba(51,225,245,.25));
          }
          50% {
            filter: drop-shadow(0 8px 12px rgba(0,0,0,.45))
              drop-shadow(0 0 23px rgba(51,225,245,.5));
          }
        }

        @keyframes cbLoaderOrbit {
          to { transform: rotate(360deg); }
        }

        @keyframes cbLoaderLetter {
          0%, 100% {
            transform: translateY(0);
            opacity: .55;
          }
          50% {
            transform: translateY(-5px);
            opacity: 1;
            color: #65f0fa;
          }
        }

        @keyframes cbLoaderProgress {
          0% { width: 12%; }
          50% { width: 78%; }
          100% { width: 12%; }
        }

        @keyframes cbLoaderReel {
          to { transform: rotate(360deg); }
        }

        @keyframes cbLoaderGlow {
          from { transform: scale(.9); opacity: .13; }
          to { transform: scale(1.2); opacity: .28; }
        }

        @keyframes cbLoaderLight {
          0%, 100% {
            transform: translateX(-20px) rotate(25deg);
          }
          50% {
            transform: translateX(180vw) rotate(25deg);
          }
        }

        @keyframes cbLoaderStar {
          0%, 100% { opacity: .55; }
          50% { opacity: 1; }
        }

        @media (max-width: 480px) {
          .cb-loader-logo-wrap {
            width: 155px;
            height: 155px;
          }

          .cb-loader-logo {
            width: 125px;
            height: 125px;
          }

          .cb-loader-brand {
            font-size: 30px;
          }

          .cb-loader-tagline {
            font-size: 9px;
            letter-spacing: 2px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-snow-particle,
          .cb-loader-glow,
          .cb-loader-light,
          .cb-loader-logo-wrap,
          .cb-loader-logo,
          .cb-loader-orbit,
          .cb-loader-loading span,
          .cb-loader-fill,
          .cb-loader-reel,
          .cb-loader-wait span {
            animation: none !important;
          }
        }
      `}</style>
    </main>
  );
}
