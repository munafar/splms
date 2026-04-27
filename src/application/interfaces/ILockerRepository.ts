import type { Locker } from '../../domain/entities/Locker';
import type { LockerSize } from '../../domain/enums/LockerSize';

export interface ILockerRepository {
    findById(id: string): Promise<Locker | null>;
    findAll(): Promise<Locker[]>;
    findAvailable(packageSize: LockerSize): Promise<Locker[]>;
    save(locker: Locker): Promise<Locker>;
    update(locker: Locker): Promise<Locker>;
    findAndOccupyLocker(packageSize: LockerSize): Promise<Locker | null>;
}
