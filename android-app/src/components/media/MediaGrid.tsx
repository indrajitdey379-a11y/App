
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
      <div className="cb-media-empty relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-violet-400/20 bg-[#11111d] px-5 py-10 text-center">
        <div className="cb-empty-glow" />

        <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10">
          <Film size={36} className="text-violet-300" />
          <Sparkles
            size={15}
            className="absolute -right-1 -top-1 text-fuchsia-300"
          />
        </div>

        <h3 className="relative z-10 mt-5 text-lg font-black text-white">
          Nothing Found
        </h3>

        <p className="relative z-10 mt-2 max-w-sm text-xs leading-6 text-gray-400 sm:text-sm">
          {emptyMessage}
        </p>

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
            background: rgba(139, 92, 246, 0.12);
            filter: blur(65px);
            pointer-events: none;
          }

          @media (prefers-reduced-motion: no-preference) {
            .cb-media-empty > div:nth-child(2) {
              animation: cbEmptyFloat 4s ease-in-out infinite;
            }

            @keyframes cbEmptyFloat {
              0%, 100% {
                transform: translateY(0);
              }

              50% {
                transform: translateY(-7px);
              }
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="cb-media-grid-shell w-full">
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
              style={{
                animationDelay: `${Math.min(index, 19) * 65}ms`,
              }}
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
        }

        .cb-media-grid {
          align-items: start;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .cb-media-grid-item {
          min-width: 0;
          width: 100%;
        }

        @media (prefers-reduced-motion: no-preference) {
          .cb-media-grid-item {
            opacity: 0;
            animation: cbMediaCardEnter 650ms
              cubic-bezier(0.2, 0.75, 0.25, 1) both;
          }

          @keyframes cbMediaCardEnter {
            from {
              opacity: 0;
              transform: translate3d(0, 22px, 0) scale(0.985);
            }

            to {
              opacity: 1;
              transform: translate3d(0, 0, 0) scale(1);
            }
          }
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

        @media (prefers-reduced-motion: reduce) {
          .cb-media-grid-item {
            opacity: 1 !important;
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
}
