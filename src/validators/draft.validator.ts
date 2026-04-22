import { z } from 'zod';

export const draftFiltersSchema = z.object({
  type: z.enum(['invoice', 'bank_transaction']).optional(),
  status: z.enum(['pending', 'pushed', 'failed']).optional(),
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

export const draftIdSchema = z.object({
  id: z.string().min(1, 'ID is required'),
});

export const updateDraftStatusSchema = z.object({
  status: z.enum(['pending', 'pushed', 'failed']),
});

export type DraftFiltersInput = z.infer<typeof draftFiltersSchema>;
export type DraftIdInput = z.infer<typeof draftIdSchema>;
export type UpdateDraftStatusInput = z.infer<typeof updateDraftStatusSchema>;
