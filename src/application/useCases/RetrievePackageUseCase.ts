import type { IPackageRepository } from '../interfaces/IPackageRepository';
import type { ILockerRepository } from '../interfaces/ILockerRepository';
import type { IPickupRepository } from '../interfaces/IPickupRepository';
import type { CalculateChargesService } from '../services/CalculateChargesService';
import {
    InvalidPickupError,
    PackageNotFoundError,
    LockerNotFoundError,
    PackageAlreadyRetrievedError
} from '../errors/DomainError';

interface RetrieveInput {
    lockerId: string;
    pickupCode: string;
}

interface RetrieveOutput {
    packageId: string;
    lockerId: string;
    storageDays: number;
    storageCharge: number;
    totalCharge: number;
    retrievedAt: Date;
}

export class RetrievePackageUseCase {
    constructor(
        private readonly lockerRepository: ILockerRepository,
        private readonly packageRepository: IPackageRepository,
        private readonly pickupRepository: IPickupRepository,
        private readonly calculateChargesService: CalculateChargesService
    ) {}

    async execute(input: RetrieveInput): Promise<RetrieveOutput> {
        const pickupCode = await this.pickupRepository.findActiveByLockerAndCode(
            input.lockerId,
            input.pickupCode
        );
        if (!pickupCode) {
            throw new InvalidPickupError();
        }

        const pkg = await this.packageRepository.findById(pickupCode.PackageId);
        if (!pkg) {
            throw new PackageNotFoundError(pickupCode.PackageId);
        }

        if (pkg.IsRetrieved) {
            throw new PackageAlreadyRetrievedError();
        }

        const locker = await this.lockerRepository.findById(input.lockerId);
        if (!locker) {
            throw new LockerNotFoundError(input.lockerId);
        }

        const retrievedAt = new Date();
        const { storageDays, totalCharge } = this.calculateChargesService.calculate(
            pkg.StoredAt!,
            retrievedAt
        );

        pickupCode.markUsed();
        pkg.markRetrieved();
        locker.release();

        await this.pickupRepository.update(pickupCode);
        await this.packageRepository.update(pkg);
        await this.lockerRepository.update(locker);

        return {
            packageId: pkg.Id,
            lockerId: input.lockerId,
            storageDays,
            storageCharge: totalCharge,
            totalCharge,
            retrievedAt
        };
    }
}
