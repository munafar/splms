import { Router } from 'express';
import type { PickupController } from '../controllers/PickupController';

export function createPickupRouter(pickupController: PickupController): Router {
    const router = Router();

    router.post('/', (req, res, next) => {
        pickupController.pickup(req, res, next);
    });

    return router;
}
