
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Film,
  Search,
  Sparkles,
} from "lucide-react";

import { getMedia, type MediaItem } from "../lib/media-api";
import type { Media } from "../types/media";
import MediaGrid from "./media/MediaGrid";
import SearchBar from "./common/SearchBar";
import ChitroBariLoader from "./common/ChitroBariLoader";

interface SearchPageProps {
  onOpenMedia?: (media: Media) => void;
}

const ITEMS_PER_PAGE = 20;

function mapMedia(item: MediaItem): Media {
  return {
    _id: item.id,
    slug: item.id,
    catalogId: item.catalogId,
    tmdbId: item.tmdbId,
    title: item.title,
    type: item.type,
    releaseYear:
      typeof item.year === "number" && item.year > 0
        ? item.year
        : undefined,
    overview: item.overview || "",
    description: item.overview || "",
    poster: item.poster || undefined,
    backdrop: item.backdrop || undefined,
    hasCover: item.hasCover === true,
    originalFileName: item.originalFileName,
    tmdbQuery: item.tmdbQuery || item.title,
    quality: item.quality || item.qualities?.[0] || undefined,
    qualities: item.qualities || [],
    print: item.print || undefined,
    source: item.source || item.sources?.[0] || undefined,
    sources: item.sources || [],
    codec: item.codec || undefined,
    audio: item.audio || undefined,
    resolution: item.resolution || undefined,
    languages:
      item.languages?.length
        ? item.languages
        : item.language
          ? [item.language]
          : [],
    episodes: item.type === "series" ? item.episodes || [] : [],
    seasons: item.seasons || [],
    seasonPackCount: item.seasonPackCount || 0,
    totalSeasons: item.totalSeasons || 0,
    totalEpisodes: item.totalEpisodes || 0,
    fileCount: item.fileCount || 0,
    fileSize: item.fileSize || 0,
  };
}

export default function SearchPage({
  onOpenMedia,
}: SearchPageProps) {
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [items, setItems] = useState<Media[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (query.trim().length < 2) {
      setItems([]);
      setTotal(0);
      setTotalPages(0);
      setHasNextPage(false);
      setHasPreviousPage(false);
      setLoading(false);
      setError("");
      return;
    }

    let active = true;

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getMedia({
          search: query.trim(),
          page,
          limit: ITEMS_PER_PAGE,
        });

        if (!active) return;

        if (!result.data.success) {
          throw new Error("Search request failed.");
        }

        setItems((result.data.data || []).map(mapMedia));
        setTotal(result.data.pagination?.total || 0);
        setTotalPages(result.data.pagination?.totalPages || 0);
        setHasNextPage(
          result.data.pagination?.hasNextPage === true
        );
        setHasPreviousPage(
          result.data.pagination?.hasPreviousPage === true
        );
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load search results."
        );
      } finally {
        if (active) setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, page, retry]);

  function handleSearch(value: string) {
    const cleanValue = value.trim();

    setSearchInput(cleanValue);
    setQuery(cleanValue);
    setPage(1);
    setError("");
  }

  function loadPage(nextPage: number) {
    if (
      nextPage < 1 ||
      nextPage > totalPages ||
      loading
    ) {
      return;
    }

    setPage(nextPage);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function clearSearch() {
    setSearchInput("");
    setQuery("");
    setPage(1);
    setItems([]);
    setError("");
  }

  return (
    <main className="cb-cinematic-page min-h-screen overflow-hidden pb-28 pt-8 text-white sm:pt-12">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-40 top-40 h-80 w-80 rounded-full bg-red-700/[0.08] blur-[120px]" />
        <div className="absolute -right-40 top-[500px] h-96 w-96 rounded-full bg-orange-500/[0.05] blur-[130px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Search heading */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-500/25 bg-black/50 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-orange-300 shadow-lg backdrop-blur-md sm:text-xs">
            <Sparkles size={14} />
            ChitroBari Search
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Find Your Next
            <span className="mt-2 block bg-gradient-to-r from-orange-300 via-red-400 to-yellow-200 bg-clip-text text-transparent">
              Favourite Watch
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Search movies and series from the ChitroBari
            Telegram media library.
          </p>
        </section>

        {/* Search bar */}
        <section className="mx-auto mt-8 max-w-3xl sm:mt-10">
          <div className="rounded-2xl border border-red-500/25 bg-[#090606]/85 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <SearchBar
              placeholder="Search movies, series, actors..."
              onSearch={handleSearch}
            />
          </div>

          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="mt-3 text-xs font-bold text-red-300 transition hover:text-white"
            >
              CLEAR SEARCH: {query} ×
            </button>
          )}
        </section>

        {/* Empty search state */}
        {!query && (
          <div className="mx-auto mt-12 max-w-xl rounded-3xl border border-red-500/20 bg-[#090606]/85 px-6 py-12 text-center shadow-2xl shadow-black/40 backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-500/25 bg-orange-500/10 text-orange-300">
              <Search size={30} />
            </div>

            <h2 className="mt-6 text-xl font-bold">
              Start Your Search
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-300">
              Enter a movie or series name above to explore
              available files in our library.
            </p>

            <div className="mt-6 flex justify-center">
              <Film size={20} className="text-orange-400" />
            </div>
          </div>
        )}

        {/* Short query message */}
        {query && query.length < 2 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#111] p-8 text-center">
            <Search
              className="mx-auto text-orange-400"
              size={32}
            />
            <p className="mt-3 text-sm text-gray-400">
              Enter at least 2 characters to search.
            </p>
          </div>
        )}

        {/* Search results */}
        {query.length >= 2 && (
          <section className="mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400">
                  CHITROBARI SEARCH
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-white">
                  Search Results
                </h2>

                <p className="mt-1 break-words text-xs text-gray-400">
                  Results for{" "}
                  <span className="font-semibold text-orange-300">
                    “{query}”
                  </span>
                </p>
              </div>

              {!loading && !error && (
                <span className="rounded-lg border border-orange-400/20 bg-orange-400/10 px-3 py-2 text-xs font-bold text-orange-300">
                  {total.toLocaleString("en-IN")} titles
                </span>
              )}
            </div>

            {loading && (
              <div className="overflow-hidden rounded-2xl">
                <ChitroBariLoader />
              </div>
            )}

            {error && !loading && (
              <div className="rounded-2xl border border-red-500/20 bg-red-950/20 p-6 text-center">
                <AlertCircle
                  size={30}
                  className="mx-auto text-red-400"
                />

                <h3 className="mt-3 font-bold text-white">
                  Search failed
                </h3>

                <p className="mt-2 break-words text-sm text-gray-400">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => setRetry((value) => value + 1)}
                  className="mt-4 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-500"
                >
                  TRY AGAIN
                </button>
              </div>
            )}

            {!loading && !error && items.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#101010] px-6 py-12 text-center">
                <Film
                  size={38}
                  className="mx-auto text-gray-500"
                />

                <h3 className="mt-4 text-lg font-bold text-white">
                  No matching titles found
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  Try another movie or series name.
                </p>
              </div>
            )}

            {!loading && !error && items.length > 0 && (
              <>
                <MediaGrid
                  items={items}
                  emptyMessage="No matching titles found."
                  onOpen={onOpenMedia}
                />

                {totalPages > 1 && (
                  <div className="mx-auto mt-8 grid max-w-sm grid-cols-3 items-center gap-2">
                    <button
                      type="button"
                      disabled={!hasPreviousPage || loading}
                      onClick={() => loadPage(page - 1)}
                      className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-3 text-xs font-bold text-gray-200 transition hover:border-red-400/40 hover:bg-red-500/10 disabled:opacity-30"
                    >
                      <ChevronLeft size={15} />
                      BACK
                    </button>

                    <span className="text-center text-xs font-bold text-orange-300">
                      {page} / {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={!hasNextPage || loading}
                      onClick={() => loadPage(page + 1)}
                      className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-3 text-xs font-bold text-gray-200 transition hover:border-red-400/40 hover:bg-red-500/10 disabled:opacity-30"
                    >
                      NEXT
                      <ChevronRight size={15} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
