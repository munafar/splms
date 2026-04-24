import 'dotenv/config';
import path from 'path';
import { defineConfig, env } from 'prisma/config';

const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, POSTGRES_HOST, POSTGRES_PORT } = process.env;

const databaseUrl = `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT ?? '5432'}/${POSTGRES_DB}?schema=public`;

export default defineConfig({
    schema: path.join('src', 'infrastructure', 'db', 'prisma', 'schema.prisma'),
    migrations: {
        path: path.join('src', 'infrastructure', 'db', 'prisma', 'migrations')
    },
    datasource: {
        url: databaseUrl
    }
});
