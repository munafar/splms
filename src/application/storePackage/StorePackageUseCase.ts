import { v4 as uuidv4 } from 'uuid';
import { randomBytes } from 'crypto';

import type { LockerRepository } from '../../domain/lockers/LockerRepository';
import type { PackageRepository } from '../../domain/packages/PackageRepository';
import type { PickupRepository } from '../../domain/pickups/PickupRepository';

import { Package } from '../../domain/packages/Package';
import { PackageSize } from '../../domain/packages/PackageSize';
import { PackageStatus } from '../../domain/packages/PackageStatus';
import { PickupCode } from '../../domain/pickups/PickupCode';
import { PickupStatus } from '../../domain/pickups/PickupStatus';
import { LockerSize } from '../../domain/lockers/LockerSize';
import { lockerFitsPackage, getRank } from '../../domain/lockers/LockerSize';

import { NoLockerAvailableError, PackageAlreadyStoredError } from '../errors/DomainError';

import type { StorePackageInput, StorePackageOutput } from './StorePackageDTO';

export class StorePackageUseCase {
    constructor(
        private readonly lockerRepository: LockerRepository,
        private readonly packageRepository: PackageRepository,
        private readonly pickupRepository: PickupRepository,
    ) {}

    async execute(input: StorePackageInput): Promise<StorePackageOutput> {
        const existing = await this.packageRepository.findByTrackingId(input.trackingId);
        if (existing && existing.IsStored) {
            throw new PackageAlreadyStoredError(input.trackingId);
        }

        const packageSizeAsLockerSize = input.size as unknown as LockerSize;
        const availableLockers = await this.lockerRepository.findAvailable(packageSizeAsLockerSize);

        const bestLocker = availableLockers
            .filter((l) => lockerFitsPackage(l.Size, packageSizeAsLockerSize))
            .sort((a, b) => getRank(a.Size) - getRank(b.Size))[0];

        if (!bestLocker) {
            throw new NoLockerAvailableError(input.size);
        }

        bestLocker.occupy();
        await this.lockerRepository.update(bestLocker);

        const now = new Date();
        const pkg = new Package(
            uuidv4(),
            input.trackingId,
            input.size,
            input.recipientId,
            PackageStatus.STORED,
            bestLocker.Id,
            now,
            null,
            now,
            now,
        );
        pkg.assignToLocker(bestLocker.Id);
        const savedPackage = await this.packageRepository.save(pkg);

        const code = randomBytes(4).toString('hex').toUpperCase();
        const pickupCode = new PickupCode(
            uuidv4(),
            code,
            savedPackage.Id,
            bestLocker.Id,
            PickupStatus.ACTIVE,
            now,
            now,
        );
        const savedPickup = await this.pickupRepository.save(pickupCode);

        return {
            packageId: savedPackage.Id,
            trackingId: savedPackage.TrackingId,
            lockerId: bestLocker.Id,
            lockerName: bestLocker.Name,
            pickupCode: savedPickup.Code,
            storedAt: savedPackage.StoredAt!,
        };
    }
}
