import type { IPackageRepository } from '../interfaces/IPackageRepository';
import type { ILockerRepository } from '../interfaces/ILockerRepository';
import type { IPickupRepository } from '../interfaces/IPickupRepository';
import { DomainError } from '../errors/DomainError';
import { env } from '../../infrastructure/config/env';

interface PickupInput {
    lockerId: string;
    pickupCode: string;
}

interface PickupOutput {
    packageId: string;
    lockerId: string;
    storageCharge: number;
}

export class PickupPackageUseCase {
    constructor(
        private readonly packageRepository: IPackageRepository,
        private readonly lockerRepository: ILockerRepository,
        private readonly pickupRepository: IPickupRepository
    ) {}

    async execute(input: PickupInput): Promise<PickupOutput> {
        const pickupCode = await this.pickupRepository.findActiveByLockerAndCode(
            input.lockerId,
            input.pickupCode
        );
        if (!pickupCode) {
            throw new DomainError('Invalid locker ID or pickup code', 400);
        }

        const pkg = await this.packageRepository.findById(pickupCode.PackageId);
        if (!pkg) {
            throw new DomainError('Package not found', 404);
        }

        const storageCharge = this.calculateStorageCharge(pkg.StoredAt!);

        const locker = await this.lockerRepository.findById(input.lockerId);
        if (!locker) {
            throw new DomainError('Locker not found', 404);
        }

        pickupCode.markUsed();
        pkg.markRetrieved();
        locker.release();

        await this.pickupRepository.update(pickupCode);
        await this.packageRepository.update(pkg);
        await this.lockerRepository.update(locker);

        return {
            packageId: pkg.Id,
            lockerId: input.lockerId,
            storageCharge
        };
    }

    private calculateStorageCharge(storedAt: Date): number {
        const { baseRatePerDay, tier1Days, tier2Days } = env.storage;

        const msPerDay = 24 * 60 * 60 * 1000;
        const days = (Date.now() - storedAt.getTime()) / msPerDay;

        if (days <= tier1Days) {
            return days * baseRatePerDay;
        } else if (days <= tier2Days) {
            return tier1Days * baseRatePerDay + (days - tier1Days) * baseRatePerDay * 2;
        } else {
            return (
                tier1Days * baseRatePerDay +
                tier1Days * baseRatePerDay * 2 +
                (days - tier2Days) * baseRatePerDay * 3
            );
        }
    }
}
