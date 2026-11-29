
import Link from "next/link";
import {
  Flame,
  Laugh,
  Heart,
  Ghost,
  Sword,
  Sparkles,
  Clapperboard,
  Drama,
} from "lucide-react";

const genres = [
  { name: "Action", icon: Sword },
  { name: "Comedy", icon: Laugh },
  { name: "Romance", icon: Heart },
  { name: "Horror", icon: Ghost },
  { name: "Drama", icon: Drama },
  { name: "Thriller", icon: Flame },
  { name: "Adventure", icon: Sparkles },
  { name: "Documentary", icon: Clapperboard },
];

export default function GenreSection() {
  return (
    <section className="container py-8">
      <div className="mb-5">
        <h2 className="text-xl font-extrabold text-white sm:text-2xl">
          Explore by Genre
        </h2>
        <p className="mt-1 text-sm text-gray-400">
          Find entertainment based on your mood.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {genres.map((genre) => {
          const Icon = genre.icon;

          return (
            <Link
              key={genre.name}
              href={`/movies?genre=${encodeURIComponent(genre.name)}`}
              className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#14141f] p-4 transition hover:border-violet-500/60 hover:bg-violet-500/10"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400 transition group-hover:bg-violet-600 group-hover:text-white">
                <Icon size={20} />
              </span>

              <span className="text-sm font-bold text-gray-200 transition group-hover:text-violet-300">
                {genre.name}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
