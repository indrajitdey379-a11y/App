
import MovieCard from "./MovieCard";
import type { Media } from "../../types/media";
import { Film, Sparkles } from "lucide-react";

interface MediaGridProps {
  items: Media[];
  emptyMessage?: string;
  onOpen?: (media: Media) => void;
}

export default function MediaGrid({
  items,
  emptyMessage = "No movies or series found.",
  onOpen,
}: MediaGridProps) {
  if (!items || items.length === 0) {
    return (
      <div className="cb-media-empty relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-cyan-200/20 bg-gradient-to-br from-[#07364b] via-[#04283c] to-[#063d50] px-5 py-10 text-center shadow-[0_9px_0_rgba(0,10,20,.35),0_18px_35px_rgba(0,0,0,.25),inset_0_1px_0_rgba(255,255,255,.09)]">
        <div className="cb-empty-glow" />

        <div className="cb-empty-icon relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-200/25 bg-gradient-to-br from-cyan-400/20 to-sky-800/30 shadow-[0_7px_0_rgba(0,10,20,.4),0_12px_22px_rgba(0,0,0,.25),inset_0_1px_0_rgba(255,255,255,.15)]">
          <Film
            size={36}
            strokeWidth={1.7}
            className="text-cyan-200 drop-shadow-[0_0_9px_rgba(70,225,255,.4)]"
          />

          <Sparkles
            size={15}
            className="absolute -right-1 -top-1 text-cyan-100"
          />
        </div>

        <h3 className="relative z-10 mt-5 text-lg font-black text-white">
          Nothing Found
        </h3>

        <p className="relative z-10 mt-2 max-w-sm text-xs leading-6 text-slate-300 sm:text-sm">
          {emptyMessage}
        </p>

        <div className="relative z-10 mt-5 flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
          <span className="text-[9px] font-bold tracking-[0.2em] text-cyan-200/80">
            CHITROBARI COLLECTION
          </span>
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
        </div>

        <style>{`
          .cb-media-empty {
            isolation: isolate;
          }

          .cb-empty-glow {
            position: absolute;
            width: 190px;
            height: 190px;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            border-radius: 50%;
            background: rgba(20, 195, 225, .13);
            filter: blur(65px);
            pointer-events: none;
          }

          @media (prefers-reduced-motion: no-preference) {
            .cb-empty-icon {
              animation: cbEmptyFloat 4s ease-in-out infinite;
            }
          }

          @keyframes cbEmptyFloat {
            0%, 100% {
              transform: translateY(0);
            }

            50% {
              transform: translateY(-7px);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .cb-media-empty .animate-pulse {
              animation: none !important;
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="cb-media-grid-shell w-full min-w-0">
      <div
        className="cb-media-grid mx-auto grid w-full grid-cols-2 items-start gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7"
        aria-label="Movie and series collection"
      >
        {items.map((media, index) => {
          const itemKey =
            media._id ||
            media.slug ||
            `${media.title}-${index}`;

          return (
            <article
              key={itemKey}
              className="cb-media-grid-item min-w-0 w-full"
            >
              <MovieCard
                media={media}
                onOpen={onOpen}
              />
            </article>
          );
        })}
      </div>

      <style>{`
        .cb-media-grid-shell {
          position: relative;
          min-width: 0;
          max-width: 100%;
        }

        .cb-media-grid {
          align-items: start;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .cb-media-grid-item {
          min-width: 0;
          width: 100%;
          max-width: 100%;
        }

        @media (max-width: 380px) {
          .cb-media-grid {
            column-gap: 9px;
            row-gap: 16px;
          }
        }

        @media (min-width: 640px) {
          .cb-media-grid {
            column-gap: 20px;
            row-gap: 28px;
          }
        }
      `}</style>
    </div>
  );
}
