import { BaseEntity } from '../common/BaseEntity';
import { PickupStatus } from './PickupStatus';

export class PickupCode extends BaseEntity {
    private _status: PickupStatus;

    constructor(
        id: string,
        public readonly code: string,
        public readonly packageId: string,
        public readonly lockerId: string,
        status: PickupStatus,
        createdAt: Date,
        updatedAt: Date,
    ) {
        super(id, createdAt, updatedAt);
        this._status = status;
    }

    get status(): PickupStatus {
        return this._status;
    }

    get isActive(): boolean {
        return this._status === PickupStatus.ACTIVE;
    }

    markUsed(): void {
        if (!this.isActive) {
            throw new Error('Pickup code has already been used');
        }
        this._status = PickupStatus.USED;
        this.updatedAt = new Date();
    }
}
