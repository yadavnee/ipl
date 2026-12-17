import { MongoClient } from 'mongodb';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

// Windows Node.js c-ares can default to 127.0.0.1, causing querySrv ECONNREFUSED for mongodb+srv://
if (dns.getServers().every((s) => s === '127.0.0.1' || s === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

export async function connectDatabase(
  uri = process.env.MONGODB_URI,
  dbName = process.env.MONGODB_DB || 'pavilion_ipl_auction'
) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is required in .env');
  }
  // Pre-warmed pool for low-latency real-time bidding & Socket.IO room broadcasts
  const client = new MongoClient(uri, {
    maxPoolSize: 20,
    minPoolSize: 4,
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 30000,
    connectTimeoutMS: 10000,
    maxIdleTimeMS: 300000,
  });
  await client.connect();
  const db = client.db(dbName);
  return { client, db };
}
