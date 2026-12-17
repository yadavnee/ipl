import { MongoClient } from 'mongodb';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

const envPaths = [
  path.resolve(process.cwd(), '.env'),
  '/etc/secrets/.env',
];
for (const envPath of envPaths) {
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile(envPath);
    } catch (err) {
      console.warn(`Skipped ${envPath}: ${err.message}`);
    }
  }
}

// Windows Node.js c-ares can default to 127.0.0.1, causing querySrv ECONNREFUSED for mongodb+srv://
if (dns.getServers().every((s) => s === '127.0.0.1' || s === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

export async function connectDatabase(
  uri = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL,
  dbName = process.env.MONGODB_DB || 'pavilion_ipl_auction'
) {
  const cleanUri = typeof uri === 'string' ? uri.trim().replace(/^["']|["']$/g, '') : '';
  if (!cleanUri) {
    const detectedKeys = Object.keys(process.env).filter((k) => /mongo|db/i.test(k));
    console.error('MongoDB startup check — matching env keys found:', detectedKeys);
    throw new Error(
      'MONGODB_URI is missing. In Render Dashboard -> Environment -> Environment Variables, set Key="MONGODB_URI" and Value="mongodb+srv://..." (or add MONGODB_URI=... in .env), then click Save, rebuild, and deploy.'
    );
  }
  // Pre-warmed pool for low-latency real-time bidding & Socket.IO room broadcasts
  const client = new MongoClient(cleanUri, {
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
