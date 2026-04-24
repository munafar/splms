import { BaseEntity } from '../common/BaseEntity';
import { LockerSize } from '../enums/LockerSize';
import { LockerStatus } from '../enums/LockerStatus';

export class Locker extends BaseEntity {
    private _status: LockerStatus;

    constructor(
        Id: string,
        public readonly Name: string,
        public readonly Size: LockerSize,
        Status: LockerStatus,
        CreatedAt: Date,
        UpdatedAt: Date,
    ) {
        super(Id, CreatedAt, UpdatedAt);
        this._status = Status;
    }

    get Status(): LockerStatus {
        return this._status;
    }

    get IsAvailable(): boolean {
        return this._status === LockerStatus.AVAILABLE;
    }

    occupy(): void {
        if (!this.IsAvailable) {
            throw new Error(`Locker "${this.Name}" is already occupied`);
        }
        this._status = LockerStatus.OCCUPIED;
        this.UpdatedAt = new Date();
    }

    release(): void {
        if (this.IsAvailable) {
            throw new Error(`Locker "${this.Name}" is already available`);
        }
        this._status = LockerStatus.AVAILABLE;
        this.UpdatedAt = new Date();
    }
}
