import "dotenv/config";
import { MongoClient } from "mongodb";
import fs from "node:fs";
import path from "node:path";

const globalMongo = globalThis;
const clientKey = "__bhavanaMongoClientPromise";

function getMongoConfig() {
  const configPath = path.resolve(process.cwd(), "config/config.json");
  try {
    return JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

export function getMongoClient() {
  const environment = process.env.NODE_ENV || "development";
  const mongoConfig = getMongoConfig();
  const uri = process.env[mongoConfig[environment]?.uriEnv || "MONGODB_URI"];
  if (!uri) {
    throw new Error("MONGODB_URI must be configured before using the database.");
  }

  if (!globalMongo[clientKey]) {
    const client = new MongoClient(uri, {
      maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE || 10),
    });
    globalMongo[clientKey] = client.connect();
  }

  return globalMongo[clientKey];
}

export async function getMongoDatabase() {
  const client = await getMongoClient();
  const environment = process.env.NODE_ENV || "development";
  const mongoConfig = getMongoConfig();
  const databaseName = process.env.MONGODB_DB || mongoConfig[environment]?.database;
  return client.db(databaseName || undefined);
}

export async function getMongoCollection(name) {
  const database = await getMongoDatabase();
  return database.collection(name);
}

export async function pingMongoDatabase() {
  const database = await getMongoDatabase();
  await database.command({ ping: 1 });
  return database;
}

