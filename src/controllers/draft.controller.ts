import { Request, Response } from 'express';
import { draftService } from '../services/draft.service';
import type {
  DraftFiltersInput,
  DraftIdInput,
  UpdateDraftStatusInput,
} from '../validators/draft.validator';
import type { DraftType, DraftStatus } from '@prisma/client';

// GET /drafts
export async function getAllDrafts(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as DraftFiltersInput;
  const result = await draftService.getAllDrafts({
    type: query.type as DraftType | undefined,
    status: query.status as DraftStatus | undefined,
    page: query.page,
    limit: query.limit,
  });
  res.json(result);
}

// GET /drafts/:id
export async function getDraftById(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as DraftIdInput;
  const draft = await draftService.getDraftById(id);
  res.json(draft);
}

// PATCH /drafts/:id/status
export async function updateDraftStatus(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as DraftIdInput;
  const { status } = req.body as UpdateDraftStatusInput;
  const draft = await draftService.updateStatus(id, status as DraftStatus);
  res.json(draft);
}

// DELETE /drafts/:id
export async function deleteDraft(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as DraftIdInput;
  await draftService.deleteDraft(id);
  res.status(204).send();
}
