import { BaseEntity } from '../common/BaseEntity';
import { LockerSize } from './LockerSize';
import { LockerStatus } from './LockerStatus';

export class Locker extends BaseEntity {
    private _status: LockerStatus;

    constructor(
        id: string,
        public readonly name: string,
        public readonly size: LockerSize,
        status: LockerStatus,
        createdAt: Date,
        updatedAt: Date,
    ) {
        super(id, createdAt, updatedAt);
        this._status = status;
    }

    get status(): LockerStatus {
        return this._status;
    }

    get isAvailable(): boolean {
        return this._status === LockerStatus.AVAILABLE;
    }

    occupy(): void {
        if (!this.isAvailable) {
            throw new Error(`Locker "${this.name}" is already occupied`);
        }
        this._status = LockerStatus.OCCUPIED;
        this.updatedAt = new Date();
    }

    release(): void {
        if (this.isAvailable) {
            throw new Error(`Locker "${this.name}" is already available`);
        }
        this._status = LockerStatus.AVAILABLE;
        this.updatedAt = new Date();
    }
}
