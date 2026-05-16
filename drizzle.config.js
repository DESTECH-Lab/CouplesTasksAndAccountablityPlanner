import { defineConfig } from 'drizzle-kit';

export default defineConfig({
    schema: './server/db/schema.js',
    out: './server/db/migrations',
    dialect: 'postgresql',
    dbCredentials: {
        host: 'localhost',
        port: 5432,
        user: 'user',
        password: 'password',
        database: 'accountability',
    },
    verbose: true,
    strict: true,
});