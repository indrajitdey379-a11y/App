import "server-only";

import type { Document, Filter } from "mongodb";

import {
  getBotFileCollection,
  BOT_FILE_COLLECTION_NAME,
  type BotFileDocument,
} from "@/lib/telegram/bot-database";

import { getDatabase } from "@/lib/mongodb";
import { parseBotFileName } from "@/lib/telegram/file-parser";

const VIDEO_EXTENSIONS =
  "mkv|mp4|avi|mov|m4v|webm|ts|mpeg|mpg|wmv|flv";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

// Cache 15 মিনিট পর্যন্ত ব্যবহার করা হবে।
const CATALOG_CACHE_TTL = 15 * 60 * 1000;

const CATALOG_CACHE_COLLECTION = "CHITROBARI_MEDIA_CATALOG";
const CATALOG_META_COLLECTION = "CHITROBARI_MEDIA_CATALOG_META";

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

interface CatalogCacheDocument extends Document {
  _id: string;
  sortOrder: number;
  type: "movie" | "series";
  item: CatalogMedia;
}

interface CatalogMetaDocument extends Document {
  _id: string;
  sourceCount: number;
  total: number;
  builtAt: Date;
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

// একই server instance-এ একাধিক Cache Build আটকাবে।
let catalogBuildPromise: Promise<void> | null = null;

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

/**
 * Existing IND_BOTZ থেকে সব ফাইল পড়ে
 * একই সিনেমা/সিরিজকে একটি Group-এ সাজায়।
 *
 * এই Function শুধু Read করে।
 * IND_BOTZ-এ কোনো Write/Delete করে না।
 */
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

/**
 * Persistent MongoDB Cache তৈরি/আপডেট করে।
 * আলাদা Collection ব্যবহার করা হচ্ছে।
 */
async function ensureCatalogCache(): Promise<void> {
  const database = await getDatabase();

  const cache = database.collection<CatalogCacheDocument>(
    CATALOG_CACHE_COLLECTION
  );

  const metadata = database.collection<CatalogMetaDocument>(
    CATALOG_META_COLLECTION
  );

  const sourceCollection = await getBotFileCollection();

  const sourceCount = await sourceCollection.countDocuments({});

  const meta = await metadata.findOne({
    _id: "catalog",
  });

  const builtAt = meta?.builtAt
    ? new Date(meta.builtAt).getTime()
    : 0;

  const cacheIsFresh =
    Boolean(meta) &&
    meta.sourceCount === sourceCount &&
    Date.now() - builtAt < CATALOG_CACHE_TTL;

  if (cacheIsFresh) {
    return;
  }

  if (catalogBuildPromise) {
    await catalogBuildPromise;
    return;
  }

  catalogBuildPromise = (async () => {
    console.log("[ChitroBari] Building media catalogue cache...");

    // সব ফাইল Group করা হচ্ছে।
    const items = await buildCatalogItems("");

    // Cache-এর জন্য আলাদা Collection।
    await cache.deleteMany({});

    if (items.length > 0) {
      const documents: CatalogCacheDocument[] = items.map(
        (item, index) => ({
          _id: `catalog-${index}`,
          sortOrder: index,
          type: item.type,
          item,
        })
      );

      // MongoDB-তে একসঙ্গে Cache Save।
      await cache.insertMany(documents, {
        ordered: false,
      });
    }

    await cache.createIndex({
      type: 1,
      sortOrder: 1,
    });

    await metadata.updateOne(
      { _id: "catalog" },
      {
        $set: {
          sourceCount,
          total: items.length,
          builtAt: new Date(),
        },
      },
      { upsert: true }
    );

    console.log(
      `[ChitroBari] Catalogue cache ready: ${items.length} grouped items`
    );
  })()
    .finally(() => {
      catalogBuildPromise = null;
    });

  await catalogBuildPromise;
}

/**
 * Cache থেকে শুধু প্রয়োজনীয় Page-এর Items আনে।
 * পুরো Catalogue একসঙ্গে Client-এ পাঠায় না।
 */
async function getBrowsePage(
  page: number,
  limit: number,
  type?: "movie" | "series"
): Promise<CatalogResult> {
  await ensureCatalogCache();

  const database = await getDatabase();

  const cache = database.collection<CatalogCacheDocument>(
    CATALOG_CACHE_COLLECTION
  );

  const filter = type ? { type } : {};

  const total = await cache.countDocuments(filter);

  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;

  const documents = await cache
    .find(filter)
    .sort({ sortOrder: 1 })
    .skip(start)
    .limit(limit)
    .toArray();

  const items = documents.map((document) => document.item);

  let movies = 0;
  let series = 0;

  if (type === "movie") {
    movies = total;
  } else if (type === "series") {
    series = total;
  } else {
    const counts = await Promise.all([
      cache.countDocuments({ type: "movie" }),
      cache.countDocuments({ type: "series" }),
    ]);

    movies = counts[0];
    series = counts[1];
  }

  return {
    items,
    query: "",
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
      movies,
      series,
    },
  };
}

/**
 * Main Catalogue API Function.
 */
export async function getMediaCatalog(
  options: CatalogOptions = {}
): Promise<CatalogResult> {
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

  if (query.length === 1) {
    return createEmptyResult(query, page, limit);
  }

  // Home/Browse: Persistent Cache ব্যবহার করবে।
  if (!query) {
    return getBrowsePage(page, limit, options.type);
  }

  // Search: আগের Search Behaviour বজায় থাকবে।
  const allItems = await buildCatalogItems(query, options.type);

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
      movies: allItems.filter(
        (item) => item.type === "movie"
      ).length,
      series: allItems.filter(
        (item) => item.type === "series"
      ).length,
    },
  };
    }
