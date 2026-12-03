
import "server-only";

import type { WithId } from "mongodb";

import {
  searchBotFiles,
  type FileSearchResult,
} from "@/lib/telegram/file-search";

import type { BotFileDocument } from "@/lib/telegram/bot-database";

import {
  parseBotFileName,
  type ParsedFileMetadata,
} from "@/lib/telegram/file-parser";

/**
 * ChitroBari Media Index
 *
 * Reads media from the existing Telegram Bot database.
 * This service never modifies the original Bot collection.
 * Internal Telegram file references must remain server-side.
 */

export interface IndexedMedia {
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

  cover: string | null;

  /**
   * Internal Telegram reference.
   * Never expose this field in public API responses.
   */
  fileRef: string;

  extension: string | null;
}

export interface IndexedMediaSearchResult {
  items: IndexedMedia[];

  pagination: FileSearchResult["pagination"];

  query: string;

  summary: {
    total: number;
    movies: number;
    seriesEpisodes: number;
    unknown: number;
  };
}

export interface MediaIndexOptions {
  query?: string;
  page?: number;
  limit?: number;
}

/**
 * Convert a Bot database document into website media metadata.
 */
function mapBotFile(
  document: WithId<BotFileDocument>
): IndexedMedia {
  const parsed: ParsedFileMetadata =
    parseBotFileName(document.file_name || "");

  return {
    id: String(document._id),

    title: parsed.title || document.file_name || "Untitled",

    originalFileName: document.file_name || "",

    type: parsed.type,

    year: parsed.year,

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

    fileType: document.file_type || "unknown",

    mimeType: document.mime_type || null,

    cover: document.cover || null,

    fileRef: document.file_ref || "",

    extension: parsed.extension,
  };
}

/**
 * Create summary for the currently returned items.
 */
function createSummary(items: IndexedMedia[]) {
  return {
    total: items.length,

    movies: items.filter(
      (item) => item.type === "movie"
    ).length,

    seriesEpisodes: items.filter(
      (item) => item.type === "series"
    ).length,

    unknown: items.filter(
      (item) => item.type === "unknown"
    ).length,
  };
}

/**
 * Empty query = browse latest indexed videos.
 * Non-empty query = search indexed videos.
 */
export async function searchIndexedMedia(
  options: MediaIndexOptions = {}
): Promise<IndexedMediaSearchResult> {
  const query = options.query?.trim() || "";

  // One-character searches are not useful.
  // Empty query is allowed for homepage browsing.
  if (query.length === 1) {
    return {
      items: [],
      query,
      pagination: {
        page: Math.max(1, options.page || 1),
        limit: Math.min(50, Math.max(1, options.limit || 30)),
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
      summary: {
        total: 0,
        movies: 0,
        seriesEpisodes: 0,
        unknown: 0,
      },
    };
  }

  const result = await searchBotFiles({
    query,
    page: options.page,
    limit: options.limit,
    fileType: "video",
  });

  const items = result.files.map(mapBotFile);

  return {
    items,
    query: result.query,
    pagination: result.pagination,
    summary: createSummary(items),
  };
}

/**
 * Browse indexed media without entering a search query.
 * Intended for the homepage.
 */
export async function browseIndexedMedia(
  page = 1,
  limit = 30
): Promise<IndexedMediaSearchResult> {
  return searchIndexedMedia({
    query: "",
    page,
    limit,
  });
}

/**
 * Search movie results from the current result page.
 */
export async function searchIndexedMovies(
  options: MediaIndexOptions = {}
): Promise<IndexedMediaSearchResult> {
  const result = await searchIndexedMedia(options);

  const items = result.items.filter(
    (item) => item.type === "movie"
  );

  return {
    ...result,
    items,
    summary: createSummary(items),
  };
}

/**
 * Search series episode results from the current result page.
 */
export async function searchIndexedSeries(
  options: MediaIndexOptions = {}
): Promise<IndexedMediaSearchResult> {
  const result = await searchIndexedMedia(options);

  const items = result.items.filter(
    (item) => item.type === "series"
  );

  return {
    ...result,
    items,
    summary: createSummary(items),
  };
}

/**
 * Get available quality options.
 */
export function getAvailableQualities(
  items: IndexedMedia[]
): string[] {
  return Array.from(
    new Set(
      items
        .map((item) => item.quality)
        .filter(
          (quality): quality is string => Boolean(quality)
        )
    )
  ).sort((a, b) => {
    const first = Number.parseInt(a, 10);
    const second = Number.parseInt(b, 10);

    return second - first;
  });
}

/**
 * Filter media by quality.
 */
export function filterMediaByQuality(
  items: IndexedMedia[],
  quality: string
): IndexedMedia[] {
  if (!quality.trim()) {
    return items;
  }

  return items.filter(
    (item) =>
      item.quality?.toLowerCase() === quality.toLowerCase()
  );
}

/**
 * Format file size.
 */
export function formatMediaFileSize(
  bytes: number
): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "Unknown size";
  }

  const units = ["B", "KB", "MB", "GB", "TB"];

  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  const size = bytes / Math.pow(1024, index);

  return `${size.toFixed(index >= 3 ? 2 : 1)} ${units[index]}`;
}
