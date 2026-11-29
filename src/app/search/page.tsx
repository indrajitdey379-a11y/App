
import type { Metadata } from "next";
import SearchBar from "@/components/common/SearchBar";
import { Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Search",
  description: "Search movies and series on ChitroBari.",
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
  }>;
}

export default async function SearchPage({
  searchParams,
}: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";

  return (
    <div className="container min-h-screen py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/15 text-violet-400">
              <Search size={32} />
            </div>
          </div>

          <h1 className="text-3xl font-extrabold text-white">
            Search ChitroBari
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            Find your favourite movies and series.
          </p>
        </div>

        <SearchBar
          defaultValue={query}
          placeholder="Enter movie or series name..."
        />

        {query ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#14141f] p-6 text-center">
            <h2 className="text-lg font-bold text-white">
              Search Results
            </h2>

            <p className="mt-3 text-sm text-gray-400">
              Searching for:{" "}
              <span className="font-semibold text-violet-400">
                {query}
              </span>
            </p>

            <p className="mt-3 text-xs text-gray-500">
              Movie database connection is not ready yet.
            </p>
          </div>
        ) : (
          <p className="mt-10 text-center text-sm text-gray-500">
            Enter a title above to start searching.
          </p>
        )}
      </div>
    </div>
  );
}
