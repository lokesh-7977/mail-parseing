import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getHealth } from '../controllers/health.controller';

const router = Router();

// GET /health
router.get('/', asyncHandler(getHealth));

export default router;
