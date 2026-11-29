
import type { Metadata } from "next";
import SearchBar from "@/components/common/SearchBar";
import MediaGrid from "@/components/media/MediaGrid";
import type { Media } from "@/types/media";
import { Clapperboard } from "lucide-react";

export const metadata: Metadata = {
  title: "Web Series",
  description: "Explore web series on ChitroBari.",
};

const series: Media[] = [];

export default function SeriesPage() {
  return (
    <div className="container min-h-screen py-10">
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <Clapperboard size={28} className="text-violet-400" />

          <h1 className="text-3xl font-extrabold text-white">
            All Web Series
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          Explore your favourite web series on ChitroBari.
        </p>
      </div>

      <div className="mb-8">
        <SearchBar placeholder="Search web series..." />
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">
          Series Collection
        </h2>

        <span className="text-sm text-gray-400">
          {series.length} Series
        </span>
      </div>

      <MediaGrid
        items={series}
        emptyMessage="No web series available yet. Please check again later."
      />
    </div>
  );
}
