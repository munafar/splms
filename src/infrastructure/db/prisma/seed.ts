import { PrismaClient, LockerSize, LockerStatus } from '../../../generated/prisma';

const prisma = new PrismaClient();

async function main(): Promise<void> {
    console.warn('Seeding database...');

    // Clear existing data
    await prisma.pickupCode.deleteMany();
    await prisma.package.deleteMany();
    await prisma.locker.deleteMany();

    const lockers = [
        { name: 'S-01', size: LockerSize.SMALL, status: LockerStatus.AVAILABLE },
        { name: 'S-02', size: LockerSize.SMALL, status: LockerStatus.AVAILABLE },
        { name: 'S-03', size: LockerSize.SMALL, status: LockerStatus.AVAILABLE },
        { name: 'M-01', size: LockerSize.MEDIUM, status: LockerStatus.AVAILABLE },
        { name: 'M-02', size: LockerSize.MEDIUM, status: LockerStatus.AVAILABLE },
        { name: 'M-03', size: LockerSize.MEDIUM, status: LockerStatus.AVAILABLE },
        { name: 'L-01', size: LockerSize.LARGE, status: LockerStatus.AVAILABLE },
        { name: 'L-02', size: LockerSize.LARGE, status: LockerStatus.AVAILABLE },
    ];

    for (const locker of lockers) {
        await prisma.locker.create({ data: locker });
    }

    console.warn(`Seeded ${lockers.length} lockers.`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
