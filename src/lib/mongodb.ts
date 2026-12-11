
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

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise:
    Promise<MongoClient> | undefined;
}

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

const clientPromise =
  globalForMongo._mongoClientPromise ??
  (globalForMongo._mongoClientPromise =
    new MongoClient(uri, options).connect());

export async function getMongoClient(): Promise<MongoClient> {
  return clientPromise;
}

export async function getDatabase(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(dbName);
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
