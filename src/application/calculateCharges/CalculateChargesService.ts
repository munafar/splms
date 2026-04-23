import type { PricingPolicy } from './PricingPolicy';

export interface StorageCharge {
    storageDays: number;
    totalCharge: number;
}

export class CalculateChargesService {
    constructor(private readonly pricingPolicy: PricingPolicy) {}

    calculate(storedAt: Date, retrievedAt: Date): StorageCharge {
        const msPerDay = 24 * 60 * 60 * 1000;
        const durationMs = retrievedAt.getTime() - storedAt.getTime();
        const storageDays = Math.ceil(durationMs / msPerDay);
        const totalCharge = this.pricingPolicy.calculate(storedAt, retrievedAt);

        return { storageDays, totalCharge };
    }
}
