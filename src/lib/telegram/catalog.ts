
import "server-only";
import { parseBotFileName } from "@/lib/telegram/file-parser";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const PAGE_SIZE = 100;
const CACHE_TTL = 5 * 60 * 1000;

interface BotFile {
  file_id: string;
  file_name: string;
  file_size: number;
  file_type?: string | null;
  mime_type?: string | null;
  cover?: string | null;
}

export interface CatalogMedia {
  id: string;
  title: string;
  originalFileName: string;
  type: "movie" | "series";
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
  hasCover: boolean;
  totalSeasons?: number;
  totalEpisodes?: number;
}

interface Group {
  item: CatalogMedia;
  qualities: Set<string>;
  seasons: Set<number>;
  episodes: Set<string>;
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

let cachedFiles: BotFile[] | null = null;
let cacheExpiry = 0;
let pendingFetch: Promise<BotFile[]> | null = null;

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

async function fetchBotFiles(): Promise<BotFile[]> {
  const baseUrl = process.env.BOT_API_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.WEBSITE_API_KEY?.trim();

  if (!baseUrl || !apiKey) {
    throw new Error("BOT_API_URL or WEBSITE_API_KEY is missing.");
  }

  const files: BotFile[] = [];
  let cursor = "";

  for (let page = 0; page < 1000; page++) {
    const url = new URL(`${baseUrl}/api/website/catalog`);
    url.searchParams.set("limit", String(PAGE_SIZE));
    if (cursor) url.searchParams.set("after", cursor);

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.success || !Array.isArray(data.files)) {
      throw new Error(data?.error || `Bot API error: ${response.status}`);
    }

    files.push(...data.files);

    if (!data.has_more || !data.next_cursor) {
      return files;
    }

    cursor = String(data.next_cursor);
  }

  throw new Error("Catalogue exceeded the safety limit.");
}

async function getBotFiles(): Promise<BotFile[]> {
  if (cachedFiles && Date.now() < cacheExpiry) {
    return cachedFiles;
  }

  if (!pendingFetch) {
    pendingFetch = fetchBotFiles()
      .then((files) => {
        cachedFiles = files;
        cacheExpiry = Date.now() + CACHE_TTL;
        return files;
      })
      .finally(() => {
        pendingFetch = null;
      });
  }

  return pendingFetch;
}

function buildItems(
  files: BotFile[],
  query: string,
  type?: "movie" | "series"
): CatalogMedia[] {
  const groups = new Map<string, Group>();
  const search = normalize(query);

  for (const file of files) {
    const name = file.file_name || "";

    const isVideo =
      /^video$/i.test(file.file_type || "") ||
      /^video\//i.test(file.mime_type || "") ||
      /\.(mkv|mp4|avi|mov|m4v|webm|ts|mpeg|mpg|wmv|flv)$/i.test(name);

    if (!isVideo) continue;

    const parsed = parseBotFileName(name);

    if (parsed.type !== "movie" && parsed.type !== "series") continue;
    if (type && parsed.type !== type) continue;

    const title = (parsed.title || "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/@\w+/g, "")
      .replace(/[._]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const normalized = normalize(title);

    if (!title || !normalized) continue;
    if (search && !normalized.includes(search)) continue;

    const year = parsed.year || null;
    const key = parsed.type === "series"
      ? `series:${normalized}`
      : `movie:${normalized}:${year || "unknown"}`;

    const existing = groups.get(key);

    if (existing) {
      if (parsed.quality) existing.qualities.add(parsed.quality);
      if (!existing.item.year && year) existing.item.year = year;
      if (!existing.item.language && parsed.language) {
        existing.item.language = parsed.language;
      }
      if (!existing.item.hasCover && file.cover) {
        existing.item.hasCover = true;
      }

      if (parsed.type === "series" && parsed.season != null) {
        existing.seasons.add(parsed.season);
      }

      if (parsed.type === "series" && parsed.season != null && parsed.episode != null) {
        existing.episodes.add(`${parsed.season}:${parsed.episode}`);
      }

      continue;
    }

    const item: CatalogMedia = {
      id: String(file.file_id),
      title,
      originalFileName: name,
      type: parsed.type,
      year,
      season: parsed.season ?? null,
      episode: parsed.episode ?? null,
      episodeTitle: parsed.episodeTitle ?? null,
      quality: parsed.quality ?? null,
      resolution: parsed.resolution ?? null,
      source: parsed.source ?? null,
      codec: parsed.codec ?? null,
      audio: parsed.audio ?? null,
      language: parsed.language ?? null,
      fileSize: Number(file.file_size) || 0,
      hasCover: Boolean(file.cover),
    };

    const seasons = new Set<number>();
    const episodes = new Set<string>();

    if (parsed.type === "series" && parsed.season != null) {
      seasons.add(parsed.season);
    }

    if (parsed.type === "series" && parsed.season != null && parsed.episode != null) {
      episodes.add(`${parsed.season}:${parsed.episode}`);
    }

    groups.set(key, {
      item,
      qualities: new Set(parsed.quality ? [parsed.quality] : []),
      seasons,
      episodes,
    });
  }

  return Array.from(groups.values())
    .map(({ item, qualities, seasons, episodes }) => ({
      ...item,
      quality: Array.from(qualities)
        .sort((a, b) => (parseInt(b, 10) || 0) - (parseInt(a, 10) || 0))
        .join(" / ") || null,
      ...(item.type === "series"
        ? {
            totalSeasons: seasons.size,
            totalEpisodes: episodes.size,
          }
        : {}),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function getMediaCatalog(
  options: CatalogOptions = {}
): Promise<CatalogResult> {
  const query = (options.query || "").trim().replace(/\s+/g, " ").slice(0, 150);
  const page = Math.max(1, Math.floor(options.page || 1));
  const limit = Math.min(MAX_LIMIT, Math.max(1, Math.floor(options.limit || DEFAULT_LIMIT)));

  const files = await getBotFiles();
  const allItems = query.length === 1 ? [] : buildItems(files, query, options.type);

  const total = allItems.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;

  return {
    items: allItems.slice(start, start + limit),
    query,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && total > 0,
    },
    summary: {
      total,
      movies: allItems.filter((item) => item.type === "movie").length,
      series: allItems.filter((item) => item.type === "series").length,
    },
  };
}
