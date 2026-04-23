import { BaseEntity } from '../common/BaseEntity';
import { PackageSize } from './PackageSize';
import { PackageStatus } from './PackageStatus';

export class Package extends BaseEntity {
    private _status: PackageStatus;
    private _lockerId: string | null;
    private _storedAt: Date | null;
    private _retrievedAt: Date | null;

    constructor(
        id: string,
        public readonly trackingId: string,
        public readonly size: PackageSize,
        public readonly recipientId: string,
        status: PackageStatus,
        lockerId: string | null,
        storedAt: Date | null,
        retrievedAt: Date | null,
        createdAt: Date,
        updatedAt: Date,
    ) {
        super(id, createdAt, updatedAt);
        this._status = status;
        this._lockerId = lockerId;
        this._storedAt = storedAt;
        this._retrievedAt = retrievedAt;
    }

    get status(): PackageStatus {
        return this._status;
    }
    get lockerId(): string | null {
        return this._lockerId;
    }
    get storedAt(): Date | null {
        return this._storedAt;
    }
    get retrievedAt(): Date | null {
        return this._retrievedAt;
    }

    get isStored(): boolean {
        return this._status === PackageStatus.STORED;
    }

    get isRetrieved(): boolean {
        return this._status === PackageStatus.RETRIEVED;
    }

    assignToLocker(lockerId: string): void {
        this._lockerId = lockerId;
        this._storedAt = new Date();
        this._status = PackageStatus.STORED;
        this.updatedAt = new Date();
    }

    markRetrieved(): void {
        this._retrievedAt = new Date();
        this._lockerId = null;
        this._status = PackageStatus.RETRIEVED;
        this.updatedAt = new Date();
    }
}
