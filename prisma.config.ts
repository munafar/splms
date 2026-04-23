import 'dotenv/config';
import path from 'path';
import { defineConfig } from 'prisma/config';

export default defineConfig({
    schema: path.join('src', 'infrastructure', 'db', 'prisma', 'schema.prisma'),
    datasource: {
        url: process.env.DATABASE_URL as string,
    },
});
