import { PrismaClient } from '../../generated/prisma';
import { Package } from '../../domain/packages/Package';
import type { PackageRepository } from '../../domain/packages/PackageRepository';
import { PackageSize } from '../../domain/packages/PackageSize';
import { PackageStatus } from '../../domain/packages/PackageStatus';

function toDomain(raw: {
    id: string;
    trackingId: string;
    size: string;
    recipientId: string;
    status: string;
    lockerId: string | null;
    storedAt: Date | null;
    retrievedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}): Package {
    return new Package(
        raw.id,
        raw.trackingId,
        raw.size as PackageSize,
        raw.recipientId,
        raw.status as PackageStatus,
        raw.lockerId,
        raw.storedAt,
        raw.retrievedAt,
        raw.createdAt,
        raw.updatedAt,
    );
}

export class PackageRepositoryPrisma implements PackageRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findById(id: string): Promise<Package | null> {
        const raw = await this.prisma.package.findUnique({ where: { id } });
        return raw ? toDomain(raw) : null;
    }

    async findByTrackingId(trackingId: string): Promise<Package | null> {
        const raw = await this.prisma.package.findUnique({ where: { trackingId } });
        return raw ? toDomain(raw) : null;
    }

    async findActiveByLockerId(lockerId: string): Promise<Package | null> {
        const raw = await this.prisma.package.findFirst({
            where: { lockerId, status: 'STORED' },
        });
        return raw ? toDomain(raw) : null;
    }

    async save(pkg: Package): Promise<Package> {
        const raw = await this.prisma.package.create({
            data: {
                id: pkg.id,
                trackingId: pkg.trackingId,
                size: pkg.size,
                recipientId: pkg.recipientId,
                status: pkg.status,
                lockerId: pkg.lockerId,
                storedAt: pkg.storedAt,
                retrievedAt: pkg.retrievedAt,
                createdAt: pkg.createdAt,
                updatedAt: pkg.updatedAt,
            },
        });
        return toDomain(raw);
    }

    async update(pkg: Package): Promise<Package> {
        const raw = await this.prisma.package.update({
            where: { id: pkg.id },
            data: {
                status: pkg.status,
                lockerId: pkg.lockerId,
                storedAt: pkg.storedAt,
                retrievedAt: pkg.retrievedAt,
                updatedAt: pkg.updatedAt,
            },
        });
        return toDomain(raw);
    }
}
