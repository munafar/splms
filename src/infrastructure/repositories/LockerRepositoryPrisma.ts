import { PrismaClient } from '../../generated/prisma';
import { Locker } from '../../domain/lockers/Locker';
import type { LockerRepository } from '../../domain/lockers/LockerRepository';
import { LockerSize } from '../../domain/lockers/LockerSize';
import { LockerStatus } from '../../domain/lockers/LockerStatus';

// Maps Prisma LockerSize enum order to determine eligible locker sizes
const ELIGIBLE_SIZES: Record<LockerSize, LockerSize[]> = {
    [LockerSize.SMALL]: [LockerSize.SMALL, LockerSize.MEDIUM, LockerSize.LARGE],
    [LockerSize.MEDIUM]: [LockerSize.MEDIUM, LockerSize.LARGE],
    [LockerSize.LARGE]: [LockerSize.LARGE],
};

function toDomain(raw: {
    id: string;
    name: string;
    size: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}): Locker {
    return new Locker(
        raw.id,
        raw.name,
        raw.size as LockerSize,
        raw.status as LockerStatus,
        raw.createdAt,
        raw.updatedAt,
    );
}

export class LockerRepositoryPrisma implements LockerRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findById(id: string): Promise<Locker | null> {
        const raw = await this.prisma.locker.findUnique({ where: { id } });
        return raw ? toDomain(raw) : null;
    }

    async findAll(): Promise<Locker[]> {
        const rows = await this.prisma.locker.findMany({
            orderBy: [{ size: 'asc' }, { name: 'asc' }],
        });
        return rows.map(toDomain);
    }

    async findAvailable(packageSize: LockerSize): Promise<Locker[]> {
        const eligibleSizes = ELIGIBLE_SIZES[packageSize];
        const rows = await this.prisma.locker.findMany({
            where: {
                status: 'AVAILABLE',
                size: { in: eligibleSizes },
            },
            orderBy: { name: 'asc' },
        });
        return rows.map(toDomain);
    }

    async save(locker: Locker): Promise<Locker> {
        const raw = await this.prisma.locker.create({
            data: {
                id: locker.id,
                name: locker.name,
                size: locker.size,
                status: locker.status,
                createdAt: locker.createdAt,
                updatedAt: locker.updatedAt,
            },
        });
        return toDomain(raw);
    }

    async update(locker: Locker): Promise<Locker> {
        const raw = await this.prisma.locker.update({
            where: { id: locker.id },
            data: { status: locker.status, updatedAt: locker.updatedAt },
        });
        return toDomain(raw);
    }
}
