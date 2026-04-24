import { v4 as uuidv4 } from 'uuid';
import type { ILockerRepository } from '../interfaces/ILockerRepository';
import type { IPackageRepository } from '../interfaces/IPackageRepository';
import type { IPickupRepository } from '../interfaces/IPickupRepository';
import { Package } from '../../domain/entities/Package';
import { PackageStatus } from '../../domain/enums/PackageStatus';
import { PickupCode } from '../../domain/entities/PickupCode';
import { PickupStatus } from '../../domain/enums/PickupStatus';
import { LockerSize } from '../../domain/enums/LockerSize';
import { lockerFitsPackage, getRank } from '../../domain/enums/LockerSize';
import { NoLockerAvailableError, PackageAlreadyStoredError } from '../errors/DomainError';
import type { StorePackageInput, StorePackageOutput } from '../dtos/StorePackageDto';

export class StorePackageUseCase {
    constructor(
        private readonly lockerRepository: ILockerRepository,
        private readonly packageRepository: IPackageRepository,
        private readonly pickupRepository: IPickupRepository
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
            PackageStatus.PENDING,
            null,
            null,
            null,
            now,
            now
        );
        pkg.assignToLocker(bestLocker.Id);
        const savedPackage = await this.packageRepository.save(pkg);

        const code = uuidv4().slice(0, 4).toUpperCase();
        const pickupCode = new PickupCode(
            uuidv4(),
            code,
            savedPackage.Id,
            bestLocker.Id,
            PickupStatus.ACTIVE,
            now,
            now
        );
        const savedPickup = await this.pickupRepository.save(pickupCode);

        return {
            packageId: savedPackage.Id,
            trackingId: savedPackage.TrackingId,
            lockerId: bestLocker.Id,
            lockerName: bestLocker.Name,
            pickupCode: savedPickup.Code,
            storedAt: savedPackage.StoredAt!
        };
    }
}
