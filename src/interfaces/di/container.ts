import { prisma } from '../../infrastructure/db/prisma/client';
import { env } from '../../infrastructure/config/env';

import { LockerRepositoryPrisma } from '../../infrastructure/repositories/LockerRepositoryPrisma';
import { PackageRepositoryPrisma } from '../../infrastructure/repositories/PackageRepositoryPrisma';
import { PickupRepositoryPrisma } from '../../infrastructure/repositories/PickupRepositoryPrisma';

import { TieredPricingPolicy } from '../../application/calculateCharges/PricingPolicy';
import { CalculateChargesService } from '../../application/calculateCharges/CalculateChargesService';
import { StorePackageUseCase } from '../../application/storePackage/StorePackageUseCase';
import { RetrievePackageUseCase } from '../../application/retrievePackage/RetrievePackageUseCase';

import { LockerController } from '../http/controllers/LockerController';
import { PackageController } from '../http/controllers/PackageController';
import { PickupController } from '../http/controllers/PickupController';

const lockerRepository = new LockerRepositoryPrisma(prisma);
const packageRepository = new PackageRepositoryPrisma(prisma);
const pickupRepository = new PickupRepositoryPrisma(prisma);

const pricingPolicy = new TieredPricingPolicy({
    baseRatePerDay: env.storage.baseRatePerDay,
    tier1Days: env.storage.tier1Days,
    tier2Days: env.storage.tier2Days,
});
const chargesService = new CalculateChargesService(pricingPolicy);

const storePackageUseCase = new StorePackageUseCase(
    lockerRepository,
    packageRepository,
    pickupRepository,
);
const retrievePackageUseCase = new RetrievePackageUseCase(
    lockerRepository,
    packageRepository,
    pickupRepository,
    chargesService,
);

export const lockerController = new LockerController(lockerRepository);
export const packageController = new PackageController(storePackageUseCase);
export const pickupController = new PickupController(retrievePackageUseCase);
