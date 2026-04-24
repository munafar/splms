import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ZodError } from 'zod/v4';
import { DomainError } from '../../application/errors/DomainError';

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
    if (err instanceof ZodError) {
        res.status(StatusCodes.BAD_REQUEST).json({
            success: false,
            error: 'Validation error',
            details: err.issues.map((i) => ({
                field: i.path.join('.'),
                message: i.message
            }))
        });
        return;
    }

    if (err instanceof DomainError) {
        res.status(err.statusCode).json({
            success: false,
            error: err.message
        });
        return;
    }

    console.error('[Unhandled Error]', err);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: 'Internal server error'
    });
}
