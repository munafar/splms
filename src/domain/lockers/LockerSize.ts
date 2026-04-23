export enum LockerSize {
    SMALL = 'SMALL',
    MEDIUM = 'MEDIUM',
    LARGE = 'LARGE',
}

const SIZE_RANK: Record<LockerSize, number> = {
    [LockerSize.SMALL]: 1,
    [LockerSize.MEDIUM]: 2,
    [LockerSize.LARGE]: 3,
};

export function getRank(size: LockerSize): number {
    return SIZE_RANK[size];
}

export function lockerFitsPackage(lockerSize: LockerSize, packageSize: LockerSize): boolean {
    return getRank(lockerSize) >= getRank(packageSize);
}
