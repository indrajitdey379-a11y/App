
import type { Filter, WithId } from "mongodb";

import {
  getBotFileCollection,
  type BotFileDocument,
} from "@/lib/telegram/bot-database";

/**
 * ============================================================
 * CHITROBARI — TELEGRAM MEDIA SEARCH ENGINE
 * ============================================================
 *
 * Database : Cluster0
 * Collection: IND_BOTZ
 *
 * Features:
 * - Search by movie or series filename
 * - Browse latest indexed video files without searching
 * - Pagination
 * - Movie/series compatible results
 * - Safe regex search
 * - File type filtering
 * - MIME type fallback
 * - Video extension fallback
 * - Read-only MongoDB access
 *
 * IMPORTANT:
 * This module NEVER inserts, updates or deletes Bot records.
 * ============================================================
 */

export interface FileSearchOptions {
  query?: string;
  fileType?: string;
  page?: number;
  limit?: number;
}

export interface FileSearchPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface FileSearchResult {
  files: WithId<BotFileDocument>[];
  pagination: FileSearchPagination;
  query: string;
}

const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 50;
const MAX_QUERY_LENGTH = 150;
const MAX_FILE_REF_LENGTH = 500;

/**
 * Supported video extensions.
 */
const VIDEO_EXTENSIONS = [
  "mkv",
  "mp4",
  "avi",
  "mov",
  "m4v",
  "webm",
  "ts",
  "mpeg",
  "mpg",
  "wmv",
  "flv",
];

/**
 * Build a regular expression safely.
 */
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normalize search query.
 */
function normalizeQuery(value?: string): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_QUERY_LENGTH);
}

/**
 * Normalize pagination page.
 */
function normalizePage(value?: number): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return 1;
  }

  return Math.max(1, Math.floor(value));
}

/**
 * Normalize pagination limit.
 */
function normalizeLimit(value?: number): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return DEFAULT_LIMIT;
  }

  return Math.min(
    MAX_LIMIT,
    Math.max(1, Math.floor(value))
  );
}

/**
 * Create a video filter.
 *
 * Some old Bot records may not have a proper MIME type.
 * Therefore filename extensions are also checked.
 */
function createVideoFilter(): Filter<BotFileDocument> {
  const extensionPattern =
    `\\.(${VIDEO_EXTENSIONS.join("|")})$`;

  return {
    $or: [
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
          $regex: extensionPattern,
          $options: "i",
        },
      },
    ],
  };
}

/**
 * Create the MongoDB filter.
 *
 * Empty query:
 * Returns indexed video files for browsing.
 *
 * Search query:
 * Finds matching filenames.
 */
function buildSearchFilter(
  query: string,
  fileType?: string
): Filter<BotFileDocument> {
  const conditions: Filter<BotFileDocument>[] = [];

  if (query.length >= 2) {
    conditions.push({
      file_name: {
        $regex: escapeRegex(query),
        $options: "i",
      },
    });
  } else if (!query) {
    conditions.push(createVideoFilter());
  }

  const normalizedType = fileType
    ?.trim()
    .toLowerCase();

  if (normalizedType === "video") {
    conditions.push(createVideoFilter());
  } else if (normalizedType) {
    conditions.push({
      file_type: {
        $regex: `^${escapeRegex(normalizedType)}$`,
        $options: "i",
      },
    });
  }

  if (conditions.length === 0) {
    return {};
  }

  if (conditions.length === 1) {
    return conditions[0];
  }

  return {
    $and: conditions,
  };
}

/**
 * Create an empty result.
 */
function createEmptyResult(
  query: string,
  page: number,
  limit: number
): FileSearchResult {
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

/**
 * Search or browse files from MongoDB.
 *
 * query = "":
 * Browse latest indexed videos.
 *
 * query = "love":
 * Search files containing love.
 *
 * READ ONLY.
 */
export async function searchBotFiles(
  options: FileSearchOptions
): Promise<FileSearchResult> {
  const query = normalizeQuery(options.query);

  const page = normalizePage(options.page);

  const limit = normalizeLimit(options.limit);

  /**
   * A single character search is not useful.
   * Empty query is allowed for homepage browsing.
   */
  if (query.length === 1) {
    return createEmptyResult(query, page, limit);
  }

  const collection = await getBotFileCollection();

  const filter = buildSearchFilter(
    query,
    options.fileType
  );

  const skip = (page - 1) * limit;

  /**
   * Fetch files and total count together.
   */
  const [files, total] = await Promise.all([
    collection
      .find(filter)
      .sort({ _id: -1 })
      .skip(skip)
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
 * Browse latest indexed video files.
 *
 * This function is intended for:
 * - Homepage latest movies
 * - Homepage latest series
 * - Browse page
 * - Pagination
 */
export async function browseBotVideos(
  page = 1,
  limit = DEFAULT_LIMIT
): Promise<FileSearchResult> {
  return searchBotFiles({
    query: "",
    fileType: "video",
    page,
    limit,
  });
}

/**
 * Search video files.
 *
 * Empty query is allowed:
 * It will browse the latest video files.
 */
export async function searchBotVideos(
  query = "",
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
 * Search movie or series by filename.
 */
export async function searchBotMedia(
  query: string,
  page = 1,
  limit = DEFAULT_LIMIT
): Promise<FileSearchResult> {
  return searchBotFiles({
    query,
    page,
    limit,
  });
}

/**
 * Find a file using its exact Telegram file reference.
 *
 * Internal server-side use only.
 */
export async function findBotFileByReference(
  fileRef: string
): Promise<WithId<BotFileDocument> | null> {
  const normalizedRef = fileRef.trim();

  if (
    !normalizedRef ||
    normalizedRef.length > MAX_FILE_REF_LENGTH
  ) {
    return null;
  }

  const collection = await getBotFileCollection();

  return collection.findOne({
    file_ref: normalizedRef,
  });
}

/**
 * Find a file by its MongoDB document ID.
 */
export async function findBotFileById(
  id: string
): Promise<WithId<BotFileDocument> | null> {
  const normalizedId = id.trim();

  if (!normalizedId || normalizedId.length > 200) {
    return null;
  }

  const collection = await getBotFileCollection();

  return collection.findOne({
    _id: normalizedId,
  });
}

/**
 * Get total indexed files.
 */
export async function getIndexedFileCount(): Promise<number> {
  const collection = await getBotFileCollection();

  return collection.countDocuments({});
}

/**
 * Get total indexed video files.
 */
export async function getIndexedVideoCount(): Promise<number> {
  const collection = await getBotFileCollection();

  return collection.countDocuments(
    createVideoFilter()
  );
}

/**
 * Check whether the Bot index contains any files.
 */
export async function hasIndexedFiles(): Promise<boolean> {
  const collection = await getBotFileCollection();

  const count = await collection.countDocuments(
    {},
    { limit: 1 }
  );

  return count > 0;
}

/**
 * Check whether the Bot index contains video files.
 */
export async function hasIndexedVideos(): Promise<boolean> {
  const collection = await getBotFileCollection();

  const count = await collection.countDocuments(
    createVideoFilter(),
    { limit: 1 }
  );

  return count > 0;
}

/**
 * Return a simple search-engine status.
 */
export async function getFileSearchStatus() {
  const collection = await getBotFileCollection();

  const [totalFiles, totalVideos] = await Promise.all([
    collection.countDocuments({}),
    collection.countDocuments(createVideoFilter()),
  ]);

  return {
    connected: true,
    database: "Cluster0",
    collection: "IND_BOTZ",
    access: "read-only" as const,
    totalFiles,
    totalVideos,
    browsingEnabled: totalVideos > 0,
    searchEnabled: true,
  };
}
