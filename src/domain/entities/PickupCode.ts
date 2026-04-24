import { BaseEntity } from '../common/BaseEntity';
import { PickupStatus } from '../enums/PickupStatus';

export class PickupCode extends BaseEntity {
    private _status: PickupStatus;

    constructor(
        Id: string,
        public readonly Code: string,
        public readonly PackageId: string,
        public readonly LockerId: string,
        Status: PickupStatus,
        CreatedAt: Date,
        UpdatedAt: Date,
    ) {
        super(Id, CreatedAt, UpdatedAt);
        this._status = Status;
    }

    get Status(): PickupStatus {
        return this._status;
    }

    get IsActive(): boolean {
        return this._status === PickupStatus.ACTIVE;
    }

    markUsed(): void {
        if (!this.IsActive) {
            throw new Error('Pickup code has already been used');
        }
        this._status = PickupStatus.USED;
        this.UpdatedAt = new Date();
    }
}
