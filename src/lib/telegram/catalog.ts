
import "server-only";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

export interface CatalogMedia {
  id: string;
  title: string;
  originalFileName: string;
  tmdbQuery?: string;

  type: "movie" | "series";
  year: number | null;

  season: number | null;
  episode: number | null;
  episodeTitle: string | null;

  quality: string | null;
  qualities?: string[];

  resolution: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;

  language: string | null;
  languages?: string[];

  fileSize: number;
  fileCount?: number;
  hasCover: boolean;

  totalSeasons?: number;
  totalEpisodes?: number;
}

export interface CatalogOptions {
  query?: string;
  type?: "movie" | "series";
  page?: number;
  limit?: number;
}

export interface CatalogResult {
  items: CatalogMedia[];
  query: string;

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };

  summary: {
    total: number;
    movies: number;
    series: number;
  };
}

interface RailwayCatalogItem {
  id?: string;
  title?: string;
  tmdbQuery?: string;
  originalFileName?: string;

  type?: "movie" | "series";
  year?: number | null;

  quality?: string | null;
  qualities?: string[];

  language?: string | null;
  languages?: string[];

  hasCover?: boolean;
  totalSeasons?: number;
  totalEpisodes?: number;

  fileCount?: number;
  fileSize?: number;
}

interface RailwayCatalogResponse {
  success?: boolean;
  message?: string;
  error?: string;

  items?: RailwayCatalogItem[];

  query?: string;

  pagination?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };

  summary?: {
    total?: number;
    movies?: number;
    series?: number;
  };
}

function getApiConfiguration(): {
  baseUrl: URL;
  apiKey: string;
} {
  const rawBaseUrl = process.env.BOT_API_URL?.trim();
  const apiKey = process.env.WEBSITE_API_KEY?.trim();

  if (!rawBaseUrl) {
    throw new Error("BOT_API_URL is missing.");
  }

  if (!apiKey) {
    throw new Error("WEBSITE_API_KEY is missing.");
  }

  let baseUrl: URL;

  try {
    baseUrl = new URL(rawBaseUrl);
  } catch {
    throw new Error(
      "BOT_API_URL must be a valid absolute URL."
    );
  }

  if (
    baseUrl.protocol !== "https:" &&
    baseUrl.protocol !== "http:"
  ) {
    throw new Error("BOT_API_URL must use HTTP or HTTPS.");
  }

  return {
    baseUrl,
    apiKey,
  };
}

function normalizeItem(
  raw: RailwayCatalogItem
): CatalogMedia | null {
  if (!raw || !raw.id || !raw.title) {
    return null;
  }

  const type =
    raw.type === "series" ? "series" : "movie";

  const qualities = Array.isArray(raw.qualities)
    ? raw.qualities.filter(
        (value): value is string =>
          typeof value === "string" && value.length > 0
      )
    : [];

  const languages = Array.isArray(raw.languages)
    ? raw.languages.filter(
        (value): value is string =>
          typeof value === "string" && value.length > 0
      )
    : [];

  return {
    id: String(raw.id),
    title: String(raw.title),

    originalFileName:
      typeof raw.originalFileName === "string"
        ? raw.originalFileName
        : "",

    tmdbQuery:
      typeof raw.tmdbQuery === "string"
        ? raw.tmdbQuery
        : String(raw.title),

    type,
    year:
      typeof raw.year === "number"
        ? raw.year
        : null,

    // Catalogue entries represent grouped movies/series.
    // Individual episode information is not fabricated here.
    season: null,
    episode: null,
    episodeTitle: null,

    quality:
      typeof raw.quality === "string"
        ? raw.quality
        : qualities.join(" / ") || null,

    qualities,

    resolution: null,
    source: null,
    codec: null,
    audio: null,

    language:
      typeof raw.language === "string"
        ? raw.language
        : languages[0] || null,

    languages,

    fileSize:
      typeof raw.fileSize === "number"
        ? raw.fileSize
        : 0,

    fileCount:
      typeof raw.fileCount === "number"
        ? raw.fileCount
        : 0,

    hasCover: Boolean(raw.hasCover),

    totalSeasons:
      typeof raw.totalSeasons === "number"
        ? raw.totalSeasons
        : 0,

    totalEpisodes:
      typeof raw.totalEpisodes === "number"
        ? raw.totalEpisodes
        : 0,
  };
}

/**
 * Fetch an already grouped and paginated catalogue from Railway.
 *
 * Important:
 * - No direct MongoDB access from this file.
 * - No raw Telegram file download.
 * - No local Movie/Series grouping.
 * - No local pagination.
 */
async function fetchRailwayCatalog(
  options: CatalogOptions
): Promise<CatalogResult> {
  const { baseUrl, apiKey } = getApiConfiguration();

  const query = (options.query || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 150);

  const page = Math.max(
    1,
    Math.floor(options.page || 1)
  );

  const limit = Math.min(
    MAX_LIMIT,
    Math.max(
      1,
      Math.floor(options.limit || DEFAULT_LIMIT)
    )
  );

  const url = new URL(
    "/api/website/catalog",
    baseUrl.origin
  );

  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));

  if (query) {
    url.searchParams.set("q", query);
  }

  if (options.type) {
    url.searchParams.set("type", options.type);
  }

  let response: Response;

  try {
    response = await fetch(url.toString(), {
      method: "GET",

      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey,
      },

      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown network error";

    throw new Error(
      `Unable to connect to Railway Bot API: ${message}`
    );
  }

  const data =
    (await response.json().catch(() => null)) as
      | RailwayCatalogResponse
      | null;

  if (!response.ok) {
    throw new Error(
      data?.message ||
        data?.error ||
        `Railway API returned HTTP ${response.status}.`
    );
  }

  if (!data || data.success !== true) {
    throw new Error(
      data?.message ||
        data?.error ||
        "Railway returned an invalid catalogue response."
    );
  }

  if (!Array.isArray(data.items)) {
    throw new Error(
      "Railway catalogue response is missing the items array."
    );
  }

  const items = data.items
    .map(normalizeItem)
    .filter(
      (item): item is CatalogMedia => item !== null
    );

  const remotePagination = data.pagination || {};
  const remoteSummary = data.summary || {};

  const total = Number(remotePagination.total) || 0;
  const totalPages =
    Number(remotePagination.totalPages) ||
    Math.ceil(total / limit);

  return {
    items,
    query,

    pagination: {
      page:
        Number(remotePagination.page) || page,

      limit:
        Number(remotePagination.limit) || limit,

      total,
      totalPages,

      hasNextPage:
        Boolean(remotePagination.hasNextPage),

      hasPreviousPage:
        Boolean(remotePagination.hasPreviousPage),
    },

    summary: {
      total:
        Number(remoteSummary.total) || total,

      movies:
        Number(remoteSummary.movies) || 0,

      series:
        Number(remoteSummary.series) || 0,
    },
  };
}

/**
 * Public function used by the Website search API route.
 */
export async function getMediaCatalog(
  options: CatalogOptions = {}
): Promise<CatalogResult> {
  return fetchRailwayCatalog(options);
}
