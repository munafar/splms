import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import type { ILockerRepository } from '../../application/interfaces/ILockerRepository';
import { LockerSize } from '../../domain/enums/LockerSize';
import { LockerNotFoundError } from '../../application/errors/DomainError';

export class LockerController {
    constructor(private readonly lockerRepository: ILockerRepository) {}

    async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const lockers = await this.lockerRepository.findAll();
            res.status(StatusCodes.OK).json({ success: true, data: lockers });
        } catch (error) {
            next(error);
        }
    }

    async getAvailable(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { size } = req.query;

            if (!size || !Object.values(LockerSize).includes(size as LockerSize)) {
                res.status(StatusCodes.BAD_REQUEST).json({
                    success: false,
                    error: `size query param is required. Valid values: ${Object.values(LockerSize).join(', ')}`
                });
                return;
            }

            const lockers = await this.lockerRepository.findAvailable(size as LockerSize);
            res.status(StatusCodes.OK).json({ success: true, data: lockers });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = req.params.id as string;
            const locker = await this.lockerRepository.findById(id);
            if (!locker) throw new LockerNotFoundError(id);
            res.status(StatusCodes.OK).json({ success: true, data: locker });
        } catch (error) {
            next(error);
        }
    }
}
