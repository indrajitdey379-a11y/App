
import "server-only";

import type { Filter } from "mongodb";

import {
  getBotFileCollection,
  type BotFileDocument,
} from "@/lib/telegram/bot-database";

import { parseBotFileName } from "@/lib/telegram/file-parser";

const VIDEO_EXTENSIONS =
  "mkv|mp4|avi|mov|m4v|webm|ts|mpeg|mpg|wmv|flv";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const BROWSE_CACHE_TTL = 60_000;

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

interface CatalogGroup {
  item: CatalogMedia;
  qualities: Set<string>;
  episodes: Set<string>;
  seasons: Set<number>;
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

let browseCache:
  | {
      expiresAt: number;
      items: CatalogMedia[];
    }
  | null = null;

let browseCachePromise: Promise<CatalogMedia[]> | null = null;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function createVideoFilter(query: string): Filter<BotFileDocument> {
  const videoConditions: Filter<BotFileDocument>[] = [
    { file_type: { $regex: /^video$/i } },
    { mime_type: { $regex: /^video\//i } },
    {
      file_name: {
        $regex: `\\.(${VIDEO_EXTENSIONS})$`,
        $options: "i",
      },
    },
  ];

  const conditions: Filter<BotFileDocument>[] = [
    { $or: videoConditions },
  ];

  if (query) {
    conditions.push({
      file_name: {
        $regex: escapeRegex(query),
        $options: "i",
      },
    });
  }

  return { $and: conditions };
}

function createEmptyResult(
  query: string,
  page: number,
  limit: number
): CatalogResult {
  return {
    items: [],
    query,
    pagination: {
      page,
      limit,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    },
    summary: {
      total: 0,
      movies: 0,
      series: 0,
    },
  };
}

function getEpisodeKey(
  season: number | null,
  episode: number | null
): string | null {
  if (season === null || episode === null) return null;
  return `${season}:${episode}`;
}

function sortQualities(qualities: Set<string>): string | null {
  return (
    Array.from(qualities)
      .sort((a, b) => {
        const first = Number.parseInt(a, 10) || 0;
        const second = Number.parseInt(b, 10) || 0;
        return second - first;
      })
      .join(" / ") || null
  );
}

async function buildCatalogItems(
  query: string,
  type?: "movie" | "series"
): Promise<CatalogMedia[]> {
  const collection = await getBotFileCollection();

  const cursor = collection
    .find(createVideoFilter(query))
    .sort({ _id: -1 });

  const groups = new Map<string, CatalogGroup>();

  for await (const document of cursor) {
    const parsed = parseBotFileName(document.file_name || "");

    if (parsed.type !== "movie" && parsed.type !== "series") {
      continue;
    }

    if (type && parsed.type !== type) {
      continue;
    }

    const title = (parsed.title || "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/@\w+/g, "")
      .replace(/[._]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const normalized = normalizeTitle(title);

    if (!title || !normalized) continue;

    const year = parsed.year || null;

    const key =
      parsed.type === "series"
        ? `series:${normalized}`
        : `movie:${normalized}:${year || "unknown"}`;

    const existing = groups.get(key);

    if (existing) {
      if (parsed.quality) {
        existing.qualities.add(parsed.quality);
      }

      if (!existing.item.year && year) {
        existing.item.year = year;
      }

      if (!existing.item.language && parsed.language) {
        existing.item.language = parsed.language;
      }

      if (!existing.item.hasCover && document.cover) {
        existing.item.hasCover = true;
      }

      if (
        parsed.type === "series" &&
        parsed.season !== null &&
        parsed.season !== undefined
      ) {
        existing.seasons.add(parsed.season);
      }

      if (parsed.type === "series") {
        const episodeKey = getEpisodeKey(
          parsed.season ?? null,
          parsed.episode ?? null
        );

        if (episodeKey) {
          existing.episodes.add(episodeKey);
        }
      }

      continue;
    }

    const item: CatalogMedia = {
      id: String(document._id),
      title,
      originalFileName: document.file_name || "",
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
      fileSize: Number(document.file_size) || 0,
      hasCover: Boolean(document.cover),
    };

    const seasons = new Set<number>();
    const episodes = new Set<string>();

    if (
      parsed.type === "series" &&
      parsed.season !== null &&
      parsed.season !== undefined
    ) {
      seasons.add(parsed.season);
    }

    if (parsed.type === "series") {
      const episodeKey = getEpisodeKey(
        parsed.season ?? null,
        parsed.episode ?? null
      );

      if (episodeKey) {
        episodes.add(episodeKey);
      }
    }

    groups.set(key, {
      item,
      qualities: new Set(
        parsed.quality ? [parsed.quality] : []
      ),
      seasons,
      episodes,
    });
  }

  return Array.from(groups.values())
    .map((group) => ({
      ...group.item,
      quality: sortQualities(group.qualities),
      ...(group.item.type === "series"
        ? {
            totalSeasons: group.seasons.size,
            totalEpisodes: group.episodes.size,
          }
        : {}),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

async function getBrowseCatalog(): Promise<CatalogMedia[]> {
  if (browseCache && browseCache.expiresAt > Date.now()) {
    return browseCache.items;
  }

  if (browseCachePromise) {
    return browseCachePromise;
  }

  browseCachePromise = buildCatalogItems("")
    .then((items) => {
      browseCache = {
        items,
        expiresAt: Date.now() + BROWSE_CACHE_TTL,
      };

      return items;
    })
    .catch((error) => {
      browseCache = null;
      throw error;
    })
    .finally(() => {
      browseCachePromise = null;
    });

  return browseCachePromise;
}

export async function getMediaCatalog(
  options: CatalogOptions = {}
): Promise<CatalogResult> {
  const query = (options.query || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 150);

  const page = Math.max(1, Math.floor(options.page || 1));

  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, Math.floor(options.limit || DEFAULT_LIMIT))
  );

  if (query.length === 1) {
    return createEmptyResult(query, page, limit);
  }

  const allItems = query
    ? await buildCatalogItems(query, options.type)
    : (await getBrowseCatalog()).filter(
        (item) => !options.type || item.type === options.type
      );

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
