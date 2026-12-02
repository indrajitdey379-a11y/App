
import type { Filter, WithId } from "mongodb";

import {
  getBotFileCollection,
  type BotFileDocument,
} from "@/lib/telegram/bot-database";

/**
 * ChitroBari Telegram File Search Engine
 *
 * Searches the existing Auto Filter Bot index.
 * Database: Cluster0
 * Collection: IND_BOTZ
 *
 * READ ONLY:
 * No bot database records are modified.
 */

export interface FileSearchOptions {
  query: string;
  fileType?: string;
  page?: number;
  limit?: number;
}

export interface FileSearchResult {
  files: WithId<BotFileDocument>[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  query: string;
}

/**
 * Maximum number of results returned per request.
 */
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

/**
 * Escape special regular-expression characters.
 * This prevents user input from being interpreted as regex code.
 */
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normalize and validate the search query.
 */
function normalizeQuery(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 150);
}

/**
 * Normalize pagination values.
 */
function normalizePage(value?: number): number {
  if (!Number.isFinite(value)) return 1;

  return Math.max(1, Math.floor(value || 1));
}

function normalizeLimit(value?: number): number {
  if (!Number.isFinite(value)) return DEFAULT_LIMIT;

  return Math.min(
    MAX_LIMIT,
    Math.max(1, Math.floor(value || DEFAULT_LIMIT))
  );
}

/**
 * Build a safe MongoDB search filter.
 */
function buildSearchFilter(
  query: string,
  fileType?: string
): Filter<BotFileDocument> {
  const filter: Filter<BotFileDocument> = {};

  if (query) {
    filter.file_name = {
      $regex: escapeRegex(query),
      $options: "i",
    };
  }

  if (fileType?.trim()) {
    filter.file_type = fileType.trim().toLowerCase();
  }

  return filter;
}

/**
 * Search files in the existing Telegram Bot index.
 */
export async function searchBotFiles(
  options: FileSearchOptions
): Promise<FileSearchResult> {
  const query = normalizeQuery(options.query);

  const page = normalizePage(options.page);
  const limit = normalizeLimit(options.limit);

  if (query.length < 2) {
    return {
      files: [],
      query,
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  }

  const collection = await getBotFileCollection();

  const filter = buildSearchFilter(
    query,
    options.fileType
  );

  const [files, total] = await Promise.all([
    collection
      .find(filter)
      .sort({ file_name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    files,
    query,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && total > 0,
    },
  };
}

/**
 * Search only video files.
 */
export async function searchBotVideos(
  query: string,
  page = 1,
  limit = DEFAULT_LIMIT
): Promise<FileSearchResult> {
  return searchBotFiles({
    query,
    fileType: "video",
    page,
    limit,
  });
}

/**
 * Search files by exact Telegram file reference.
 */
export async function findBotFileByReference(
  fileRef: string
): Promise<WithId<BotFileDocument> | null> {
  const normalizedRef = fileRef.trim();

  if (!normalizedRef || normalizedRef.length > 500) {
    return null;
  }

  const collection = await getBotFileCollection();

  return collection.findOne({
    file_ref: normalizedRef,
  });
}

/**
 * Get the total number of indexed files.
 */
export async function getIndexedFileCount(): Promise<number> {
  const collection = await getBotFileCollection();

  return collection.countDocuments({});
}
