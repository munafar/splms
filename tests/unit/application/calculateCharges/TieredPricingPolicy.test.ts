import { TieredPricingPolicy } from '../../../../src/application/calculateCharges/PricingPolicy';
import { CalculateChargesService } from '../../../../src/application/services/CalculateChargesService';

const policy = new TieredPricingPolicy({ baseRatePerDay: 1, tier1Days: 5, tier2Days: 10 });
const service = new CalculateChargesService(policy);

function daysFromNow(storedDaysAgo: number): { storedAt: Date; retrievedAt: Date } {
    const retrievedAt = new Date();
    const storedAt = new Date(retrievedAt.getTime() - storedDaysAgo * 24 * 60 * 60 * 1000);
    return { storedAt, retrievedAt };
}

describe('TieredPricingPolicy', () => {
    it('should charge 1x rate for days within tier 1 (≤5 days)', () => {
        const { storedAt, retrievedAt } = daysFromNow(3);
        const { totalCharge, storageDays } = service.calculate(storedAt, retrievedAt);
        expect(storageDays).toBe(3);
        expect(totalCharge).toBe(3); // 3 × 1 = 3
    });

    it('should charge 2x rate for days in tier 2 (6–10 days)', () => {
        const { storedAt, retrievedAt } = daysFromNow(7);
        const { totalCharge, storageDays } = service.calculate(storedAt, retrievedAt);
        expect(storageDays).toBe(7);
        expect(totalCharge).toBe(9); // (5 × 1) + (2 × 2) = 5 + 4 = 9
    });

    it('should charge 3x rate for days beyond tier 2 (>10 days)', () => {
        const { storedAt, retrievedAt } = daysFromNow(12);
        const { totalCharge, storageDays } = service.calculate(storedAt, retrievedAt);
        expect(storageDays).toBe(12);
        expect(totalCharge).toBe(21); // (5 × 1) + (5 × 2) + (2 × 3) = 5 + 10 + 6 = 21
    });

    it('should return 0 charge for same-day retrieval', () => {
        const now = new Date();
        const { totalCharge } = service.calculate(now, now);
        expect(totalCharge).toBe(0);
    });

    it('should charge exactly at tier boundaries', () => {
        const { storedAt, retrievedAt } = daysFromNow(5);
        const { totalCharge } = service.calculate(storedAt, retrievedAt);
        expect(totalCharge).toBe(5); // exactly 5 × 1

        const tier2Boundary = daysFromNow(10);
        const { totalCharge: charge10 } = service.calculate(
            tier2Boundary.storedAt,
            tier2Boundary.retrievedAt,
        );
        expect(charge10).toBe(15); // (5 × 1) + (5 × 2) = 15
    });
});
