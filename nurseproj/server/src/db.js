import './env.js';
import pg from 'pg';
import { databaseConfig } from './db-config.js';
const { Pool, types } = pg;
// Keep DATE columns as plain YYYY-MM-DD text so birthdays and shift dates never move by a day across time zones.
types.setTypeParser(1082, value => value);
let config = null;
export let configError = null;
try { config = databaseConfig(); } catch (e) { configError = e.message; }
export const pool = new Pool({
  ...(config || {}),
  max: process.env.VERCEL ? 5 : 10,
  connectionTimeoutMillis: 15000,
  idleTimeoutMillis: process.env.VERCEL ? 5000 : 30000
});
pool.on('error', err => console.error('Idle database connection error:', err.code || err.message));
