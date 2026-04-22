import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../types/email.types';
import { env } from '../config/env';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Zod validation errors (if thrown directly instead of via validate middleware)
  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(400).json({ error: { message: 'Validation failed', details } });
    return;
  }

  // Known application errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        ...(err.details !== undefined && { details: err.details }),
      },
    });
    return;
  }

  // Unknown errors — log in non-production and return a safe message
  const message =
    err instanceof Error ? err.message : 'Internal Server Error';

  if (env.NODE_ENV !== 'production') {
    console.error('[Unhandled Error]', err);
  }

  res.status(500).json({
    error: {
      message: env.NODE_ENV === 'production' ? 'Internal Server Error' : message,
      ...(env.NODE_ENV !== 'production' &&
        err instanceof Error && { stack: err.stack }),
    },
  });
}
