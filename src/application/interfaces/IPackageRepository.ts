import type { Package } from '../../domain/entities/Package';

export interface IPackageRepository {
    findById(id: string): Promise<Package | null>;
    findByTrackingId(trackingId: string): Promise<Package | null>;
    findActiveByLockerId(lockerId: string): Promise<Package | null>;
    save(pkg: Package): Promise<Package>;
    update(pkg: Package): Promise<Package>;
}
