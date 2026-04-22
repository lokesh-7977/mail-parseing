import { Request, Response } from 'express';
import { healthService } from '../services/health.service';

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const report = await healthService.check();
  const statusCode = report.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(report);
}
