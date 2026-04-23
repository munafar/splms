export interface PricingPolicy {
    calculate(storedAt: Date, retrievedAt: Date): number;
}

export interface TieredPricingConfig {
    baseRatePerDay: number;
    tier1Days: number;
    tier2Days: number;
}

export class TieredPricingPolicy implements PricingPolicy {
    constructor(private readonly config: TieredPricingConfig) {}

    calculate(storedAt: Date, retrievedAt: Date): number {
        const msPerDay = 24 * 60 * 60 * 1000;
        const durationMs = retrievedAt.getTime() - storedAt.getTime();
        const totalDays = Math.ceil(durationMs / msPerDay);

        if (totalDays <= 0) return 0;

        const { baseRatePerDay, tier1Days, tier2Days } = this.config;

        const tier1Count = Math.min(totalDays, tier1Days);
        const tier2Count = Math.max(0, Math.min(totalDays - tier1Days, tier2Days - tier1Days));
        const tier3Count = Math.max(0, totalDays - tier2Days);

        return (
            tier1Count * baseRatePerDay * 1 +
            tier2Count * baseRatePerDay * 2 +
            tier3Count * baseRatePerDay * 3
        );
    }
}
