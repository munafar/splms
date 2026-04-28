import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StorePackageUseCase } from '../../../../src/application/useCases/StorePackageUseCase';
import { PackageSize, LockerSize, LockerStatus, PackageStatus } from '../../../../src/domain/enums';
import {
    NoLockerAvailableError,
    PackageAlreadyStoredError
} from '../../../../src/application/errors/DomainError';

const mockPackageRepository = {
    findByTrackingId: vi.fn(),
    create: vi.fn()
};

const mockLockerRepository = {
    findAndOccupyLocker: vi.fn()
};

const mockPickupCodeRepository = {
    create: vi.fn()
};

describe('StorePackageUseCase', () => {
    let useCase: StorePackageUseCase;

    beforeEach(() => {
        vi.clearAllMocks();
        useCase = new StorePackageUseCase(
            mockPackageRepository as any,
            mockLockerRepository as any,
            mockPickupCodeRepository as any
        );
    });

    it('should store a package and return a pickup code', async () => {
        mockPackageRepository.findByTrackingId.mockResolvedValue(null);

        mockLockerRepository.findAndOccupyLocker.mockResolvedValue({
            Id: 'locker-1',
            Name: 'L-001',
            Size: LockerSize.SMALL,
            Status: LockerStatus.OCCUPIED,
            CreatedAt: new Date(),
            UpdatedAt: new Date()
        });

        mockPackageRepository.create.mockResolvedValue({
            Id: 'package-1',
            TrackingId: 'TRK-001',
            Size: PackageSize.SMALL,
            RecipientId: 'r-1',
            Status: PackageStatus.STORED,
            LockerId: 'locker-1',
            StoredAt: new Date(),
            RetrievedAt: null,
            CreatedAt: new Date(),
            UpdatedAt: new Date()
        });

        mockPickupCodeRepository.create.mockResolvedValue({
            Id: 'pickup-1',
            Code: 'ABC123',
            Status: 'ACTIVE',
            PackageId: 'package-1',
            LockerId: 'locker-1',
            CreatedAt: new Date(),
            UpdatedAt: new Date()
        });

        const result = await useCase.execute({
            trackingId: 'TRK-001',
            size: PackageSize.SMALL,
            recipientId: 'r-1'
        });

        expect(result).toEqual({
            pickupCode: 'ABC123'
        });
        expect(mockLockerRepository.findAndOccupyLocker).toHaveBeenCalledWith(PackageSize.SMALL);
    });

    it('should throw NoLockerAvailableError when no lockers are free', async () => {
        mockPackageRepository.findByTrackingId.mockResolvedValue(null);
        mockLockerRepository.findAndOccupyLocker.mockResolvedValue(null);

        await expect(
            useCase.execute({
                trackingId: 'TRK-002',
                size: PackageSize.LARGE,
                recipientId: 'r-1'
            })
        ).rejects.toThrow(NoLockerAvailableError);
    });

    it('should throw PackageAlreadyStoredError for duplicate tracking ID', async () => {
        mockPackageRepository.findByTrackingId.mockResolvedValue({
            Id: 'package-existing',
            TrackingId: 'TRK-003',
            Size: PackageSize.MEDIUM,
            RecipientId: 'r-1',
            Status: PackageStatus.STORED,
            LockerId: 'locker-1',
            StoredAt: new Date(),
            RetrievedAt: null,
            CreatedAt: new Date(),
            UpdatedAt: new Date()
        });

        await expect(
            useCase.execute({
                trackingId: 'TRK-003',
                size: PackageSize.MEDIUM,
                recipientId: 'r-1'
            })
        ).rejects.toThrow(PackageAlreadyStoredError);
    });

    it('should pick the smallest fitting locker', async () => {
        mockPackageRepository.findByTrackingId.mockResolvedValue(null);

        mockLockerRepository.findAndOccupyLocker.mockResolvedValue({
            Id: 'locker-small',
            Name: 'S-001',
            Size: LockerSize.SMALL,
            Status: LockerStatus.OCCUPIED,
            CreatedAt: new Date(),
            UpdatedAt: new Date()
        });

        mockPackageRepository.create.mockResolvedValue({
            Id: 'package-2',
            TrackingId: 'TRK-004',
            Size: PackageSize.SMALL,
            RecipientId: 'r-1',
            Status: PackageStatus.STORED,
            LockerId: 'locker-small',
            StoredAt: new Date(),
            RetrievedAt: null,
            CreatedAt: new Date(),
            UpdatedAt: new Date()
        });

        mockPickupCodeRepository.create.mockResolvedValue({
            Id: 'pickup-2',
            Code: 'XYZ789',
            Status: 'ACTIVE',
            PackageId: 'package-2',
            LockerId: 'locker-small',
            CreatedAt: new Date(),
            UpdatedAt: new Date()
        });

        const result = await useCase.execute({
            trackingId: 'TRK-004',
            size: PackageSize.SMALL,
            recipientId: 'r-1'
        });

        expect(result.pickupCode).toBe('XYZ789');
        expect(mockLockerRepository.findAndOccupyLocker).toHaveBeenCalledWith(PackageSize.SMALL);
    });
});
