import { StorePackageUseCase } from '../../../../src/application/useCases/StorePackageUseCase';
import { PackageSize } from '../../../../src/domain/enums/PackageSize';
import { LockerSize } from '../../../../src/domain/enums/LockerSize';
import { LockerStatus } from '../../../../src/domain/enums/LockerStatus';
import { PackageStatus } from '../../../../src/domain/enums/PackageStatus';
import { PickupStatus } from '../../../../src/domain/enums/PickupStatus';
import {
    NoLockerAvailableError,
    PackageAlreadyStoredError,
} from '../../../../src/application/errors/DomainError';
import { buildLocker, buildPackage } from '../../helpers/builders';
import type { LockerRepository } from '../../../../src/application/interfaces/ILockerRepository';
import type { PackageRepository } from '../../../../src/application/interfaces/IPackageRepository';
import type { PickupRepository } from '../../../../src/application/interfaces/IPickupRepository';
import { vi } from 'vitest';

function makeRepos(
    overrides: {
        lockers?: Partial<LockerRepository>;
        packages?: Partial<PackageRepository>;
        pickups?: Partial<PickupRepository>;
    } = {},
) {
    const lockerRepo: LockerRepository = {
        findById: vi.fn(),
        findAll: vi.fn(),
        findAvailable: vi
            .fn()
            .mockResolvedValue([
                buildLocker({ size: LockerSize.SMALL, status: LockerStatus.AVAILABLE }),
            ]),
        save: vi.fn().mockImplementation((l) => Promise.resolve(l)),
        update: vi.fn().mockImplementation((l) => Promise.resolve(l)),
        ...overrides.lockers,
    };

    const packageRepo: PackageRepository = {
        findById: vi.fn().mockResolvedValue(null),
        findByTrackingId: vi.fn().mockResolvedValue(null),
        findActiveByLockerId: vi.fn().mockResolvedValue(null),
        save: vi.fn().mockImplementation((p) => Promise.resolve(p)),
        update: vi.fn().mockImplementation((p) => Promise.resolve(p)),
        ...overrides.packages,
    };

    const pickupRepo: PickupRepository = {
        findByCode: vi.fn(),
        findActiveByLockerAndCode: vi.fn(),
        save: vi.fn().mockImplementation((c) => Promise.resolve(c)),
        update: vi.fn().mockImplementation((c) => Promise.resolve(c)),
        ...overrides.pickups,
    };

    return { lockerRepo, packageRepo, pickupRepo };
}

describe('StorePackageUseCase', () => {
    it('should store a package and return a pickup code', async () => {
        const { lockerRepo, packageRepo, pickupRepo } = makeRepos();
        const useCase = new StorePackageUseCase(lockerRepo, packageRepo, pickupRepo);

        const result = await useCase.execute({
            trackingId: 'TRK-001',
            size: PackageSize.SMALL,
            recipientId: 'recipient-1',
        });

        expect(result.trackingId).toBe('TRK-001');
        expect(result.pickupCode).toBeTruthy();
        expect(result.lockerId).toBeTruthy();
        expect(result.storedAt).toBeInstanceOf(Date);
        expect(lockerRepo.update).toHaveBeenCalledTimes(1);
        expect(packageRepo.save).toHaveBeenCalledTimes(1);
        expect(pickupRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should throw NoLockerAvailableError when no lockers are free', async () => {
        const { lockerRepo, packageRepo, pickupRepo } = makeRepos({
            lockers: { findAvailable: vi.fn().mockResolvedValue([]) },
        });
        const useCase = new StorePackageUseCase(lockerRepo, packageRepo, pickupRepo);

        await expect(
            useCase.execute({ trackingId: 'TRK-002', size: PackageSize.LARGE, recipientId: 'r-1' }),
        ).rejects.toThrow(NoLockerAvailableError);
    });

    it('should throw PackageAlreadyStoredError for duplicate tracking ID', async () => {
        const storedPkg = buildPackage({ status: PackageStatus.STORED, trackingId: 'TRK-001' });
        const { lockerRepo, packageRepo, pickupRepo } = makeRepos({
            packages: { findByTrackingId: vi.fn().mockResolvedValue(storedPkg) },
        });
        const useCase = new StorePackageUseCase(lockerRepo, packageRepo, pickupRepo);

        await expect(
            useCase.execute({ trackingId: 'TRK-001', size: PackageSize.SMALL, recipientId: 'r-1' }),
        ).rejects.toThrow(PackageAlreadyStoredError);
    });

    it('should pick the smallest fitting locker', async () => {
        const small = buildLocker({ name: 'S-01', size: LockerSize.SMALL });
        const medium = buildLocker({ name: 'M-01', size: LockerSize.MEDIUM });
        const large = buildLocker({ name: 'L-01', size: LockerSize.LARGE });

        const { lockerRepo, packageRepo, pickupRepo } = makeRepos({
            lockers: { findAvailable: vi.fn().mockResolvedValue([large, medium, small]) },
        });
        const useCase = new StorePackageUseCase(lockerRepo, packageRepo, pickupRepo);

        const result = await useCase.execute({
            trackingId: 'TRK-003',
            size: PackageSize.SMALL,
            recipientId: 'r-1',
        });

        expect(result.lockerName).toBe('S-01');
    });
});
