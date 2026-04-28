import { RetrievePackageUseCase } from '../../../../src/application/useCases/RetrievePackageUseCase';
import { CalculateChargesService } from '../../../../src/application/services/CalculateChargesService';
import { TieredPricingPolicy } from '../../../../src/application/calculateCharges/PricingPolicy';
import { PackageStatus } from '../../../../src/domain/enums/PackageStatus';
import { LockerStatus } from '../../../../src/domain/enums/LockerStatus';
import { PickupStatus } from '../../../../src/domain/enums/PickupStatus';
import {
    InvalidPickupError,
    LockerNotFoundError,
    PackageAlreadyRetrievedError
} from '../../../../src/application/errors/DomainError';
import { buildLocker, buildPackage, buildPickupCode } from '../../helpers/builders';
import type { ILockerRepository } from '../../../../src/application/interfaces/ILockerRepository';
import type { IPackageRepository } from '../../../../src/application/interfaces/IPackageRepository';
import type { IPickupRepository } from '../../../../src/application/interfaces/IPickupRepository';
import { vi, describe, it, expect } from 'vitest';

const chargesService = new CalculateChargesService(
    new TieredPricingPolicy({ baseRatePerDay: 1, tier1Days: 5, tier2Days: 10 })
);

function makeRepos(
    overrides: {
        lockers?: Partial<ILockerRepository>;
        packages?: Partial<IPackageRepository>;
        pickups?: Partial<IPickupRepository>;
    } = {}
) {
    const storedPkg = buildPackage({
        status: PackageStatus.STORED,
        lockerId: 'locker-1',
        storedAt: new Date()
    });
    const pickup = buildPickupCode({
        code: 'ABCD1234',
        lockerId: 'locker-1',
        packageId: storedPkg.Id,
        status: PickupStatus.ACTIVE
    });
    const locker = buildLocker({ id: 'locker-1', status: LockerStatus.OCCUPIED });

    const lockerRepo: ILockerRepository = {
        findById: vi.fn().mockResolvedValue(locker),
        findAll: vi.fn(),
        findAvailable: vi.fn(),
        save: vi.fn(),
        update: vi.fn().mockImplementation((l) => Promise.resolve(l)),
        findAndOccupyLocker: vi.fn(),
        ...overrides.lockers
    };

    const packageRepo: IPackageRepository = {
        findById: vi.fn().mockResolvedValue(storedPkg),
        findByTrackingId: vi.fn(),
        findActiveByLockerId: vi.fn(),
        save: vi.fn(),
        update: vi.fn().mockImplementation((p) => Promise.resolve(p)),
        ...overrides.packages
    };

    const pickupRepo: IPickupRepository = {
        findByCode: vi.fn(),
        findActiveByLockerAndCode: vi.fn().mockResolvedValue(pickup),
        save: vi.fn(),
        update: vi.fn().mockImplementation((c) => Promise.resolve(c)),
        ...overrides.pickups
    };

    return { lockerRepo, packageRepo, pickupRepo };
}

describe('RetrievePackageUseCase', () => {
    it('should retrieve a package and release the locker', async () => {
        const { lockerRepo, packageRepo, pickupRepo } = makeRepos();
        const useCase = new RetrievePackageUseCase(
            lockerRepo,
            packageRepo,
            pickupRepo,
            chargesService
        );

        const result = await useCase.execute({ lockerId: 'locker-1', pickupCode: 'ABCD1234' });

        expect(result.retrievedAt).toBeInstanceOf(Date);
        expect(result.storageDays).toBeGreaterThanOrEqual(0);
        expect(result.totalCharge).toBeGreaterThanOrEqual(0);
        expect(pickupRepo.update).toHaveBeenCalledTimes(1);
        expect(packageRepo.update).toHaveBeenCalledTimes(1);
        expect(lockerRepo.update).toHaveBeenCalledTimes(1);
    });

    it('should throw LockerNotFoundError for invalid locker', async () => {
        const { lockerRepo, packageRepo, pickupRepo } = makeRepos({
            lockers: { findById: vi.fn().mockResolvedValue(null) }
        });
        const useCase = new RetrievePackageUseCase(
            lockerRepo,
            packageRepo,
            pickupRepo,
            chargesService
        );

        await expect(
            useCase.execute({ lockerId: 'bad-id', pickupCode: 'ABCD1234' })
        ).rejects.toThrow(LockerNotFoundError);
    });

    it('should throw InvalidPickupError for wrong pickup code', async () => {
        const { lockerRepo, packageRepo, pickupRepo } = makeRepos({
            pickups: { findActiveByLockerAndCode: vi.fn().mockResolvedValue(null) }
        });
        const useCase = new RetrievePackageUseCase(
            lockerRepo,
            packageRepo,
            pickupRepo,
            chargesService
        );

        await expect(
            useCase.execute({ lockerId: 'locker-1', pickupCode: 'WRONG' })
        ).rejects.toThrow(InvalidPickupError);
    });

    it('should throw PackageAlreadyRetrievedError if package already retrieved', async () => {
        const retrievedPkg = buildPackage({ status: PackageStatus.RETRIEVED });
        const { lockerRepo, packageRepo, pickupRepo } = makeRepos({
            packages: { findById: vi.fn().mockResolvedValue(retrievedPkg) }
        });
        const useCase = new RetrievePackageUseCase(
            lockerRepo,
            packageRepo,
            pickupRepo,
            chargesService
        );

        await expect(
            useCase.execute({ lockerId: 'locker-1', pickupCode: 'ABCD1234' })
        ).rejects.toThrow(PackageAlreadyRetrievedError);
    });
});
