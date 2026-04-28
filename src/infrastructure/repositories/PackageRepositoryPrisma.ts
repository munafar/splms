import { PrismaClient } from '../../generated/prisma';
import { Package } from '../../domain/entities/Package';
import type { IPackageRepository } from '../../application/interfaces/IPackageRepository';
import { PackageSize } from '../../domain/enums/PackageSize';
import { PackageStatus } from '../../domain/enums/PackageStatus';

function toDomain(raw: {
    Id: string;
    TrackingId: string;
    Size: string;
    RecipientId: string;
    Status: string;
    LockerId: string | null;
    StoredAt: Date | null;
    RetrievedAt: Date | null;
    CreatedAt: Date;
    UpdatedAt: Date;
}): Package {
    return new Package(
        raw.Id,
        raw.TrackingId,
        raw.Size as PackageSize,
        raw.RecipientId,
        raw.Status as PackageStatus,
        raw.LockerId,
        raw.StoredAt,
        raw.RetrievedAt,
        raw.CreatedAt,
        raw.UpdatedAt
    );
}

export class PackageRepositoryPrisma implements IPackageRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findById(id: string): Promise<Package | null> {
        const raw = await this.prisma.package.findUnique({ where: { Id: id } });
        return raw ? toDomain(raw) : null;
    }

    async findByTrackingId(trackingId: string): Promise<Package | null> {
        const raw = await this.prisma.package.findUnique({ where: { TrackingId: trackingId } });
        return raw ? toDomain(raw) : null;
    }

    async findActiveByLockerId(lockerId: string): Promise<Package | null> {
        const raw = await this.prisma.package.findFirst({
            where: { LockerId: lockerId, Status: 'STORED' }
        });
        return raw ? toDomain(raw) : null;
    }

    async save(pkg: Package): Promise<Package> {
        const raw = await this.prisma.package.create({
            data: {
                Id: pkg.Id,
                TrackingId: pkg.TrackingId,
                Size: pkg.Size,
                RecipientId: pkg.RecipientId,
                Status: pkg.Status as any,
                LockerId: pkg.LockerId,
                StoredAt: pkg.StoredAt,
                RetrievedAt: pkg.RetrievedAt,
                CreatedAt: pkg.CreatedAt,
                UpdatedAt: pkg.UpdatedAt
            }
        });
        return toDomain(raw);
    }

    async update(pkg: Package): Promise<Package> {
        const raw = await this.prisma.package.update({
            where: { Id: pkg.Id },
            data: {
                Status: pkg.Status as any,
                LockerId: pkg.LockerId,
                StoredAt: pkg.StoredAt,
                RetrievedAt: pkg.RetrievedAt,
                UpdatedAt: pkg.UpdatedAt
            }
        });
        return toDomain(raw);
    }
}
