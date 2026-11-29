
import Link from "next/link";
import { Star, Calendar, Film } from "lucide-react";
import type { Media } from "@/types/media";
import { slugify } from "@/lib/utils";

interface MovieCardProps {
  media: Media;
}

export default function MovieCard({ media }: MovieCardProps) {
  const href =
    media.type === "series" ? "/series" : "/movies";

  const identifier = media.slug || media._id || slugify(media.title);

  return (
    <Link
      href={`${href}/${encodeURIComponent(identifier)}`}
      className="group block min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#14141f] transition duration-300 hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-xl hover:shadow-violet-950/20"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-[#20202d]">
        {media.poster ? (
          <img
            src={media.poster}
            alt={`${media.title} poster`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-gray-500">
            <Film size={42} />
            <span className="px-3 text-center text-sm">
              No Poster Available
            </span>
          </div>
        )}

        {media.quality && (
          <span className="absolute left-2 top-2 rounded-md bg-violet-600 px-2 py-1 text-[10px] font-bold text-white">
            {media.quality}
          </span>
        )}

        <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-1 text-[10px] font-semibold uppercase text-white">
          {media.type}
        </span>
      </div>

      <div className="space-y-2 p-3">
        <h3 className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-violet-400">
          {media.title}
        </h3>

        <div className="flex items-center justify-between gap-2 text-xs text-gray-400">
          {media.releaseYear ? (
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {media.releaseYear}
            </span>
          ) : (
            <span>Year N/A</span>
          )}

          {typeof media.rating === "number" && (
            <span className="flex items-center gap-1 text-yellow-400">
              <Star size={13} fill="currentColor" />
              {media.rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
