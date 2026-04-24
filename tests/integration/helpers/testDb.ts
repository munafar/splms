import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function setupTestDb(): Promise<void> {
    await prisma.$connect();
}

export async function cleanTestDb(): Promise<void> {
    await prisma.pickupCode.deleteMany();
    await prisma.package.deleteMany();
    await prisma.locker.deleteMany();
}

export async function teardownTestDb(): Promise<void> {
    await cleanTestDb();
    await prisma.$disconnect();
}

export { prisma };
