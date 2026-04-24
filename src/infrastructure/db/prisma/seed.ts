import 'dotenv/config';
import { PrismaClient, LockerSize, LockerStatus } from '../../../generated/prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, DATABASE_HOST, DATABASE_PORT } = process.env;

const databaseUrl = `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT ?? '5432'}/${POSTGRES_DB}?schema=public`;

const pool = new Pool({ connectionString: databaseUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main(): Promise<void> {
    console.warn('Seeding database...');

    await prisma.pickupCode.deleteMany();
    await prisma.package.deleteMany();
    await prisma.locker.deleteMany();

    const lockers = [
        { Name: 'S-01', Size: LockerSize.SMALL, Status: LockerStatus.AVAILABLE },
        { Name: 'S-02', Size: LockerSize.SMALL, Status: LockerStatus.AVAILABLE },
        { Name: 'S-03', Size: LockerSize.SMALL, Status: LockerStatus.AVAILABLE },
        { Name: 'M-01', Size: LockerSize.MEDIUM, Status: LockerStatus.AVAILABLE },
        { Name: 'M-02', Size: LockerSize.MEDIUM, Status: LockerStatus.AVAILABLE },
        { Name: 'M-03', Size: LockerSize.MEDIUM, Status: LockerStatus.AVAILABLE },
        { Name: 'L-01', Size: LockerSize.LARGE, Status: LockerStatus.AVAILABLE },
        { Name: 'L-02', Size: LockerSize.LARGE, Status: LockerStatus.AVAILABLE },
    ];

    await prisma.locker.createMany({ data: lockers });

    console.warn(`Seeded ${lockers.length} lockers.`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
