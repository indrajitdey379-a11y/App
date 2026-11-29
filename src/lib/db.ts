
import { getDatabase } from "@/lib/mongodb";
import type { Db, Collection } from "mongodb";

export async function getDb(): Promise<Db> {
  return getDatabase();
}

export async function getCollection<T extends object = Record<string, unknown>>(
  collectionName: string
): Promise<Collection<T>> {
  if (!collectionName.trim()) {
    throw new Error("Collection name is required");
  }

  const db = await getDb();

  return db.collection<T>(collectionName);
}
