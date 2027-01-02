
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
    setQuery("");
    setPage(1);
    setItems([]);
    setTotal(0);
    setTotalPages(0);
    setHasNextPage(false);
    setHasPreviousPage(false);
    setError("");
  }

  return (
    <main className="cb-app-theme min-h-screen overflow-x-clip pb-28 pt-8 text-white sm:pt-12">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Search heading */}

        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-cyan-300/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-100 shadow-[0_4px_0_rgba(0,10,20,.35)] sm:text-xs">
            <Sparkles size={14} />
            ChitroBari Search
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Find Your Next
            <span className="mt-2 block bg-gradient-to-r from-cyan-200 via-sky-300 to-white bg-clip-text text-transparent">
              Favourite Watch
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
            Search movies and series from the ChitroBari
            Telegram media library.
          </p>
        </section>

        {/* Search input */}

        <section className="mx-auto mt-8 max-w-3xl sm:mt-10">
          <div className="rounded-2xl border border-cyan-200/25 bg-[#06364d]/90 p-2 shadow-[0_6px_0_rgba(0,12,25,.5),0_12px_25px_rgba(0,0,0,.25)] backdrop-blur-xl">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search movies, series, actors..."
              onSearch={handleSearch}
            />
          </div>

          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="mt-4 rounded-xl border border-cyan-200/20 bg-cyan-300/10 px-4 py-2.5 text-xs font-bold text-cyan-100"
            >
              CLEAR SEARCH: {query} ×
            </button>
          )}
        </section>

        {/* Empty search state */}

        {!query && (
          <div className="cb-app-card mx-auto mt-12 max-w-xl px-6 py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-200/25 bg-cyan-300/10 text-cyan-100 shadow-[0_5px_0_rgba(0,10,20,.4)]">
              <Search size={30} />
            </div>

            <h2 className="mt-6 text-xl font-bold text-white">
              Start Your Search
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-200">
              Enter a movie or series name above to explore
              available files in our library.
            </p>

            <div className="mt-6 flex justify-center">
              <Film size={20} className="text-cyan-200" />
            </div>
          </div>
        )}

        {/* Minimum search length */}

        {query && query.length < 2 && (
          <div className="cb-app-card mt-8 p-8 text-center">
            <Search
              className="mx-auto text-cyan-200"
              size={32}
            />
            <p className="mt-3 text-sm text-slate-200">
              Enter at least 2 characters to search.
            </p>
          </div>
        )}

        {/* Search results */}

        {query.length >= 2 && (
          <section className="mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200">
                  CHITROBARI SEARCH
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-white">
                  Search Results
                </h2>

                <p className="mt-1 break-words text-xs text-slate-300">
                  Results for{" "}
                  <span className="font-semibold text-cyan-200">
                    “{query}”
                  </span>
                </p>
              </div>

              {!loading && !error && (
                <span className="rounded-xl border border-cyan-200/20 bg-cyan-300/10 px-3 py-2.5 text-xs font-bold text-cyan-100 shadow-[0_4px_0_rgba(0,10,20,.35)]">
                  {total.toLocaleString("en-IN")} titles
                </span>
              )}
            </div>

            {loading && (
              <div className="cb-app-card overflow-hidden p-3">
                <ChitroBariLoader />
              </div>
            )}

            {error && !loading && (
              <div className="cb-app-card p-6 text-center">
                <AlertCircle
                  size={30}
                  className="mx-auto text-rose-300"
                />

                <h3 className="mt-3 font-bold text-white">
                  Search failed
                </h3>

                <p className="mt-2 break-words text-sm text-slate-300">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => setRetry((value) => value + 1)}
                  className="mt-5 rounded-xl border border-cyan-200/30 bg-gradient-to-b from-cyan-400 to-sky-800 px-5 py-3 text-xs font-bold text-white"
                >
                  TRY AGAIN
                </button>
              </div>
            )}

            {!loading && !error && items.length === 0 && (
              <div className="cb-app-card px-6 py-12 text-center">
                <Film
                  size={38}
                  className="mx-auto text-cyan-200/70"
                />

                <h3 className="mt-4 text-lg font-bold text-white">
                  No matching titles found
                </h3>

                <p className="mt-2 text-sm text-slate-300">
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
                      className="flex items-center justify-center gap-1 rounded-xl border border-cyan-200/20 bg-[#07364c] px-2 py-3 text-xs font-bold text-slate-100 disabled:opacity-30"
                    >
                      <ChevronLeft size={15} />
                      BACK
                    </button>

                    <span className="text-center text-xs font-bold text-cyan-200">
                      {page} / {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={!hasNextPage || loading}
                      onClick={() => loadPage(page + 1)}
                      className="flex items-center justify-center gap-1 rounded-xl border border-cyan-200/20 bg-[#07364c] px-2 py-3 text-xs font-bold text-slate-100 disabled:opacity-30"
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
