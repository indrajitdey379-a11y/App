
"use client";

import MovieCard from "@/components/media/MovieCard";
import type { Media } from "@/types/media";
import { Film } from "lucide-react";

interface MediaGridProps {
  items: Media[];
  emptyMessage?: string;
}

export default function MediaGrid({
  items,
  emptyMessage = "No movies or series found.",
}: MediaGridProps) {
  if (!items || items.length === 0) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-violet-400/20 bg-[#14141f] px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10">
          <Film size={34} className="text-violet-400" />
        </div>

        <h3 className="mt-4 text-lg font-bold text-white">
          Nothing Found
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-400">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto grid w-full grid-cols-2 items-start gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 lg:grid-cols-2">
        {items.map((media, index) => (
          <div
            key={
              media._id ||
              media.slug ||
              `${media.title}-${index}`
            }
            className="min-w-0 w-full"
            style={{
              animationDelay: `${Math.min(index, 19) * 55}ms`,
            }}
          >
            <MovieCard media={media} />
          </div>
        ))}
      </div>

      <style jsx>{`
        @media (prefers-reduced-motion: no-preference) {
          .media-grid-item {
            animation: media-enter 550ms
              cubic-bezier(0.2, 0.75, 0.25, 1) both;
          }

          @keyframes media-enter {
            from {
              opacity: 0;
              transform: translateY(18px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        }
      `}</style>
    </>
  );
}
