
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Layers3,
  RefreshCw,
  Search,
  Sparkles,
  Tv,
  Bell,
} from "lucide-react";

import { getMedia, type MediaItem } from "../lib/media-api";
import type { Media } from "../types/media";
import MediaGrid from "./media/MediaGrid";
import SearchBar from "./common/SearchBar";
import ChitroBariLoader from "./common/ChitroBariLoader";

export type FilterType = "all" | "movie" | "series";

export type HomePageMode =
  | "home"
  | "movies"
  | "series"
  | "search";

interface HomePageProps {
  onOpenMedia?: (media: Media) => void;
  mode?: HomePageMode;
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

export default function HomePage({
  onOpenMedia,
  mode = "home",
}: HomePageProps) {
  const [filter, setFilter] = useState<FilterType>(
    mode === "movies"
      ? "movie"
      : mode === "series"
        ? "series"
        : "all"
  );

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Media[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fromCache, setFromCache] = useState(false);
  const [retry, setRetry] = useState(0);

  const searchOnly = mode === "search";

  useEffect(() => {
    if (mode === "movies") {
      setFilter("movie");
      setPage(1);
      setSearch("");
    } else if (mode === "series") {
      setFilter("series");
      setPage(1);
      setSearch("");
    } else if (mode === "home") {
      setFilter("all");
      setPage(1);
      setSearch("");
    } else if (mode === "search") {
      setFilter("all");
      setPage(1);
    }
  }, [mode]);

  useEffect(() => {
    let active = true;

    async function loadMedia() {
      setLoading(true);
      setError("");

      try {
        const result = await getMedia({
          type: filter === "all" ? undefined : filter,
          search: search || undefined,
          page,
          limit: ITEMS_PER_PAGE,
        });

        if (!active) return;

        const response = result.data;

        if (!response.success) {
          throw new Error("Unable to load the media catalogue.");
        }

        const mappedItems = (response.data || []).map(mapMedia);

        setItems(mappedItems);
        setTotal(response.pagination?.total || 0);
        setTotalPages(response.pagination?.totalPages || 1);
        setHasNextPage(response.pagination?.hasNextPage || false);
        setHasPreviousPage(
          response.pagination?.hasPreviousPage || false
        );
        setFromCache(result.fromCache);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load ChitroBari collection."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadMedia();

    return () => {
      active = false;
    };
  }, [filter, page, search, retry]);

  function changeFilter(value: FilterType) {
    setFilter(value);
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changePage(nextPage: number) {
    if (nextPage < 1 || nextPage > totalPages) return;

    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSearch(value: string) {
    setSearch(value.trim());
    setPage(1);

    if (!searchOnly) {
      document
        .getElementById("cb-collection")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  }

  const filters = [
    { value: "all" as const, label: "ALL", icon: Layers3 },
    { value: "movie" as const, label: "MOVIES", icon: Film },
    { value: "series" as const, label: "WEB SERIES", icon: Tv },
  ];

  const pageTitle =
    mode === "movies"
      ? "Movies"
      : mode === "series"
        ? "Web Series"
        : mode === "search"
          ? "Search"
          : "Latest Releases";

  return (
    <main className="cb-app-theme min-h-screen overflow-x-clip pb-28 text-white">
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {fromCache && (
          <div className="pt-3 text-center text-[10px] font-bold tracking-wider text-cyan-100">
            SAVED CONTENT · OFFLINE CACHE
          </div>
        )}

        {!searchOnly && (
          <section className="pt-7 sm:pt-9">
            <div className="cb-app-card overflow-hidden">
              <div className="flex items-center gap-2 border-b border-cyan-200/15 px-4 py-3">
                <Bell size={17} className="shrink-0 text-cyan-200" />

                <h2 className="text-xs font-black tracking-[0.16em] text-cyan-100 sm:text-sm">
                  CHITROBARI NOTICE
                </h2>

                <span className="ml-auto h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
              </div>

              <div className="px-4 py-4 sm:px-5">
                <p className="text-sm leading-7 text-slate-100 sm:text-base">
                  Welcome to CHITROBARI. Explore our movie and web series
                  collection and check the available qualities.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="pt-7 sm:pt-9">
          <div className="mb-3 flex items-center gap-2">
            <Search size={17} className="text-cyan-200" />

            <h2 className="text-xs font-black tracking-[0.13em] text-slate-100 sm:text-sm">
              SEARCH YOUR FAVOURITE TITLE
            </h2>
          </div>

          <div className="rounded-xl border border-cyan-200/20 bg-[#06364d]/90 p-2 shadow-[0_5px_0_rgba(0,12,25,.45),0_10px_20px_rgba(0,0,0,.2)] transition duration-200 focus-within:border-cyan-200/60">
            <SearchBar
              placeholder="Search movies and web series..."
              onSearch={handleSearch}
              className="[&_form]:max-w-none [&_form]:rounded-lg [&_form]:border-0 [&_form]:bg-transparent [&_form]:p-1 [&_form_button]:rounded-lg [&_form_button]:bg-gradient-to-b [&_form_button]:from-cyan-400 [&_form_button]:to-sky-700 [&_form_button]:text-white"
            />
          </div>

          {search && (
            <button
              type="button"
              onClick={() => handleSearch("")}
              className="mt-3 rounded-lg border border-cyan-200/20 bg-cyan-300/10 px-3 py-2 text-xs font-bold text-cyan-100"
            >
              CLEAR SEARCH: {search} ×
            </button>
          )}
        </section>

        {!searchOnly && (
          <section
            id="cb-collection"
            className="scroll-mt-5 pt-10 sm:pt-12"
          >
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-cyan-200">
                  <Clapperboard size={17} />

                  <span className="text-[10px] font-black tracking-[0.2em] sm:text-xs">
                    LATEST COLLECTION
                  </span>
                </div>

                <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {pageTitle.split(" ")[0]}{" "}
                  <span className="text-cyan-300">
                    {pageTitle.split(" ").slice(1).join(" ")}
                  </span>
                </h2>

                <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                  Choose a title to view available details.
                </p>
              </div>

              <div className="shrink-0 rounded-xl border border-cyan-200/20 bg-cyan-300/10 px-3 py-2.5 text-right shadow-[0_4px_0_rgba(0,10,20,.4)] sm:px-4">
                <p className="text-base font-black text-cyan-100 sm:text-xl">
                  {loading ? "..." : total.toLocaleString("en-IN")}
                </p>

                <p className="text-[9px] font-bold tracking-wider text-slate-300 sm:text-[10px]">
                  TOTAL TITLES
                </p>
              </div>
            </div>
          </section>
        )}

        {!searchOnly && (
          <>
            <section className="pt-6">
              <div className="flex gap-3 overflow-x-auto px-1 pb-3">
                {filters.map((option) => {
                  const Icon = option.icon;
                  const active = filter === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => changeFilter(option.value)}
                      aria-pressed={active}
                      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-[11px] font-black tracking-wide sm:px-5 sm:text-xs ${
                        active
                          ? "border-cyan-200/50 bg-gradient-to-b from-cyan-400 to-sky-800 text-white"
                          : "border-cyan-200/15 bg-[#07364c] text-slate-200"
                      }`}
                    >
                      <Icon size={17} />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="flex items-center justify-between border-b border-cyan-100/15 py-3">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-cyan-200" />

                <span className="text-[10px] font-bold tracking-wider text-slate-200">
                  CHITROBARI COLLECTION
                </span>
              </div>

              <span className="text-[10px] font-semibold text-slate-300">
                {filter === "all"
                  ? "ALL TITLES"
                  : filter === "movie"
                    ? "MOVIES"
                    : "WEB SERIES"}
              </span>
            </div>
          </>
        )}

        {searchOnly && (
          <div className="flex items-center justify-between border-b border-cyan-100/15 py-4">
            <h2 className="text-xl font-black text-white">
              Search <span className="text-cyan-300">Results</span>
            </h2>

            <span className="text-xs text-slate-300">
              {total.toLocaleString("en-IN")} titles
            </span>
          </div>
        )}

        {loading && (
          <div className="mt-6 overflow-hidden rounded-xl">
            <ChitroBariLoader />
          </div>
        )}

        {!loading && error && (
          <div className="cb-app-card mt-6 p-6 text-center">
            <h2 className="text-lg font-black text-rose-200">
              Unable to Load Media
            </h2>

            <p className="mt-2 text-xs text-slate-300">{error}</p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-cyan-200/30 bg-gradient-to-b from-cyan-400 to-sky-800 px-5 py-3 text-xs font-black text-white"
            >
              <RefreshCw size={15} />
              TRY AGAIN
            </button>
          </div>
        )}

        {!loading && !error && (
          <section className="pb-8 pt-5">
            <MediaGrid
              items={items}
              emptyMessage={
                search
                  ? "No matching titles found."
                  : "No movies or web series are currently available."
              }
              onOpen={onOpenMedia}
            />
          </section>
        )}

        {!loading && !error && totalPages > 1 && (
          <section className="mx-auto flex max-w-sm items-center justify-between gap-3 pb-12 pt-5">
            <button
              type="button"
              disabled={!hasPreviousPage}
              onClick={() => changePage(page - 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-[#07364c] px-4 py-3 text-xs font-black text-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={17} />
              BACK
            </button>

            <span className="min-w-16 text-center text-xs font-black text-cyan-200">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={!hasNextPage}
              onClick={() => changePage(page + 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-[#07364c] px-4 py-3 text-xs font-black text-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              NEXT
              <ChevronRight size={17} />
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
