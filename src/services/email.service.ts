import { prisma } from '../config/prisma';
import { emailRepository } from '../repositories/email.repository';
import { parserService } from './parser.service';
import { aiService } from './ai.service';
import { gmailService } from './gmail.service';
import { draftService } from './draft.service';
import { shouldProcessEmail } from '../utils/emailFilter';
import {
  CreateEmailDto,
  EmailFilters,
  PaginatedResponse,
  ParseAndStoreResult,
  AppError,
} from '../types/email.types';
import { Email } from '@prisma/client';

export const emailService = {
  async createEmail(data: CreateEmailDto): Promise<Email> {
    return emailRepository.create(data);
  },

  async getAllEmails(filters: EmailFilters = {}): Promise<PaginatedResponse<Email>> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      emailRepository.findAll({ skip, take: limit }),
      emailRepository.count(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  async getEmailById(id: string): Promise<Email> {
    const email = await emailRepository.findById(id);
    if (!email) throw new AppError('Email not found', 404);
    return email;
  },

  async parseAndStoreEmail(rawEmail: Buffer | string): Promise<ParseAndStoreResult> {
    const parsed = await parserService.parseRawEmail(rawEmail);
    const attachmentTexts = await parserService.extractAttachmentTexts(parsed.attachments);
    const erpData = await aiService.extractFinanceData(
      parsed.subject,
      parsed.body,
      attachmentTexts
    );

    return prisma.$transaction(async (tx) => {
      const email = await tx.email.create({
        data: {
          from: parsed.from,
          to: parsed.to,
          subject: parsed.subject,
          body: parsed.body,
          attachments: parsed.attachments.map((a) => a.filename),
          erpData: JSON.parse(JSON.stringify(erpData)),
        },
      });

      let draft = null;
      if (erpData.type !== 'other') {
        draft = await tx.draft.create({
          data: {
            type: erpData.type as 'invoice' | 'bank_transaction',
            data: JSON.parse(JSON.stringify(erpData)),
            emailId: email.id,
          },
        });
      }

      return {
        email: email as ParseAndStoreResult['email'],
        erpData,
        draftId: draft?.id ?? null,
      };
    });
  },

  /**
   * Agent entry point — processes a single Gmail message.
   * Returns null without doing anything if already stored (dedup by gmailMessageId).
   */
  async processGmailMessage(gmailMessageId: string): Promise<ParseAndStoreResult | null> {
    const existing = await emailRepository.findByGmailMessageId(gmailMessageId);
    if (existing) return null;

    const rawEmail = await gmailService.getRawMessage(gmailMessageId);
    const parsed = await parserService.parseRawEmail(rawEmail);

    if (!shouldProcessEmail(parsed.subject, parsed.attachments.length)) return null;

    const attachmentTexts = await parserService.extractAttachmentTexts(parsed.attachments);
    const erpData = await aiService.extractFinanceData(
      parsed.subject,
      parsed.body,
      attachmentTexts
    );

    await gmailService.markAsRead(gmailMessageId);

    return prisma.$transaction(async (tx) => {
      const email = await tx.email.create({
        data: {
          from: parsed.from,
          to: parsed.to,
          subject: parsed.subject,
          body: parsed.body,
          attachments: parsed.attachments.map((a) => a.filename),
          erpData: JSON.parse(JSON.stringify(erpData)),
          gmailMessageId,
        },
      });

      let draft = null;
      if (erpData.type !== 'other') {
        draft = await tx.draft.create({
          data: {
            type: erpData.type as 'invoice' | 'bank_transaction',
            data: JSON.parse(JSON.stringify(erpData)),
            emailId: email.id,
          },
        });
      }

      return {
        email: email as ParseAndStoreResult['email'],
        erpData,
        draftId: draft?.id ?? null,
      };
    });
  },

  async deleteEmail(id: string): Promise<void> {
    await this.getEmailById(id); // throws 404 if not found
    await emailRepository.delete(id);
  },
};
