import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod/v4';
import { LockerSize } from '../../../domain/lockers/LockerSize';
import type { LockerRepository } from '../../../domain/lockers/LockerRepository';
import { Locker } from '../../../domain/lockers/Locker';
import { LockerStatus } from '../../../domain/lockers/LockerStatus';
import { v4 as uuidv4 } from 'uuid';

const createLockerSchema = z.object({
    name: z.string().min(1).max(50).trim(),
    size: z.enum(['SMALL', 'MEDIUM', 'LARGE']),
});

export class LockerController {
    constructor(private readonly lockerRepository: LockerRepository) {}

    createLocker = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const body = createLockerSchema.parse(req.body);
            const now = new Date();

            const locker = new Locker(
                uuidv4(),
                body.name,
                body.size as LockerSize,
                LockerStatus.AVAILABLE,
                now,
                now,
            );

            const saved = await this.lockerRepository.save(locker);

            res.status(StatusCodes.CREATED).json({
                success: true,
                data: {
                    id: saved.Id,
                    name: saved.Name,
                    size: saved.Size,
                    status: saved.Status,
                    createdAt: saved.CreatedAt,
                },
            });
        } catch (err) {
            next(err);
        }
    };

    listLockers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const lockers = await this.lockerRepository.findAll();

            res.status(StatusCodes.OK).json({
                success: true,
                data: lockers.map((l) => ({
                    id: l.Id,
                    name: l.Name,
                    size: l.Size,
                    status: l.Status,
                })),
            });
        } catch (err) {
            next(err);
        }
    };
}
