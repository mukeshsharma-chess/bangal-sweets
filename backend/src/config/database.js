import dotenv from 'dotenv';
dotenv.config({ path: new URL('../../../.env', import.meta.url) });
import { MongoClient } from 'mongodb';

let clientPromise;

export function getMongoClient() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
  if (!clientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE || 10),
    });
    clientPromise = client.connect();
  }
  return clientPromise;
}

export async function getMongoDb() {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB || undefined);
}

export async function getMongoCollection(name) {
  return (await getMongoDb()).collection(name);
}

const database = {
  async authenticate() {
    const db = await getMongoDb();
    await db.command({ ping: 1 });
  },
};

export default database;
