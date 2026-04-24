import { LockerSize, getRank, lockerFitsPackage } from '../../../../src/domain/enums/LockerSize';

describe('LockerSize', () => {
    describe('getRank', () => {
        it('should return correct rank for each size', () => {
            expect(getRank(LockerSize.SMALL)).toBe(1);
            expect(getRank(LockerSize.MEDIUM)).toBe(2);
            expect(getRank(LockerSize.LARGE)).toBe(3);
        });
    });

    describe('lockerFitsPackage', () => {
        it('should fit when locker and package are the same size', () => {
            expect(lockerFitsPackage(LockerSize.SMALL, LockerSize.SMALL)).toBe(true);
            expect(lockerFitsPackage(LockerSize.MEDIUM, LockerSize.MEDIUM)).toBe(true);
            expect(lockerFitsPackage(LockerSize.LARGE, LockerSize.LARGE)).toBe(true);
        });

        it('should fit when locker is larger than package', () => {
            expect(lockerFitsPackage(LockerSize.MEDIUM, LockerSize.SMALL)).toBe(true);
            expect(lockerFitsPackage(LockerSize.LARGE, LockerSize.SMALL)).toBe(true);
            expect(lockerFitsPackage(LockerSize.LARGE, LockerSize.MEDIUM)).toBe(true);
        });

        it('should not fit when locker is smaller than package', () => {
            expect(lockerFitsPackage(LockerSize.SMALL, LockerSize.MEDIUM)).toBe(false);
            expect(lockerFitsPackage(LockerSize.SMALL, LockerSize.LARGE)).toBe(false);
            expect(lockerFitsPackage(LockerSize.MEDIUM, LockerSize.LARGE)).toBe(false);
        });
    });
});
