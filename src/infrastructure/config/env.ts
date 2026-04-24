import * as dotenv from 'dotenv';
dotenv.config();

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
    databaseUrl: `postgresql://${requireEnv('POSTGRES_USER')}:${requireEnv('POSTGRES_PASSWORD')}@${requireEnv('POSTGRES_HOST')}:${optionalEnv('POSTGRES_PORT', '5432')}/${requireEnv('POSTGRES_DB')}?schema=public`,
    storage: {
        baseRatePerDay: parseFloat(optionalEnv('STORAGE_BASE_RATE_PER_DAY', '1')),
        tier1Days: parseInt(optionalEnv('STORAGE_TIER1_DAYS', '5'), 10),
        tier2Days: parseInt(optionalEnv('STORAGE_TIER2_DAYS', '10'), 10)
    }
} as const;
