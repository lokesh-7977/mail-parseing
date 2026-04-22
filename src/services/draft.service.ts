import { draftRepository } from '../repositories/draft.repository';
import { AppError } from '../types/email.types';
import type { ERPExtractionResult } from '../types/email.types';
import type { DraftFilters, PaginatedDrafts } from '../types/draft.types';
import type { DraftType, DraftStatus } from '@prisma/client';

export const draftService = {
  async createFromErpData(emailId: string, erpData: ERPExtractionResult) {
    if (erpData.type === 'other') return null;

    return draftRepository.create({
      type: erpData.type as DraftType,
      data: erpData,
      emailId,
    });
  },

  async getAllDrafts(filters: DraftFilters = {}): Promise<PaginatedDrafts> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      draftRepository.findAll({
        type: filters.type,
        status: filters.status,
        skip,
        take: limit,
      }),
      draftRepository.count({ type: filters.type, status: filters.status }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getDraftById(id: string) {
    const draft = await draftRepository.findById(id);
    if (!draft) throw new AppError('Draft not found', 404);
    return draft;
  },

  async updateStatus(id: string, status: DraftStatus) {
    await this.getDraftById(id);
    return draftRepository.updateStatus(id, status);
  },

  async deleteDraft(id: string) {
    await this.getDraftById(id);
    return draftRepository.delete(id);
  },
};
