import { Router } from 'express';
import type { LockerController } from '../controllers/LockerController';
import type { PackageController } from '../controllers/PackageController';
import type { PickupController } from '../controllers/PickupController';

export function createRouter(
    lockerController: LockerController,
    packageController: PackageController,
    pickupController: PickupController,
): Router {
    const router = Router();

    router.get('/health', (_req, res) => {
        res.json({ success: true, data: { status: 'ok' } });
    });

    router.post('/lockers', lockerController.createLocker);
    router.get('/lockers', lockerController.listLockers);

    router.post('/packages', packageController.storePackage);

    router.post('/pickups', pickupController.retrievePackage);

    return router;
}
