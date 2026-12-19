import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const host = process.env['SQL_HOST'];
    const isSocket = Boolean(host && host.startsWith('/'));
    const rawPort = process.env['SQL_PORT'];
    const parsedPort = rawPort ? Number(rawPort) : 5432;
    const useSsl = (process.env['SQL_SSL'] || '').toLowerCase() === 'true';

    global._postgresPool = new Pool({
      host,
      ...(isSocket ? {} : { port: Number.isFinite(parsedPort) ? parsedPort : 5432 }),
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
      max: 10,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
