import { classifyEmail, extractInvoice, extractBankTransaction } from '../ai';
import type { ERPExtractionResult } from '../types/email.types';

export const aiService = {
  async extractFinanceData(
    subject: string,
    body: string,
    attachmentTexts: string[] = []
  ): Promise<ERPExtractionResult> {
    const type = await classifyEmail(subject, body);

    if (type === 'invoice') {
      return extractInvoice(subject, body, attachmentTexts);
    }

    if (type === 'bank_transaction') {
      return extractBankTransaction(subject, body, attachmentTexts);
    }

    return { type: 'other' };
  },
};
