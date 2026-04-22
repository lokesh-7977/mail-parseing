import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../utils/validate';
import {
  createEmailSchema,
  parseEmailSchema,
  paginationSchema,
  idParamSchema,
  gmailFetchSchema,
} from '../validators/email.validator';
import * as emailController from '../controllers/email.controller';

const router = Router();

// ─── Static routes first (before /:id to avoid param conflicts) ──────────────

// POST   /emails/parse         — parse a raw email + AI extraction
router.post(
  '/parse',
  validate(parseEmailSchema, 'body'),
  asyncHandler(emailController.parseAndStore)
);

// GET    /emails/gmail/fetch   — pull from Gmail API
router.get(
  '/gmail/fetch',
  validate(gmailFetchSchema, 'query'),
  asyncHandler(emailController.fetchFromGmail)
);

// ─── CRUD routes ──────────────────────────────────────────────────────────────

// POST   /emails
router.post(
  '/',
  validate(createEmailSchema, 'body'),
  asyncHandler(emailController.createEmail)
);

// GET    /emails
router.get(
  '/',
  validate(paginationSchema, 'query'),
  asyncHandler(emailController.getAllEmails)
);

// GET    /emails/:id
router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(emailController.getEmailById)
);

// DELETE /emails/:id
router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(emailController.deleteEmail)
);

export default router;
