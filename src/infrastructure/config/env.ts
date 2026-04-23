import * as dotenv from 'dotenv';
dotenv.config();

// Fail fast — crash on startup if required env vars are missing
function requireEnv(key: string): string {
    const value = process.env[key];
    if (!value) throw new Error(`Missing required environment variable: ${key}`);
    return value;
}

function optionalEnv(key: string, fallback: string): string {
    return process.env[key] ?? fallback;
}

export const env = {
    nodeEnv: optionalEnv('NODE_ENV', 'development'),
    port: parseInt(optionalEnv('PORT', '3000'), 10),
    databaseUrl: `postgresql://${requireEnv('DATABASE_USER')}:${requireEnv('DATABASE_PASSWORD')}@${requireEnv('DATABASE_HOST')}:${optionalEnv('DATABASE_PORT', '5432')}/${requireEnv('DATABASE_NAME')}?schema=public`,
    storage: {
        baseRatePerDay: parseFloat(optionalEnv('STORAGE_BASE_RATE_PER_DAY', '1')),
        tier1Days: parseInt(optionalEnv('STORAGE_TIER1_DAYS', '5'), 10),
        tier2Days: parseInt(optionalEnv('STORAGE_TIER2_DAYS', '10'), 10),
    },
} as const;
