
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
  if (items.length === 0) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-violet-400/20 bg-[#14141f] px-4 text-center">
        <Film
          size={44}
          className="mb-4 text-violet-400"
        />

        <h3 className="text-lg font-bold text-white">
          Nothing Found
        </h3>

        <p className="mt-2 max-w-sm text-sm text-gray-400">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="media-grid grid grid-cols-2 gap-3 sm:gap-4">
        {items.map((media, index) => (
          <div
            key={
              media._id ||
              media.slug ||
              `${media.title}-${index}`
            }
            className="media-grid-item min-w-0"
            style={{
              animationDelay: `${Math.min(index, 19) * 55}ms`,
            }}
          >
            <MovieCard media={media} />
          </div>
        ))}
      </div>

      <style jsx>{`
        .media-grid-item {
          animation: media-enter 650ms
            cubic-bezier(0.2, 0.75, 0.25, 1) both;
        }

        @keyframes media-enter {
          from {
            opacity: 0;
            transform: translateY(22px) scale(0.96);
            filter: blur(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .media-grid-item {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
