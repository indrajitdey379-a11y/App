
"use client";

import { useEffect, useState } from "react";
import {
  Film,
  Tv,
  Search,
  Loader2,
  AlertCircle,
  CalendarDays,
  HardDrive,
  Clapperboard,
} from "lucide-react";

interface SearchMedia {
  id: string;
  title: string;
  originalFileName: string;
  type: "movie" | "series" | "unknown";
  year: number | null;
  season: number | null;
  episode: number | null;
  episodeTitle: string | null;
  quality: string | null;
  resolution: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;
  language: string | null;
  fileSize: number;
  fileType: string;
  mimeType: string | null;
  extension: string | null;
  hasCover: boolean;
}

interface SearchResponse {
  success: boolean;
  message?: string;
  query?: string;
  data: SearchMedia[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  summary?: {
    total: number;
    movies: number;
    seriesEpisodes: number;
    unknown: number;
  };
}

interface SearchResultsProps {
  query: string;
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "Unknown size";
  }

  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(
    index >= 3 ? 2 : 1
  )} ${units[index]}`;
}

function MediaCard({ item }: { item: SearchMedia }) {
  const isSeries = item.type === "series";

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#151522] transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/50 hover:shadow-xl hover:shadow-violet-950/30">
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gradient-to-br from-violet-950/60 via-[#171729] to-[#10101a]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.16),transparent_70%)]" />

        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-violet-300 transition-transform duration-500 group-hover:scale-110">
          {isSeries ? (
            <Tv size={32} />
          ) : (
            <Film size={32} />
          )}
        </div>

        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-300 backdrop-blur-md">
          {item.type === "unknown"
            ? "MEDIA"
            : item.type}
        </span>

        {item.quality && (
          <span className="absolute right-3 top-3 rounded-lg bg-violet-600 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-lg">
            {item.quality}
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="line-clamp-2 min-h-12 text-base font-bold text-white transition-colors group-hover:text-violet-300">
          {item.title}
        </h3>

        {isSeries && item.season !== null && item.episode !== null && (
          <p className="mt-2 text-xs font-semibold text-violet-300">
            Season {item.season} · Episode {item.episode}
          </p>
        )}

        {item.episodeTitle && (
          <p className="mt-1 line-clamp-1 text-xs text-gray-400">
            {item.episodeTitle}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {item.year && (
            <span className="flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1 text-[11px] text-gray-300">
              <CalendarDays size={12} />
              {item.year}
            </span>
          )}

          {item.resolution && (
            <span className="rounded-lg bg-white/5 px-2 py-1 text-[11px] text-gray-300">
              {item.resolution}
            </span>
          )}

          {item.language && (
            <span className="rounded-lg bg-white/5 px-2 py-1 text-[11px] text-gray-300">
              {item.language}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <HardDrive size={13} />
            {formatFileSize(item.fileSize)}
          </span>

          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
            Indexed
          </span>
        </div>
      </div>
    </article>
  );
}

export default function SearchResults({
  query,
}: SearchResultsProps) {
  const [results, setResults] = useState<SearchMedia[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    const normalizedQuery = query.trim();

    setPage(1);
    setResults([]);
    setTotal(0);
    setTotalPages(0);
    setError("");

    if (normalizedQuery.length < 2) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/telegram/search?q=${encodeURIComponent(
            normalizedQuery
          )}&page=1&limit=20`,
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const result: SearchResponse =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Search request failed."
          );
        }

        setResults(result.data || []);
        setTotal(result.pagination?.total || 0);
        setTotalPages(
          result.pagination?.totalPages || 0
        );
      } catch (err) {
        if (
          err instanceof Error &&
          err.name !== "AbortError"
        ) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  async function loadPage(nextPage: number) {
    if (
      nextPage < 1 ||
      nextPage > totalPages ||
      loading
    ) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/telegram/search?q=${encodeURIComponent(
          query
        )}&page=${nextPage}&limit=20`,
        { cache: "no-store" }
      );

      const result: SearchResponse =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load this page."
        );
      }

      setResults(result.data || []);
      setPage(nextPage);
      setTotal(result.pagination?.total || 0);
      setTotalPages(
        result.pagination?.totalPages || 0
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  if (query.trim().length < 2) {
    return (
      <div className="mt-10 rounded-2xl border border-white/10 bg-[#14141f] px-6 py-12 text-center">
        <Search
          size={38}
          className="mx-auto mb-4 text-violet-400"
        />
        <p className="text-sm text-gray-400">
          Enter at least 2 characters to search.
        </p>
      </div>
    );
  }

  return (
    <section className="mt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">
            Search Results
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Results for{" "}
            <span className="font-semibold text-violet-300">
              "{query}"
            </span>
          </p>
        </div>

        {!loading && !error && (
          <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-300">
            {total} files found
          </span>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-[#151522]"
            >
              <div className="aspect-[16/10] bg-white/5" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-white/10" />
                <div className="h-3 w-full rounded bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-7 text-center">
          <AlertCircle
            size={32}
            className="mx-auto mb-3 text-red-400"
          />
          <p className="font-semibold text-white">
            Search failed
          </p>
          <p className="mt-2 text-sm text-gray-400">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && results.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#14141f] px-6 py-12 text-center">
          <Clapperboard
            size={42}
            className="mx-auto mb-4 text-gray-500"
          />
          <h3 className="text-lg font-bold text-white">
            No matching files found
          </h3>
          <p className="mt-2 text-sm text-gray-400">
            Try another movie or series name.
          </p>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => loadPage(page - 1)}
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="rounded-xl bg-violet-600/10 px-4 py-2.5 text-sm font-bold text-violet-300">
                {page} / {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => loadPage(page + 1)}
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {loading && (
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-violet-300">
          <Loader2 size={15} className="animate-spin" />
          Loading results...
        </div>
      )}
    </section>
  );
}
