import { PackageStatus } from '../../../../src/domain/enums/PackageStatus';
import { buildPackage } from '../../helpers/builders';

describe('Package', () => {
    describe('assignToLocker', () => {
        it('should assign package to a locker and mark as stored', () => {
            const pkg = buildPackage({ status: PackageStatus.STORED });
            const lockerId = 'locker-123';
            pkg.assignToLocker(lockerId);

            expect(pkg.LockerId).toBe(lockerId);
            expect(pkg.StoredAt).toBeInstanceOf(Date);
            expect(pkg.Status).toBe(PackageStatus.STORED);
        });
    });

    describe('markRetrieved', () => {
        it('should mark package as retrieved and clear lockerId', () => {
            const pkg = buildPackage({
                status: PackageStatus.STORED,
                lockerId: 'locker-123',
                storedAt: new Date(),
            });

            pkg.markRetrieved();

            expect(pkg.Status).toBe(PackageStatus.RETRIEVED);
            expect(pkg.LockerId).toBeNull();
            expect(pkg.RetrievedAt).toBeInstanceOf(Date);
            expect(pkg.IsRetrieved).toBe(true);
        });
    });

    describe('isStored', () => {
        it('should return true when status is STORED', () => {
            const pkg = buildPackage({ status: PackageStatus.STORED });
            expect(pkg.IsStored).toBe(true);
        });

        it('should return false when status is RETRIEVED', () => {
            const pkg = buildPackage({ status: PackageStatus.RETRIEVED });
            expect(pkg.IsStored).toBe(false);
        });
    });
});
