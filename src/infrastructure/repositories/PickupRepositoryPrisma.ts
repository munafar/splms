import { PrismaClient } from '../../generated/prisma';
import { PickupCode } from '../../domain/pickups/PickupCode';
import type { PickupRepository } from '../../domain/pickups/PickupRepository';
import { PickupStatus } from '../../domain/pickups/PickupStatus';

function toDomain(raw: {
    id: string;
    code: string;
    packageId: string;
    lockerId: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}): PickupCode {
    return new PickupCode(
        raw.id,
        raw.code,
        raw.packageId,
        raw.lockerId,
        raw.status as PickupStatus,
        raw.createdAt,
        raw.updatedAt,
    );
}

export class PickupRepositoryPrisma implements PickupRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findByCode(code: string): Promise<PickupCode | null> {
        const raw = await this.prisma.pickupCode.findUnique({ where: { code } });
        return raw ? toDomain(raw) : null;
    }

    async findActiveByLockerAndCode(lockerId: string, code: string): Promise<PickupCode | null> {
        const raw = await this.prisma.pickupCode.findFirst({
            where: { lockerId, code, status: 'ACTIVE' },
        });
        return raw ? toDomain(raw) : null;
    }

    async save(pickupCode: PickupCode): Promise<PickupCode> {
        const raw = await this.prisma.pickupCode.create({
            data: {
                id: pickupCode.id,
                code: pickupCode.code,
                packageId: pickupCode.packageId,
                lockerId: pickupCode.lockerId,
                status: pickupCode.status,
                createdAt: pickupCode.createdAt,
                updatedAt: pickupCode.updatedAt,
            },
        });
        return toDomain(raw);
    }

    async update(pickupCode: PickupCode): Promise<PickupCode> {
        const raw = await this.prisma.pickupCode.update({
            where: { id: pickupCode.id },
            data: { status: pickupCode.status, updatedAt: pickupCode.updatedAt },
        });
        return toDomain(raw);
    }
}
