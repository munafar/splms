import type { Locker } from './Locker';
import type { LockerSize } from './LockerSize';

export interface LockerRepository {
    findById(id: string): Promise<Locker | null>;
    findAll(): Promise<Locker[]>;
    findAvailable(packageSize: LockerSize): Promise<Locker[]>;
    save(locker: Locker): Promise<Locker>;
    update(locker: Locker): Promise<Locker>;
}
