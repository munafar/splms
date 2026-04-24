import { v4 as uuidv4 } from 'uuid';
import { Locker } from '../../../src/domain/entities/Locker';
import { LockerSize } from '../../../src/domain/enums/LockerSize';
import { LockerStatus } from '../../../src/domain/enums/LockerStatus';
import { Package } from '../../../src/domain/entities/Package';
import { PackageSize } from '../../../src/domain/enums/PackageSize';
import { PackageStatus } from '../../../src/domain/enums/PackageStatus';
import { PickupCode } from '../../../src/domain/entities/PickupCode';
import { PickupStatus } from '../../../src/domain/enums/PickupStatus';

export function buildLocker(
    overrides: Partial<{
        id: string;
        name: string;
        size: LockerSize;
        status: LockerStatus;
    }> = {},
): Locker {
    const now = new Date();
    return new Locker(
        overrides.id ?? uuidv4(),
        overrides.name ?? 'S-01',
        overrides.size ?? LockerSize.SMALL,
        overrides.status ?? LockerStatus.AVAILABLE,
        now,
        now,
    );
}

export function buildPackage(
    overrides: Partial<{
        id: string;
        trackingId: string;
        size: PackageSize;
        recipientId: string;
        status: PackageStatus;
        lockerId: string | null;
        storedAt: Date | null;
    }> = {},
): Package {
    const now = new Date();
    return new Package(
        overrides.id ?? uuidv4(),
        overrides.trackingId ?? 'TRK-001',
        overrides.size ?? PackageSize.SMALL,
        overrides.recipientId ?? 'recipient-1',
        overrides.status ?? PackageStatus.STORED,
        overrides.lockerId ?? null,
        overrides.storedAt ?? null,
        null,
        now,
        now,
    );
}

export function buildPickupCode(
    overrides: Partial<{
        id: string;
        code: string;
        packageId: string;
        lockerId: string;
        status: PickupStatus;
    }> = {},
): PickupCode {
    const now = new Date();
    return new PickupCode(
        overrides.id ?? uuidv4(),
        overrides.code ?? 'ABCD1234',
        overrides.packageId ?? uuidv4(),
        overrides.lockerId ?? uuidv4(),
        overrides.status ?? PickupStatus.ACTIVE,
        now,
        now,
    );
}
