import { prisma } from '../config/prisma';
import { CreateEmailDto } from '../types/email.types';

// NOTE: `gmailMessageId` and `erpData` are new schema fields.
// Run `npx prisma generate` (with the server stopped) to update the
// generated client types and remove the `as any` casts below.

export const emailRepository = {
  async create(data: CreateEmailDto) {
    return prisma.email.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: {
        from: data.from,
        to: data.to,
        subject: data.subject,
        body: data.body,
        attachments: data.attachments ?? [],
        erpData: data.erpData != null
          ? JSON.parse(JSON.stringify(data.erpData))
          : undefined,
        gmailMessageId: data.gmailMessageId ?? undefined,
      } as any,
    });
  },

  async findAll(options: { skip?: number; take?: number } = {}) {
    return prisma.email.findMany({
      orderBy: { createdAt: 'desc' },
      skip: options.skip,
      take: options.take,
    });
  },

  async findById(id: string) {
    return prisma.email.findUnique({ where: { id } });
  },

  async findByGmailMessageId(gmailMessageId: string) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return prisma.email.findUnique({ where: { gmailMessageId } as any });
  },

  async delete(id: string) {
    return prisma.email.delete({ where: { id } });
  },

  async count() {
    return prisma.email.count();
  },
};
