
import "server-only";

import type { Filter, WithId } from "mongodb";

import {
  getBotFileCollection,
  type BotFileDocument,
} from "@/lib/telegram/bot-database";

import { parseBotFileName } from "@/lib/telegram/file-parser";

const VIDEO_EXTENSIONS =
  "mkv|mp4|avi|mov|m4v|webm|ts|mpeg|mpg|wmv|flv";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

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
}

interface CatalogGroup {
  item: CatalogMedia;
  qualities: Set<string>;
  fileCount: number;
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

function createVideoFilter(
  query: string
): Filter<BotFileDocument> {
  const videoConditions: Filter<BotFileDocument>[] = [
    {
      file_type: {
        $regex: /^video$/i,
      },
    },
    {
      mime_type: {
        $regex: /^video\//i,
      },
    },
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

  const collection = await getBotFileCollection();

  const filter = createVideoFilter(query);

  const cursor = collection
    .find(filter)
    .sort({ _id: -1 });

  const groups = new Map<string, CatalogGroup>();

  for await (const document of cursor) {
    const parsed = parseBotFileName(
      document.file_name || ""
    );

    if (
      parsed.type !== "movie" &&
      parsed.type !== "series"
    ) {
      continue;
    }

    if (
      options.type &&
      parsed.type !== options.type
    ) {
      continue;
    }

    const title = (parsed.title || "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/@\w+/g, "")
      .replace(/[._]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const normalized = normalizeTitle(title);

    if (!title || !normalized) {
      continue;
    }

    const year = parsed.year || null;

    const key =
      `${parsed.type}:${normalized}:${year || "unknown"}`;

    const existing = groups.get(key);

    if (existing) {
      existing.fileCount += 1;

      if (parsed.quality) {
        existing.qualities.add(parsed.quality);
      }

      if (!existing.item.year && year) {
        existing.item.year = year;
      }

      if (!existing.item.language && parsed.language) {
        existing.item.language = parsed.language;
      }

      continue;
    }

    const item: CatalogMedia = {
      id: String(document._id),
      title,
      originalFileName: document.file_name || "",
      type: parsed.type,
      year,
      season: parsed.season,
      episode: parsed.episode,
      episodeTitle: parsed.episodeTitle,
      quality: parsed.quality,
      resolution: parsed.resolution,
      source: parsed.source,
      codec: parsed.codec,
      audio: parsed.audio,
      language: parsed.language,
      fileSize: Number(document.file_size) || 0,
      hasCover: Boolean(document.cover),
    };

    groups.set(key, {
      item,
      qualities: new Set(
        parsed.quality ? [parsed.quality] : []
      ),
      fileCount: 1,
    });
  }

  const allItems = Array.from(groups.values())
    .map((group) => ({
      ...group.item,
      quality:
        Array.from(group.qualities)
          .sort((a, b) => {
            const first = Number.parseInt(a, 10) || 0;
            const second = Number.parseInt(b, 10) || 0;
            return second - first;
          })
          .join(" / ") || null,
    }));

  const total = allItems.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;

  const items = allItems.slice(start, start + limit);

  return {
    items,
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
