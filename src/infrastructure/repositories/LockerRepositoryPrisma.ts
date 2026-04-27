import { PrismaClient } from '../../generated/prisma';
import { Locker } from '../../domain/entities/Locker';
import type { ILockerRepository } from '../../application/interfaces/ILockerRepository';
import { LockerSize } from '../../domain/enums/LockerSize';
import { LockerStatus } from '../../domain/enums/LockerStatus';

const ELIGIBLE_SIZES: Record<LockerSize, LockerSize[]> = {
    [LockerSize.SMALL]: [LockerSize.SMALL, LockerSize.MEDIUM, LockerSize.LARGE],
    [LockerSize.MEDIUM]: [LockerSize.MEDIUM, LockerSize.LARGE],
    [LockerSize.LARGE]: [LockerSize.LARGE]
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
        raw.UpdatedAt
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
            orderBy: [{ Size: 'asc' }, { Name: 'asc' }]
        });
        return rows.map(toDomain);
    }

    async findAvailable(packageSize: LockerSize): Promise<Locker[]> {
        const eligibleSizes = ELIGIBLE_SIZES[packageSize];
        const rows = await this.prisma.locker.findMany({
            where: {
                Status: 'AVAILABLE',
                Size: { in: eligibleSizes }
            },
            orderBy: { Name: 'asc' }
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
                UpdatedAt: locker.UpdatedAt
            }
        });
        return toDomain(raw);
    }

    async update(locker: Locker): Promise<Locker> {
        const raw = await this.prisma.locker.update({
            where: { Id: locker.Id },
            data: { Status: locker.Status, UpdatedAt: locker.UpdatedAt }
        });
        return toDomain(raw);
    }

    async findAndOccupyLocker(packageSize: LockerSize): Promise<Locker | null> {
        const eligibleSizes = ELIGIBLE_SIZES[packageSize];
        const sizeList = eligibleSizes.map((s) => `'${s}'`).join(', ');

        return await this.prisma.$transaction(async (tx) => {
            const rows = await tx.$queryRawUnsafe<any[]>(`
            SELECT * FROM "public"."Lockers"
            WHERE "Status" = 'AVAILABLE'
            AND "Size"::text IN (${sizeList})
            ORDER BY
                CASE "Size"::text
                    WHEN 'SMALL'  THEN 1
                    WHEN 'MEDIUM' THEN 2
                    WHEN 'LARGE'  THEN 3
                END
            LIMIT 1
            FOR UPDATE SKIP LOCKED
        `);

            if (rows.length === 0) return null;

            const row = rows[0];
            await tx.$executeRawUnsafe(`
            UPDATE "public"."Lockers"
            SET "Status" = 'OCCUPIED', "UpdatedAt" = NOW()
            WHERE "Id" = '${row.Id}'
        `);

            row.Status = 'OCCUPIED';
            row.UpdatedAt = new Date();
            return toDomain(row);
        });
    }
}
