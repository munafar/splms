import { env } from './infrastructure/config/env';
import { prisma } from './infrastructure/db/prisma/client';
import app from './app';

const server = app.listen(env.port, () => {
    console.warn(`SPLMS running on port ${env.port} [${env.nodeEnv}]`);
});

async function shutdown(signal: string): Promise<void> {
    console.warn(`${signal} received — shutting down`);
    server.close(async () => {
        await prisma.$disconnect();
        console.warn('Server closed');
        process.exit(0);
    });
}

process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
});
process.on('SIGINT', () => {
    void shutdown('SIGINT');
});
