import { z } from 'zod';

// ─── Request Body Schemas ────────────────────────────────────────────────────

export const createEmailSchema = z.object({
  from: z.string().email('Invalid "from" email address'),
  to: z.string().email('Invalid "to" email address'),
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().min(1, 'Body is required'),
  attachments: z.array(z.string()).optional(),
});

export const parseEmailSchema = z.object({
  raw: z.string().min(1, 'Raw email content is required'),
});

// ─── Query Param Schemas ─────────────────────────────────────────────────────

export const paginationSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((v) => (v ? parseInt(v, 10) : 1))
    .pipe(z.number().int().positive()),
  limit: z
    .string()
    .optional()
    .transform((v) => (v ? parseInt(v, 10) : 20))
    .pipe(z.number().int().positive().max(100)),
});

export const idParamSchema = z.object({
  id: z.string().min(1, 'ID is required'),
});

export const gmailFetchSchema = z.object({
  maxResults: z
    .string()
    .optional()
    .transform((v) => (v ? parseInt(v, 10) : 10))
    .pipe(z.number().int().positive().max(50)),
});

// ─── Inferred Types ──────────────────────────────────────────────────────────

export type CreateEmailInput = z.infer<typeof createEmailSchema>;
export type ParseEmailInput = z.infer<typeof parseEmailSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type IdParamInput = z.infer<typeof idParamSchema>;
export type GmailFetchInput = z.infer<typeof gmailFetchSchema>;
