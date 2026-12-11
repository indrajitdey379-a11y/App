
import { MongoClient, Db } from "mongodb";

const uri =
  process.env.MONGODB_URI_2 || process.env.MONGODB_URI;

const dbName =
  process.env.MONGODB_DB_NAME || "ChitroBariDB";

if (!uri) {
  throw new Error(
    "MONGODB_URI_2 or MONGODB_URI is missing."
  );
}

const options = {
  maxPoolSize: 5,
  minPoolSize: 0,
  maxIdleTimeMS: 60000,
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
};

type MongoGlobal = typeof globalThis & {
  _chitroBariMongoClient?: MongoClient;
  _chitroBariMongoClientPromise?: Promise<MongoClient>;
};

const globalForMongo = globalThis as MongoGlobal;

export const mongoClient =
  globalForMongo._chitroBariMongoClient ??
  (globalForMongo._chitroBariMongoClient =
    new MongoClient(uri, options));

const clientPromise =
  globalForMongo._chitroBariMongoClientPromise ??
  (globalForMongo._chitroBariMongoClientPromise =
    mongoClient.connect());

export async function getMongoClient(): Promise<MongoClient> {
  await clientPromise;
  return mongoClient;
}

export async function getDatabase(): Promise<Db> {
  await clientPromise;
  return mongoClient.db(dbName);
}

export async function checkMongoConnection(): Promise<boolean> {
  try {
    const db = await getDatabase();
    await db.command({ ping: 1 });
    return true;
  } catch (error) {
    console.error("MongoDB connection check failed:", error);
    return false;
  }
}
