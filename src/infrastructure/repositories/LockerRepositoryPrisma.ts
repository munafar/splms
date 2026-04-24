import { PrismaClient } from '../../generated/prisma';
import { Locker } from '../../domain/entities/Locker';
import type { ILockerRepository } from '../../application/interfaces/ILockerRepository';
import { LockerSize } from '../../domain/enums/LockerSize';
import { LockerStatus } from '../../domain/enums/LockerStatus';

const ELIGIBLE_SIZES: Record<LockerSize, LockerSize[]> = {
    [LockerSize.SMALL]: [LockerSize.SMALL, LockerSize.MEDIUM, LockerSize.LARGE],
    [LockerSize.MEDIUM]: [LockerSize.MEDIUM, LockerSize.LARGE],
    [LockerSize.LARGE]: [LockerSize.LARGE],
};

function toDomain(raw: {
    Id: string;
    Name: string;
    Size: string;
    Status: string;
    CreatedAt: Date;
    UpdatedAt: Date;
}): Locker {
    return new Locker(
        raw.Id,
        raw.Name,
        raw.Size as LockerSize,
        raw.Status as LockerStatus,
        raw.CreatedAt,
        raw.UpdatedAt,
    );
}

export class LockerRepositoryPrisma implements ILockerRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findById(id: string): Promise<Locker | null> {
        const raw = await this.prisma.locker.findUnique({ where: { Id: id } });
        return raw ? toDomain(raw) : null;
    }

    async findAll(): Promise<Locker[]> {
        const rows = await this.prisma.locker.findMany({
            orderBy: [{ Size: 'asc' }, { Name: 'asc' }],
        });
        return rows.map(toDomain);
    }

    async findAvailable(packageSize: LockerSize): Promise<Locker[]> {
        const eligibleSizes = ELIGIBLE_SIZES[packageSize];
        const rows = await this.prisma.locker.findMany({
            where: {
                Status: 'AVAILABLE',
                Size: { in: eligibleSizes },
            },
            orderBy: { Name: 'asc' },
        });
        return rows.map(toDomain);
    }

    async save(locker: Locker): Promise<Locker> {
        const raw = await this.prisma.locker.create({
            data: {
                Id: locker.Id,
                Name: locker.Name,
                Size: locker.Size,
                Status: locker.Status,
                CreatedAt: locker.CreatedAt,
                UpdatedAt: locker.UpdatedAt,
            },
        });
        return toDomain(raw);
    }

    async update(locker: Locker): Promise<Locker> {
        const raw = await this.prisma.locker.update({
            where: { Id: locker.Id },
            data: { Status: locker.Status, UpdatedAt: locker.UpdatedAt },
        });
        return toDomain(raw);
    }
}
