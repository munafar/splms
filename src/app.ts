import express from 'express';
import { createRouter } from './api/routes';
import { errorHandler } from './api/middlewares/errorHandler';
import { requestLogger } from './api/middlewares/requestLogger';
import {
    lockerController,
    packageController,
    pickupController,
} from './infrastructure/di/container';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use('/api', createRouter(lockerController, packageController, pickupController));

app.use(errorHandler);

export default app;
