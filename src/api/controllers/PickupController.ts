import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod';
import type { RetrievePackageUseCase } from '../../application/useCases/RetrievePackageUseCase';

const pickupSchema = z.object({
    lockerId: z.string().min(1).trim(),
    pickupCode: z.string().min(1).trim(),
});

export class PickupController {
    constructor(private readonly retrievePackageUseCase: RetrievePackageUseCase) {}

    async pickup(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { lockerId, pickupCode } = pickupSchema.parse(req.body);

            const result = await this.retrievePackageUseCase.execute({
                lockerId,
                pickupCode,
            });

            res.status(StatusCodes.OK).json({
                success: true,
                data: {
                    message: 'Package retrieved successfully',
                    packageId: result.packageId,
                    lockerId: result.lockerId,
                    storageDays: result.storageDays,
                    storageCharge: result.storageCharge,
                },
            });
        } catch (err) {
            next(err);
        }
    }
}
