import type { Media } from "@/types/media";
import {
  Calendar,
  Clock,
  Star,
  Film,
  Languages,
  Tags,
  Play,
  Download,
} from "lucide-react";

interface MediaDetailsProps {
  media: Media;
}

export default function MediaDetails({
  media,
}: MediaDetailsProps) {
  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <div className="relative min-h-[380px] overflow-hidden">
        {media.backdrop && (
          <img
            src={media.backdrop}
            alt={`${media.title} backdrop`}
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#09090f] via-[#09090f]/70 to-black/30" />

        <div className="container relative z-10 flex flex-col gap-8 py-12 md:flex-row md:items-end">
          <div className="mx-auto w-48 shrink-0 overflow-hidden rounded-xl border border-white/10 shadow-2xl md:mx-0 md:w-64">
            {media.poster ? (
              <img
                src={media.poster}
                alt={`${media.title} poster`}
                className="aspect-[2/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] flex-col items-center justify-center gap-3 bg-[#20202d] text-gray-500">
                <Film size={48} />
                <span className="text-sm">No Poster Available</span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 text-center md:text-left">
            <span className="mb-3 inline-block rounded-md bg-violet-600 px-3 py-1 text-xs font-bold uppercase">
              {media.type}
            </span>

            <h1 className="text-3xl font-extrabold md:text-5xl">
              {media.title}
            </h1>

            <div className="mt-5 flex flex-wrap justify-center gap-4 text-sm text-gray-300 md:justify-start">
              {media.releaseYear && (
                <span className="flex items-center gap-2">
                  <Calendar size={16} />
                  {media.releaseYear}
                </span>
              )}

              {media.duration && (
                <span className="flex items-center gap-2">
                  <Clock size={16} />
                  {media.duration} minutes
                </span>
              )}

              {typeof media.rating === "number" && (
                <span className="flex items-center gap-2 text-yellow-400">
                  <Star size={16} fill="currentColor" />
                  {media.rating.toFixed(1)}
                </span>
              )}
            </div>

            {media.quality && (
              <p className="mt-4 text-sm text-violet-300">
                Quality: {media.quality}
              </p>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <button
                type="button"
                disabled
                className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-violet-600/50 px-5 py-3 text-sm font-bold text-white/70"
                title="Streaming will be connected later"
              >
                <Play size={18} />
                Watch Online
              </button>

              <button
                type="button"
                disabled
                className="flex cursor-not-allowed items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white/60"
                title="Download will be connected later"
              >
                <Download size={18} />
                Download
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container space-y-8 py-8">
        {media.description && (
          <section>
            <h2 className="mb-3 text-xl font-bold">Overview</h2>
            <p className="max-w-4xl text-sm leading-7 text-gray-300">
              {media.description}
            </p>
          </section>
        )}

        {media.genres && media.genres.length > 0 && (
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              <Tags size={19} className="text-violet-400" />
              Genres
            </h2>
            <div className="flex flex-wrap gap-2">
              {media.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-white/10 bg-[#14141f] px-4 py-2 text-xs text-gray-300"
                >
                  {genre}
                </span>
              ))}
            </div>
          </section>
        )}

        {media.languages && media.languages.length > 0 && (
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              <Languages size={19} className="text-violet-400" />
              Languages
            </h2>
            <div className="flex flex-wrap gap-2">
              {media.languages.map((language) => (
                <span
                  key={language}
                  className="rounded-full border border-white/10 bg-[#14141f] px-4 py-2 text-xs text-gray-300"
                >
                  {language}
                </span>
              ))}
            </div>
          </section>
        )}

        {media.type === "series" && (
          <section className="rounded-xl border border-white/10 bg-[#14141f] p-5">
            <h2 className="mb-2 text-lg font-bold">Series Information</h2>
            <div className="flex flex-wrap gap-6 text-sm text-gray-300">
              {typeof media.totalSeasons === "number" && (
                <span>{media.totalSeasons} Seasons</span>
              )}
              {typeof media.totalEpisodes === "number" && (
                <span>{media.totalEpisodes} Episodes</span>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
              }
