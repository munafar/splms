import { prisma } from '../db/prisma/client';

import { LockerRepositoryPrisma } from '../repositories/LockerRepositoryPrisma';
import { PackageRepositoryPrisma } from '../repositories/PackageRepositoryPrisma';
import { PickupRepositoryPrisma } from '../repositories/PickupRepositoryPrisma';

import { TieredPricingPolicy } from '../../application/calculateCharges/PricingPolicy';
import { CalculateChargesService } from '../../application/services/CalculateChargesService';

import { StorePackageUseCase } from '../../application/useCases/StorePackageUseCase';
import { RetrievePackageUseCase } from '../../application/useCases/RetrievePackageUseCase';

import { LockerController } from '../../api/controllers/LockerController';
import { PackageController } from '../../api/controllers/PackageController';
import { PickupController } from '../../api/controllers/PickupController';

import { createRouter } from '../../api/routes';
import { env } from '../config/env';

const lockerRepository = new LockerRepositoryPrisma(prisma);
const packageRepository = new PackageRepositoryPrisma(prisma);
const pickupRepository = new PickupRepositoryPrisma(prisma);

const pricingPolicy = new TieredPricingPolicy({
    baseRatePerDay: env.storage.baseRatePerDay,
    tier1Days: env.storage.tier1Days,
    tier2Days: env.storage.tier2Days
});
const calculateChargesService = new CalculateChargesService(pricingPolicy);

const storePackageUseCase = new StorePackageUseCase(
    lockerRepository,
    packageRepository,
    pickupRepository
);
const retrievePackageUseCase = new RetrievePackageUseCase(
    lockerRepository,
    packageRepository,
    pickupRepository,
    calculateChargesService
);

export const lockerController = new LockerController(lockerRepository);
export const packageController = new PackageController(storePackageUseCase);
export const pickupController = new PickupController(retrievePackageUseCase);

export const router = createRouter(lockerController, packageController, pickupController);
