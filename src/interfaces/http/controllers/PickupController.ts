import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod/v4';
import type { RetrievePackageUseCase } from '../../../application/retrievePackage/RetrievePackageUseCase';

const retrievePackageSchema = z.object({
    lockerId: z.string().uuid(),
    pickupCode: z.string().min(1).trim(),
});

export class PickupController {
    constructor(private readonly retrievePackageUseCase: RetrievePackageUseCase) {}

    retrievePackage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const body = retrievePackageSchema.parse(req.body);
            const result = await this.retrievePackageUseCase.execute(body);

            res.status(StatusCodes.OK).json({
                success: true,
                data: result,
            });
        } catch (err) {
            next(err);
        }
    };
}
