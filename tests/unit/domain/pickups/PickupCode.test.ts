import { PickupStatus } from '../../../../src/domain/enums/PickupStatus';
import { buildPickupCode } from '../../helpers/builders';

describe('PickupCode', () => {
    describe('markUsed', () => {
        it('should mark an active pickup code as used', () => {
            const code = buildPickupCode({ status: PickupStatus.ACTIVE });
            code.markUsed();
            expect(code.Status).toBe(PickupStatus.USED);
            expect(code.IsActive).toBe(false);
        });

        it('should throw when marking an already used code', () => {
            const code = buildPickupCode({ status: PickupStatus.USED });
            expect(() => code.markUsed()).toThrow('already been used');
        });
    });

    describe('isActive', () => {
        it('should return true when status is ACTIVE', () => {
            const code = buildPickupCode({ status: PickupStatus.ACTIVE });
            expect(code.IsActive).toBe(true);
        });

        it('should return false when status is USED', () => {
            const code = buildPickupCode({ status: PickupStatus.USED });
            expect(code.IsActive).toBe(false);
        });
    });
});
