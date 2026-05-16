import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';

const connectionString = process.env.DATABASE_URL || 'postgres://user:password@localhost:5432/accountability';

const client = postgres(connectionString);
export const db = drizzle(client);

export default db;