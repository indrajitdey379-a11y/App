
import Link from "next/link";
import { Star, Calendar, Film, Clapperboard } from "lucide-react";
import type { Media } from "@/types/media";

interface MovieCardProps {
  media: Media;
}

export default function MovieCard({ media }: MovieCardProps) {
  const isSeries = media.type === "series";
  const basePath = isSeries ? "/series" : "/movies";

  // The detail API requires the original MongoDB file ID.
  const identifier = media._id;

  const cardContent = (
    <>
      <div className="relative aspect-[2/3] overflow-hidden bg-[#20202d]">
        {media.poster ? (
          <img
            src={media.poster}
            alt={`${media.title} poster`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-gray-500">
            {isSeries ? (
              <Clapperboard size={42} />
            ) : (
              <Film size={42} />
            )}

            <span className="px-3 text-center text-sm">
              Poster Coming Soon
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-80 transition duration-300 group-hover:opacity-100" />

        {media.quality && (
          <span className="absolute left-2 top-2 rounded-md border border-violet-300/20 bg-violet-600/90 px-2 py-1 text-[10px] font-bold text-white shadow-lg">
            {media.quality}
          </span>
        )}

        <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-1 text-[10px] font-semibold uppercase text-white backdrop-blur">
          {media.type}
        </span>

        <div className="absolute bottom-0 left-0 right-0 translate-y-3 p-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-bold text-white shadow-lg">
            View Details
          </span>
        </div>
      </div>

      <div className="space-y-2 p-3">
        <h3 className="line-clamp-2 min-h-10 text-sm font-bold text-white transition group-hover:text-violet-400">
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
    </>
  );

  const className =
    "group block min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#14141f] transition duration-300 hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-xl hover:shadow-violet-950/20";

  // Without a database ID, do not send the user to a broken detail URL.
  if (!identifier) {
    return (
      <article className={`${className} cursor-not-allowed opacity-80`}>
        {cardContent}
      </article>
    );
  }

  return (
    <Link
      href={`${basePath}/${encodeURIComponent(identifier)}`}
      className={className}
    >
      {cardContent}
    </Link>
  );
}
