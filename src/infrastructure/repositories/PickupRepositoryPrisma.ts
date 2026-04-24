import { PrismaClient } from '../../generated/prisma';
import { PickupCode } from '../../domain/entities/PickupCode';
import type { IPickupRepository } from '../../application/interfaces/IPickupRepository';
import { PickupStatus } from '../../domain/enums/PickupStatus';

function toDomain(raw: {
    Id: string;
    Code: string;
    PackageId: string;
    LockerId: string;
    Status: string;
    CreatedAt: Date;
    UpdatedAt: Date;
}): PickupCode {
    return new PickupCode(
        raw.Id,
        raw.Code,
        raw.PackageId,
        raw.LockerId,
        raw.Status as PickupStatus,
        raw.CreatedAt,
        raw.UpdatedAt,
    );
}

export class PickupRepositoryPrisma implements IPickupRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findByCode(code: string): Promise<PickupCode | null> {
        const raw = await this.prisma.pickupCode.findUnique({ where: { Code: code } });
        return raw ? toDomain(raw) : null;
    }

    async findActiveByLockerAndCode(lockerId: string, code: string): Promise<PickupCode | null> {
        const raw = await this.prisma.pickupCode.findFirst({
            where: { LockerId: lockerId, Code: code, Status: 'ACTIVE' },
        });
        return raw ? toDomain(raw) : null;
    }

    async save(pickupCode: PickupCode): Promise<PickupCode> {
        const raw = await this.prisma.pickupCode.create({
            data: {
                Id: pickupCode.Id,
                Code: pickupCode.Code,
                PackageId: pickupCode.PackageId,
                LockerId: pickupCode.LockerId,
                Status: pickupCode.Status,
                CreatedAt: pickupCode.CreatedAt,
                UpdatedAt: pickupCode.UpdatedAt,
            },
        });
        return toDomain(raw);
    }

    async update(pickupCode: PickupCode): Promise<PickupCode> {
        const raw = await this.prisma.pickupCode.update({
            where: { Id: pickupCode.Id },
            data: { Status: pickupCode.Status, UpdatedAt: pickupCode.UpdatedAt },
        });
        return toDomain(raw);
    }
}
