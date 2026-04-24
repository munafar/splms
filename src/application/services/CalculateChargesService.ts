import type { PricingPolicy } from '../calculateCharges/PricingPolicy';

export interface ChargesResult {
    storageDays: number;
    totalCharge: number;
}

export class CalculateChargesService {
    constructor(private readonly policy: PricingPolicy) {}

    calculate(storedAt: Date, retrievedAt: Date): ChargesResult {
        const msPerDay = 1000 * 60 * 60 * 24;
        const storageDays = Math.max(
            Math.ceil((retrievedAt.getTime() - storedAt.getTime()) / msPerDay),
            0,
        );
        const totalCharge = this.policy.calculate(storedAt, retrievedAt);
        return { storageDays, totalCharge };
    }
}
