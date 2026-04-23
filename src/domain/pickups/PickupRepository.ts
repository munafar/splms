import type { PickupCode } from './PickupCode';

export interface PickupRepository {
    findByCode(code: string): Promise<PickupCode | null>;
    findActiveByLockerAndCode(lockerId: string, code: string): Promise<PickupCode | null>;
    save(pickupCode: PickupCode): Promise<PickupCode>;
    update(pickupCode: PickupCode): Promise<PickupCode>;
}
