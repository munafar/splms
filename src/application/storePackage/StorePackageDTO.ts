import type { PackageSize } from '../../domain/packages/PackageSize';

export interface StorePackageInput {
    trackingId: string;
    size: PackageSize;
    recipientId: string;
}

export interface StorePackageOutput {
    packageId: string;
    trackingId: string;
    lockerId: string;
    lockerName: string;
    pickupCode: string;
    storedAt: Date;
}
