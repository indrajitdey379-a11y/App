
"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Film,
} from "lucide-react";

import MediaGrid from "@/components/media/MediaGrid";
import type { Media } from "@/types/media";

interface CatalogItem {
  id: string;
  title: string;
  type: "movie" | "series";
  year: number | null;
  quality: string | null;
  language: string | null;
  hasCover: boolean;
  totalSeasons?: number;
  totalEpisodes?: number;
}

interface SearchResponse {
  success: boolean;
  message?: string;
  data?: CatalogItem[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

interface SearchResultsProps {
  query: string;
}

function mapCatalogItem(item: CatalogItem): Media {
  return {
    _id: item.id,
    slug: item.id,
    title: item.title,
    type: item.type,

    releaseYear:
      typeof item.year === "number" && item.year > 0
        ? item.year
        : undefined,

    quality: item.quality || undefined,
    languages: item.language ? [item.language] : [],

    totalSeasons: item.totalSeasons || 0,
    totalEpisodes: item.totalEpisodes || 0,

    poster: undefined,
    backdrop: undefined,
    description: undefined,
    rating: undefined,
    genres: [],
  };
}

export default function SearchResults({
  query,
}: SearchResultsProps) {
  const [items, setItems] = useState<Media[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const cleanQuery = query.trim();

    setItems([]);
    setTotal(0);
    setPage(1);
    setTotalPages(0);
    setHasNextPage(false);
    setHasPreviousPage(false);
    setError("");

    if (cleanQuery.length < 2) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          q: cleanQuery,
          page: "1",
          limit: "20",
        });

        const response = await fetch(
          `/api/telegram/search?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result =
          (await response.json()) as SearchResponse;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Search request failed."
          );
        }

        const validItems = Array.isArray(result.data)
          ? result.data.filter(
              (item) =>
                typeof item.id === "string" &&
                item.id.length > 0 &&
                typeof item.title === "string" &&
                (item.type === "movie" || item.type === "series")
            )
          : [];

        if (controller.signal.aborted) return;

        setItems(validItems.map(mapCatalogItem));
        setTotal(result.pagination?.total || 0);
        setTotalPages(result.pagination?.totalPages || 0);
        setHasNextPage(
          result.pagination?.hasNextPage === true
        );
        setHasPreviousPage(
          result.pagination?.hasPreviousPage === true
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
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  async function loadPage(nextPage: number) {
    if (
      loading ||
      nextPage < 1 ||
      nextPage > totalPages
    ) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        q: query.trim(),
        page: String(nextPage),
        limit: "20",
      });

      const response = await fetch(
        `/api/telegram/search?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const result =
        (await response.json()) as SearchResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load this page."
        );
      }

      const validItems = Array.isArray(result.data)
        ? result.data.filter(
            (item) =>
              typeof item.id === "string" &&
              typeof item.title === "string" &&
              (item.type === "movie" || item.type === "series")
          )
        : [];

      setItems(validItems.map(mapCatalogItem));
      setPage(nextPage);
      setTotal(result.pagination?.total || 0);
      setTotalPages(result.pagination?.totalPages || 0);
      setHasNextPage(
        result.pagination?.hasNextPage === true
      );
      setHasPreviousPage(
        result.pagination?.hasPreviousPage === true
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load search results."
      );
    } finally {
      setLoading(false);
    }
  }

  if (query.trim().length < 2) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-[#111c24] p-8 text-center">
        <Search className="mx-auto text-emerald-400" size={32} />
        <p className="mt-3 text-sm text-slate-400">
          Enter at least 2 characters to search.
        </p>
      </div>
    );
  }

  return (
    <section className="mt-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
            CHITROBARI SEARCH
          </p>

          <h2 className="mt-1 text-xl font-extrabold text-white">
            Search Results
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Results for{" "}
            <span className="font-semibold text-emerald-300">
              “{query}”
            </span>
          </p>
        </div>

        {!loading && !error && (
          <span className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-300">
            {total.toLocaleString()} titles
          </span>
        )}
      </div>

      {loading && (
        <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#101a22]">
          <Loader2
            size={30}
            className="animate-spin text-emerald-400"
          />
          <p className="text-sm text-slate-400">
            Searching ChitroBari library...
          </p>
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
          <AlertCircle
            size={30}
            className="mx-auto text-red-400"
          />
          <h3 className="mt-3 font-bold text-white">
            Search failed
          </h3>
          <p className="mt-2 break-words text-sm text-slate-400">
            {error}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            TRY AGAIN
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#101a22] px-6 py-12 text-center">
          <Film
            size={38}
            className="mx-auto text-slate-500"
          />
          <h3 className="mt-4 text-lg font-bold text-white">
            No matching titles found
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Try another movie or series name.
          </p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          {/* Same two-column card grid as the home page.
              MovieCard provides the clickable details link. */}
          <MediaGrid
            items={items}
            emptyMessage="No matching titles found."
          />

          {totalPages > 1 && (
            <div className="mx-auto mt-8 grid max-w-sm grid-cols-3 items-center gap-2">
              <button
                type="button"
                disabled={!hasPreviousPage || loading}
                onClick={() => loadPage(page - 1)}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-3 text-xs font-bold text-slate-200 hover:border-emerald-400/40 hover:bg-emerald-500/10 disabled:opacity-30"
              >
                <ChevronLeft size={15} />
                BACK
              </button>

              <span className="text-center text-xs font-bold text-emerald-300">
                {page} / {totalPages}
              </span>

              <button
                type="button"
                disabled={!hasNextPage || loading}
                onClick={() => loadPage(page + 1)}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-3 text-xs font-bold text-slate-200 hover:border-emerald-400/40 hover:bg-emerald-500/10 disabled:opacity-30"
              >
                NEXT
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
