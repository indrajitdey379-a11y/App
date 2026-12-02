
import "server-only";

import { createHash } from "crypto";
import { getDatabase } from "@/lib/mongodb";

interface RateLimitDocument {
  _id: string;
  count: number;
  expiresAt: Date;
}

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

const DEFAULT_LIMIT = 30;
const DEFAULT_WINDOW_MS = 60_000;
const COLLECTION_NAME = "website_rate_limits";

let indexPromise: Promise<string> | null = null;

function hashKey(value: string): string {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 100);
  }

  return (
    headers.get("x-real-ip") ||
    "unknown"
  ).slice(0, 100);
}

async function getRateLimitCollection() {
  const database = await getDatabase();

  const collection =
    database.collection<RateLimitDocument>(
      COLLECTION_NAME
    );

  if (!indexPromise) {
    indexPromise = collection.createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 }
    );
  }

  try {
    await indexPromise;
  } catch (error) {
    indexPromise = null;
    throw error;
  }

  return collection;
}

export async function checkRateLimit(
  headers: Headers,
  routeKey: string,
  options: RateLimitOptions = {}
): Promise<RateLimitResult> {
  const limit = Math.max(
    1,
    Math.floor(options.limit ?? DEFAULT_LIMIT)
  );

  const windowMs = Math.max(
    1000,
    Math.floor(options.windowMs ?? DEFAULT_WINDOW_MS)
  );

  const now = Date.now();

  const windowNumber = Math.floor(now / windowMs);
  const resetAt = (windowNumber + 1) * windowMs;

  const ip = getClientIp(headers);

  const key = hashKey(
    `${routeKey}:${ip}:${windowNumber}`
  );

  const collection = await getRateLimitCollection();

  await collection.updateOne(
    { _id: key },
    {
      $inc: { count: 1 },
      $set: {
        expiresAt: new Date(resetAt + windowMs),
      },
    },
    { upsert: true }
  );

  const document = await collection.findOne(
    { _id: key }
  );

  const count = document?.count ?? limit + 1;

  return {
    allowed: count <= limit,
    limit,
    remaining: Math.max(0, limit - count),
    resetAt,
  };
}
