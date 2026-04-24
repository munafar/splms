import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod/v4';
import { PackageSize } from '../../../domain/packages/PackageSize';
import type { StorePackageUseCase } from '../../../application/storePackage/StorePackageUseCase';

const storePackageSchema = z.object({
    trackingId: z.string().min(1).max(100).trim(),
    size: z.enum(['SMALL', 'MEDIUM', 'LARGE']),
    recipientId: z.string().min(1).max(100).trim(),
});

export class PackageController {
    constructor(private readonly storePackageUseCase: StorePackageUseCase) {}

    storePackage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const body = storePackageSchema.parse(req.body);
            const result = await this.storePackageUseCase.execute({
                trackingId: body.trackingId,
                size: body.size as PackageSize,
                recipientId: body.recipientId,
            });

            res.status(StatusCodes.CREATED).json({
                success: true,
                data: result,
            });
        } catch (err) {
            next(err);
        }
    };
}
