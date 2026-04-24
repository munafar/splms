import 'dotenv/config';
import express from 'express';
import { env } from './infrastructure/config/env';
import { createRouter } from './interfaces/http/routes';
import { errorHandler } from './interfaces/http/middleware/errorHandler';
import { requestLogger } from './interfaces/http/middleware/requestLogger';
import { lockerController, packageController, pickupController } from './interfaces/di/container';
import { prisma } from './infrastructure/db/prisma/client';

const app = express();

app.use(express.json());
app.use(requestLogger);

app.use('/api', createRouter(lockerController, packageController, pickupController));

app.use(errorHandler);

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
