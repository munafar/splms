import { Router } from 'express';
import type { LockerController } from '../controllers/LockerController';
import type { PackageController } from '../controllers/PackageController';
import type { PickupController } from '../controllers/PickupController';
import { createLockerRouter } from './LockerRouter';
import { createPackageRouter } from './PackageRouter';
import { createPickupRouter } from './PickupRouter';

export function createRouter(
    lockerController: LockerController,
    packageController: PackageController,
    pickupController: PickupController
): Router {
    const router = Router();

    router.get('/health', (_req, res) => {
        res.json({ success: true, data: { status: 'ok' } });
    });

    router.use('/lockers', createLockerRouter(lockerController));
    router.use('/packages', createPackageRouter(packageController));
    router.use('/pickups', createPickupRouter(pickupController));

    return router;
}
