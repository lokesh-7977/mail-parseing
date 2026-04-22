import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../types/email.types';

type ValidateTarget = 'body' | 'query' | 'params';

/**
 * Returns an Express middleware that validates req[target] against the given
 * Zod schema. On success it replaces req[target] with the parsed (coerced)
 * value. On failure it passes a 400 AppError to next().
 */
export const validate =
  (schema: ZodSchema, target: ValidateTarget = 'body') =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = (result.error as ZodError).errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return next(new AppError('Validation failed', 400, details));
    }
    // Express 5 makes req.query a read-only getter — defineProperty overrides it
    Object.defineProperty(req, target, { value: result.data, writable: true, configurable: true });
    next();
  };
