import { BaseEntity } from '../common/BaseEntity';
import { PackageSize } from '../enums/PackageSize';
import { PackageStatus } from '../enums/PackageStatus';

export class Package extends BaseEntity {
    private _status: PackageStatus;
    private _lockerId: string | null;
    private _storedAt: Date | null;
    private _retrievedAt: Date | null;

    constructor(
        Id: string,
        public readonly TrackingId: string,
        public readonly Size: PackageSize,
        public readonly RecipientId: string,
        Status: PackageStatus,
        LockerId: string | null,
        StoredAt: Date | null,
        RetrievedAt: Date | null,
        CreatedAt: Date,
        UpdatedAt: Date,
    ) {
        super(Id, CreatedAt, UpdatedAt);
        this._status = Status;
        this._lockerId = LockerId;
        this._storedAt = StoredAt;
        this._retrievedAt = RetrievedAt;
    }

    get Status(): PackageStatus {
        return this._status;
    }
    get LockerId(): string | null {
        return this._lockerId;
    }
    get StoredAt(): Date | null {
        return this._storedAt;
    }
    get RetrievedAt(): Date | null {
        return this._retrievedAt;
    }

    get IsStored(): boolean {
        return this._status === PackageStatus.STORED;
    }

    get IsRetrieved(): boolean {
        return this._status === PackageStatus.RETRIEVED;
    }

    assignToLocker(lockerId: string): void {
        this._lockerId = lockerId;
        this._storedAt = new Date();
        this._status = PackageStatus.STORED;
        this.UpdatedAt = new Date();
    }

    markRetrieved(): void {
        this._retrievedAt = new Date();
        this._lockerId = null;
        this._status = PackageStatus.RETRIEVED;
        this.UpdatedAt = new Date();
    }
}
