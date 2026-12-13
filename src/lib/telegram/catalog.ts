
import "server-only";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export interface CatalogMedia {
  id: string;
  catalogId: string;
  tmdbId: number | null;

  title: string;
  originalFileName: string;
  tmdbQuery: string;

  type: "movie" | "series";
  year: number | null;

  overview: string;
  poster: string | null;
  backdrop: string | null;

  season: number | null;
  episode: number | null;
  episodeTitle: string | null;

  quality: string | null;
  qualities: string[];

  print: string | null;
  source: string | null;
  sources: string[];
  codec: string | null;

  audio: string | null;
  resolution: string | null;

  language: string | null;
  languages: string[];

  episodes: string[];

  seasonPackCount: number;

  fileSize: number;
  fileCount: number;
  hasCover: boolean;

  totalSeasons: number;
  totalEpisodes: number;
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
  catalogId?: string;
  tmdbId?: number | null;

  title?: string;
  originalFileName?: string;
  tmdbQuery?: string;

  type?: "movie" | "series";
  year?: number | null;

  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;

  quality?: string | null;
  qualities?: string[];
  sources?: string[];

  print?: string | null;
  source?: string | null;
  codec?: string | null;

  language?: string | null;
  languages?: string[];

  episodes?: string[];
  seasons?: number[];

  seasonPackCount?: number;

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
    throw new Error("BOT_API_URL must be a valid URL.");
  }

  if (
    baseUrl.protocol !== "https:" &&
    baseUrl.protocol !== "http:"
  ) {
    throw new Error("BOT_API_URL must use HTTP or HTTPS.");
  }

  return { baseUrl, apiKey };
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0
    )
    .map((item) => item.trim());
}

function safeNumber(value: unknown): number {
  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? number
    : 0;
}

function tmdbImage(
  path: string | null | undefined,
  size: "w342" | "w500" | "w780" | "original"
): string | null {
  if (
    typeof path !== "string" ||
    !path.trim() ||
    !path.startsWith("/")
  ) {
    return null;
  }

  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

function normalizeItem(
  raw: RailwayCatalogItem
): CatalogMedia | null {
  if (
    !raw ||
    typeof raw.id !== "string" ||
    !raw.id.trim() ||
    typeof raw.catalogId !== "string" ||
    !raw.catalogId.trim() ||
    typeof raw.title !== "string" ||
    !raw.title.trim()
  ) {
    return null;
  }

  if (raw.type !== "movie" && raw.type !== "series") {
    return null;
  }

  const qualities = cleanStringArray(raw.qualities);
  const languages = cleanStringArray(raw.languages);
  const sources = cleanStringArray(raw.sources);

  return {
    id: raw.id,
    catalogId: raw.catalogId,

    tmdbId:
      typeof raw.tmdbId === "number"
        ? raw.tmdbId
        : null,

    title: raw.title.trim(),

    originalFileName:
      typeof raw.originalFileName === "string"
        ? raw.originalFileName
        : "",

    tmdbQuery: raw.title.trim(),

    type: raw.type,

    year:
      typeof raw.year === "number"
        ? raw.year
        : null,

    overview:
      typeof raw.overview === "string"
        ? raw.overview
        : "",

    poster: tmdbImage(raw.posterPath, "w500"),
    backdrop: tmdbImage(raw.backdropPath, "w780"),

    season: null,
    episode: null,
    episodeTitle: null,

    quality:
      typeof raw.quality === "string"
        ? raw.quality
        : qualities.join(", ") || null,

    qualities,

    print:
      typeof raw.print === "string"
        ? raw.print
        : null,

    source:
      typeof raw.source === "string"
        ? raw.source
        : sources.join(", ") || null,

    sources,

    codec:
      typeof raw.codec === "string"
        ? raw.codec
        : null,

    audio: null,
    resolution: null,

    language:
      languages[0] || null,

    languages,

    episodes:
      raw.type === "series"
        ? cleanStringArray(raw.episodes)
        : [],

    seasonPackCount: safeNumber(raw.seasonPackCount),

    fileSize: safeNumber(raw.fileSize),
    fileCount: safeNumber(raw.fileCount),

    hasCover: Boolean(raw.posterPath || raw.hasCover),

    totalSeasons: safeNumber(raw.totalSeasons),
    totalEpisodes: safeNumber(raw.totalEpisodes),
  };
}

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
    Math.max(1, Math.floor(options.limit || DEFAULT_LIMIT))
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

  const total = safeNumber(remotePagination.total);

  const totalPages =
    safeNumber(remotePagination.totalPages) ||
    Math.ceil(total / limit);

  return {
    items,
    query,

    pagination: {
      page: safeNumber(remotePagination.page) || page,
      limit: safeNumber(remotePagination.limit) || limit,
      total,
      totalPages,

      hasNextPage:
        remotePagination.hasNextPage === true,

      hasPreviousPage:
        remotePagination.hasPreviousPage === true,
    },

    summary: {
      total: safeNumber(remoteSummary.total) || total,
      movies: safeNumber(remoteSummary.movies),
      series: safeNumber(remoteSummary.series),
    },
  };
}

export async function getMediaCatalog(
  options: CatalogOptions = {}
): Promise<CatalogResult> {
  return fetchRailwayCatalog(options);
}
