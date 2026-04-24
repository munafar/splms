import { LockerStatus } from '../../../../src/domain/enums/LockerStatus';
import { buildLocker } from '../../helpers/builders';

describe('Locker', () => {
    describe('occupy', () => {
        it('should occupy an available locker', () => {
            const locker = buildLocker({ status: LockerStatus.AVAILABLE });
            locker.occupy();
            expect(locker.Status).toBe(LockerStatus.OCCUPIED);
            expect(locker.IsAvailable).toBe(false);
        });

        it('should throw when occupying an already occupied locker', () => {
            const locker = buildLocker({ status: LockerStatus.OCCUPIED });
            expect(() => locker.occupy()).toThrow('already occupied');
        });
    });

    describe('release', () => {
        it('should release an occupied locker', () => {
            const locker = buildLocker({ status: LockerStatus.OCCUPIED });
            locker.release();
            expect(locker.Status).toBe(LockerStatus.AVAILABLE);
            expect(locker.IsAvailable).toBe(true);
        });

        it('should throw when releasing an already available locker', () => {
            const locker = buildLocker({ status: LockerStatus.AVAILABLE });
            expect(() => locker.release()).toThrow('already available');
        });
    });

    describe('equals', () => {
        it('should return true for same id', () => {
            const id = 'same-id';
            const locker = buildLocker({ id });
            const other = buildLocker({ id });
            expect(locker.equals(other)).toBe(true);
        });

        it('should return false for different id', () => {
            const a = buildLocker();
            const b = buildLocker();
            expect(a.equals(b)).toBe(false);
        });
    });
});
