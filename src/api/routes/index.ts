import { Router } from 'express';
import type { LockerController } from '../controllers/LockerController';
import type { PackageController } from '../controllers/PackageController';
import type { PickupController } from '../controllers/PickupController';

export function createRouter(
    lockerController: LockerController,
    packageController: PackageController,
    pickupController: PickupController
): Router {
    const router = Router();

    router.get('/health', (_req, res) => {
        res.json({ success: true, data: { status: 'ok' } });
    });

    router.get('/lockers', (req, res, next) => lockerController.getAll(req, res, next));
    router.get('/lockers/available', (req, res, next) =>
        lockerController.getAvailable(req, res, next)
    );
    router.get('/lockers/:id', (req, res, next) => lockerController.getById(req, res, next));

    router.post('/packages', (req, res, next) => packageController.create(req, res, next));

    router.post('/pickups', (req, res, next) => pickupController.pickup(req, res, next));

    return router;
}
