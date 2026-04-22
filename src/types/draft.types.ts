import type { Draft, DraftType, DraftStatus } from '@prisma/client';
import type { ERPExtractionResult } from './email.types';

export type { Draft, DraftType, DraftStatus };

export interface CreateDraftDto {
  type: DraftType;
  data: ERPExtractionResult;
  emailId: string;
}

export interface DraftFilters {
  type?: DraftType;
  status?: DraftStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedDrafts {
  data: Draft[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
