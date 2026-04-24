import express from 'express';
import { lockerRouter } from '../../src/interfaces/http/routes/LockerRouter';
import { packageRouter } from '../../../src/api/routes/PackageRouter';
import { pickupRouter } from '../../../src/api/routes/PickupRouter';
import { errorHandler } from '../../../src/interfaces/http/middleware/errorHandler';

export function createTestApp(): express.Application {
    const app = express();
    app.use(express.json());

    app.use('/api/lockers', lockerRouter);
    app.use('/api/packages', packageRouter);
    app.use('/api/pickups', pickupRouter);

    app.use(errorHandler);
    return app;
}
