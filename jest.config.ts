import type { Config } from 'jest';

const config: Config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    rootDir: '.',
    testMatch: ['<rootDir>/tests/**/*.test.ts'],
    moduleNameMapper: {
        '^@domain/(.*)$': '<rootDir>/src/domain/$1',
        '^@application/(.*)$': '<rootDir>/src/application/$1',
        '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
        '^@interfaces/(.*)$': '<rootDir>/src/interfaces/$1',
    },
    collectCoverageFrom: [
        'src/**/*.ts',
        '!src/server.ts',
        '!src/infrastructure/db/prisma/seed.ts',
        '!src/**/*.d.ts',
    ],
    coverageReporters: ['text', 'lcov', 'html'],
    coverageThreshold: {
        global: { branches: 70, functions: 80, lines: 80, statements: 80 },
    },
    clearMocks: true,
    resetMocks: true,
    restoreMocks: true,
};

export default config;
