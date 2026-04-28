import express from 'express';
import { createRouter } from '../../../src/api/routes';
import { errorHandler } from '../../../src/api/middlewares/errorHandler';
import type { LockerController } from '../../../src/api/controllers/LockerController';
import type { PackageController } from '../../../src/api/controllers/PackageController';
import type { PickupController } from '../../../src/api/controllers/PickupController';

export function createTestApp(
    lockerController: LockerController,
    packageController: PackageController,
    pickupController: PickupController
): express.Application {
    const app = express();

    app.use(express.json());

    app.use('/api', createRouter(lockerController, packageController, pickupController));

    app.use(errorHandler);

    return app;
}
