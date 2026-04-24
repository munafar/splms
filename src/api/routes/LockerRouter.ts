import { Router } from 'express';
import type { LockerController } from '../controllers/LockerController';

export function createLockerRouter(lockerController: LockerController): Router {
    const router = Router();

    router.get('/', (req, res, next) => lockerController.getAll(req, res, next));
    router.get('/available', (req, res, next) => lockerController.getAvailable(req, res, next));
    router.get('/:id', (req, res, next) => lockerController.getById(req, res, next));

    return router;
}
