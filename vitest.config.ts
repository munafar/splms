import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
    test: {
        environment: 'node',
        globals: true,
        include: ['**/tests/**/*.test.ts', '**/tests/**/*.spec.ts'],

        // Vitest 4.x — replaces poolOptions.forks.singleFork
        pool: 'forks',
        maxWorkers: 10,
        isolate: false,

        coverage: {
            provider: 'v8',
            include: ['src/**/*.ts'],
            exclude: ['src/generated/**'],
        },
    },
    resolve: {
        alias: {
            '@domain': path.resolve(__dirname, './src/domain'),
            '@application': path.resolve(__dirname, './src/application'),
            '@infrastructure': path.resolve(__dirname, './src/infrastructure'),
            '@interfaces': path.resolve(__dirname, './src/interfaces'),
        },
    },
});
