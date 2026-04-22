import { prisma } from '../config/prisma';
import type { DraftStatus, DraftType } from '@prisma/client';
import type { CreateDraftDto } from '../types/draft.types';

export const draftRepository = {
  async create(dto: CreateDraftDto) {
    return prisma.draft.create({
      data: {
        type: dto.type,
        data: JSON.parse(JSON.stringify(dto.data)),
        emailId: dto.emailId,
      },
      include: { email: true },
    });
  },

  async findAll(options: {
    type?: DraftType;
    status?: DraftStatus;
    skip?: number;
    take?: number;
  } = {}) {
    const where = {
      ...(options.type ? { type: options.type } : {}),
      ...(options.status ? { status: options.status } : {}),
    };
    return prisma.draft.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: options.skip,
      take: options.take,
      include: { email: true },
    });
  },

  async findById(id: string) {
    return prisma.draft.findUnique({ where: { id }, include: { email: true } });
  },

  async findByEmailId(emailId: string) {
    return prisma.draft.findUnique({ where: { emailId }, include: { email: true } });
  },

  async updateStatus(id: string, status: DraftStatus) {
    return prisma.draft.update({ where: { id }, data: { status } });
  },

  async delete(id: string) {
    return prisma.draft.delete({ where: { id } });
  },

  async count(options: { type?: DraftType; status?: DraftStatus } = {}) {
    return prisma.draft.count({
      where: {
        ...(options.type ? { type: options.type } : {}),
        ...(options.status ? { status: options.status } : {}),
      },
    });
  },
};
