const { drizzle } = require('drizzle-orm/node-postgres');
const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');
neonConfig.webSocketConstructor = ws;
const schema = require('./schema');

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/brinexa_db';

let pool;
let db;
let isConnected = false;

try {
  pool = new Pool({
    connectionString,
    ssl: connectionString.includes('neon.tech') || connectionString.includes('sslmode=require') 
      ? { rejectUnauthorized: false } 
      : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 30000,
  });

  pool.on('error', (err) => {
    console.warn('Unexpected error on idle PostgreSQL pool client:', err.message);
  });

  db = drizzle(pool, { schema });
} catch (err) {
  console.warn('Failed to initialize PostgreSQL pool:', err.message);
}

const connectDb = async () => {
  if (!pool) return false;
  try {
    const client = await pool.connect();
    client.release();
    isConnected = true;
    console.log('Successfully connected to Neon PostgreSQL Database');
    return true;
  } catch (error) {
    console.warn('Neon DB connection failed:');
    console.error(error);
    console.warn('Neon DB connection status: Running with live in-memory storage fallback.');
    isConnected = false;
    return false;
  }
};

connectDb();

module.exports = {
  db,
  pool,
  schema,
  isConnected: () => isConnected,
  connectDb,
};
