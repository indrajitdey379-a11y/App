
import type { Metadata } from "next";
import SearchBar from "@/components/common/SearchBar";
import MediaGrid from "@/components/media/MediaGrid";
import type { Media } from "@/types/media";
import { Film } from "lucide-react";

export const metadata: Metadata = {
  title: "Movies",
  description: "Explore movies on ChitroBari.",
};

const movies: Media[] = [];

export default function MoviesPage() {
  return (
    <div className="container min-h-screen py-10">
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <Film size={28} className="text-violet-400" />

          <h1 className="text-3xl font-extrabold text-white">
            All Movies
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          Explore your favourite movies on ChitroBari.
        </p>
      </div>

      <div className="mb-8">
        <SearchBar placeholder="Search movies..." />
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">
          Movies Collection
        </h2>

        <span className="text-sm text-gray-400">
          {movies.length} Movies
        </span>
      </div>

      <MediaGrid
        items={movies}
        emptyMessage="No movies available yet. Please check again later."
      />
    </div>
  );
}
