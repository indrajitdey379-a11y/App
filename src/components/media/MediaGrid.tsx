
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
      <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#14141f] px-4 text-center">
        <Film size={42} className="mb-3 text-gray-500" />

        <h3 className="text-lg font-bold text-white">
          Nothing Found
        </h3>

        <p className="mt-2 text-sm text-gray-400">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((media, index) => (
        <MovieCard
          key={media._id || media.slug || `${media.title}-${index}`}
          media={media}
        />
      ))}
    </div>
  );
}
