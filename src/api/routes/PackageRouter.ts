import { Router } from 'express';
import type { PackageController } from '../controllers/PackageController';

export function createPackageRouter(packageController: PackageController): Router {
    const router = Router();

    router.post('/', (req, res, next) => packageController.create(req, res, next));

    return router;
}
