import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../utils/validate';
import {
  draftFiltersSchema,
  draftIdSchema,
  updateDraftStatusSchema,
} from '../validators/draft.validator';
import * as draftController from '../controllers/draft.controller';

const router = Router();

// GET    /drafts               — list with optional ?type=invoice|bank_transaction&status=pending|pushed|failed
router.get(
  '/',
  validate(draftFiltersSchema, 'query'),
  asyncHandler(draftController.getAllDrafts)
);

// GET    /drafts/:id
router.get(
  '/:id',
  validate(draftIdSchema, 'params'),
  asyncHandler(draftController.getDraftById)
);

// PATCH  /drafts/:id/status    — update status (pending → pushed after ERP push)
router.patch(
  '/:id/status',
  validate(draftIdSchema, 'params'),
  validate(updateDraftStatusSchema, 'body'),
  asyncHandler(draftController.updateDraftStatus)
);

// DELETE /drafts/:id
router.delete(
  '/:id',
  validate(draftIdSchema, 'params'),
  asyncHandler(draftController.deleteDraft)
);

export default router;
