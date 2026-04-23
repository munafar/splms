export class DomainError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number,
    ) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class LockerNotFoundError extends DomainError {
    constructor(id: string) {
        super(`Locker with id "${id}" not found`, 404);
    }
}

export class NoLockerAvailableError extends DomainError {
    constructor(packageSize: string) {
        super(`No available locker for package size: ${packageSize}`, 422);
    }
}

export class PackageNotFoundError extends DomainError {
    constructor(id: string) {
        super(`Package with id "${id}" not found`, 404);
    }
}

export class PackageAlreadyStoredError extends DomainError {
    constructor(trackingId: string) {
        super(`Package "${trackingId}" is already stored in a locker`, 409);
    }
}

export class InvalidPickupError extends DomainError {
    constructor() {
        super('Invalid locker ID or pickup code', 401);
    }
}

export class PackageAlreadyRetrievedError extends DomainError {
    constructor() {
        super('Package has already been retrieved', 409);
    }
}
