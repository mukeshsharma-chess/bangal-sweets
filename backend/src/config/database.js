
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { MongoClient } from "mongodb";

// This module is evaluated before server.js's body, so load the root env here
// before reading MONGODB_URI. Existing process environment values take priority.
dotenv.config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) });

const options = {
  maxPoolSize: Number(
    process.env.MONGODB_MAX_POOL_SIZE || 10
  ),
  minPoolSize: 0,
  maxIdleTimeMS: 60000,
  connectTimeoutMS: 10000,
  serverSelectionTimeoutMS: 10000,
  waitQueueTimeoutMS: 10000,
  retryReads: true,
  retryWrites: true,
};

// Reuse MongoDB connection within the same Node.js instance
const globalForMongo = globalThis;

export function getMongoClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required.");
  }

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri, options);

    globalForMongo._mongoClientPromise = client
      .connect()
      .then((connectedClient) => {
        console.log("MongoDB connected successfully.");
        return connectedClient;
      })
      .catch(async (error) => {
        console.error("MongoDB connection failed:", error);

        // Reset failed connection so the next request can retry
        globalForMongo._mongoClientPromise = undefined;

        try {
          await client.close();
        } catch (closeError) {
          console.error("MongoDB close error:", closeError);
        }

        throw error;
      });
  }

  return globalForMongo._mongoClientPromise;
}

// Get database
export async function getMongoDb() {
  const client = await getMongoClient();

  return client.db(
    process.env.MONGODB_DB || undefined
  );
}

// Get collection
export async function getMongoCollection(name) {
  const db = await getMongoDb();

  return db.collection(name);
}

// Database authentication and health check
const database = {
  async authenticate() {
    const db = await getMongoDb();

    await db.command({ ping: 1 });
  },
};

export default database;
