import type { LockerRepository } from '../../domain/lockers/LockerRepository';
import type { PackageRepository } from '../../domain/packages/PackageRepository';
import type { PickupRepository } from '../../domain/pickups/PickupRepository';
import type { CalculateChargesService } from '../calculateCharges/CalculateChargesService';

import {
    LockerNotFoundError,
    InvalidPickupError,
    PackageNotFoundError,
    PackageAlreadyRetrievedError,
} from '../errors/DomainError';

import type { RetrievePackageInput, RetrievePackageOutput } from './RetrievePackageDTO';

export class RetrievePackageUseCase {
    constructor(
        private readonly lockerRepository: LockerRepository,
        private readonly packageRepository: PackageRepository,
        private readonly pickupRepository: PickupRepository,
        private readonly chargesService: CalculateChargesService,
    ) {}

    async execute(input: RetrievePackageInput): Promise<RetrievePackageOutput> {
        const locker = await this.lockerRepository.findById(input.lockerId);
        if (!locker) throw new LockerNotFoundError(input.lockerId);

        const pickupCode = await this.pickupRepository.findActiveByLockerAndCode(
            input.lockerId,
            input.pickupCode,
        );
        if (!pickupCode) throw new InvalidPickupError();

        const pkg = await this.packageRepository.findById(pickupCode.packageId);
        if (!pkg) throw new PackageNotFoundError(pickupCode.packageId);
        if (pkg.isRetrieved) throw new PackageAlreadyRetrievedError();

        const retrievedAt = new Date();
        const { storageDays, totalCharge } = this.chargesService.calculate(
            pkg.storedAt!,
            retrievedAt,
        );

        pickupCode.markUsed();
        await this.pickupRepository.update(pickupCode);

        pkg.markRetrieved();
        await this.packageRepository.update(pkg);

        locker.release();
        await this.lockerRepository.update(locker);

        return {
            packageId: pkg.id,
            trackingId: pkg.trackingId,
            recipientId: pkg.recipientId,
            retrievedAt,
            storageDays,
            totalCharge,
        };
    }
}
