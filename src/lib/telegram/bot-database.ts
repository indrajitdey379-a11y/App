
import type {
  Collection,
  Document,
  FindCursor,
  Filter,
  WithId,
} from "mongodb";

import { getDatabase } from "@/lib/mongodb";

/**
 * ChitroBari Telegram Database Connector
 *
 * Existing Bot Database:
 * Database   : Cluster0
 * Collection : IND_BOTZ
 *
 * IMPORTANT:
 * This module only reads the existing bot file index.
 * It does not insert, update, or delete bot records.
 */

export interface BotFileDocument extends Document {
  _id: string;
  file_ref: string;
  file_name: string;
  file_size: number;
  file_type: string;
  mime_type?: string;
  caption?: string | null;
  cover?: string | null;
}

/**
 * Existing Auto Filter Bot collection.
 * Can be overridden through Vercel environment variables.
 */
export const BOT_DATABASE_NAME =
  process.env.MONGODB_DB_NAME || "Cluster0";

export const BOT_FILE_COLLECTION_NAME =
  process.env.BOT_FILE_COLLECTION || "IND_BOTZ";

/**
 * Only expose the read operations required by the website.
 */
export interface BotFileReader {
  find(
    filter?: Filter<BotFileDocument>
  ): FindCursor<WithId<BotFileDocument>>;

  findOne(
    filter: Filter<BotFileDocument>
  ): Promise<WithId<BotFileDocument> | null>;

  countDocuments(
    filter?: Filter<BotFileDocument>,
    options?: { limit?: number }
  ): Promise<number>;
}

/**
 * Get the existing Telegram Bot file collection.
 */
export async function getBotFileCollection(): Promise<BotFileReader> {
  const database = await getDatabase();

  const collection: Collection<BotFileDocument> =
    database.collection<BotFileDocument>(
      BOT_FILE_COLLECTION_NAME
    );

  return collection;
}

/**
 * Find one file using its MongoDB document ID.
 */
export async function getBotFileById(
  id: string
): Promise<WithId<BotFileDocument> | null> {
  if (!id || !id.trim()) {
    return null;
  }

  const collection = await getBotFileCollection();

  return collection.findOne({
    _id: id.trim(),
  });
}

/**
 * Check whether the bot file index is accessible.
 */
export async function checkBotDatabase(): Promise<boolean> {
  try {
    const collection = await getBotFileCollection();

    await collection.countDocuments({}, { limit: 1 });

    return true;
  } catch (error) {
    console.error(
      "[ChitroBari] Bot database connection failed:",
      error
    );

    return false;
  }
}

/**
 * Get the number of indexed files.
 */
export async function getBotFileCount(): Promise<number> {
  const collection = await getBotFileCollection();

  return collection.countDocuments({});
}

/**
 * Return the configured collection name.
 */
export function getBotCollectionInfo() {
  return {
    database: BOT_DATABASE_NAME,
    collection: BOT_FILE_COLLECTION_NAME,
    access: "read-only" as const,
  };
}
