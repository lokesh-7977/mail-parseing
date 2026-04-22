import { openai } from '../config/openai';
import { AppError } from '../types/email.types';
import { BANK_TRANSACTION_SYSTEM, BANK_TRANSACTION_EXAMPLES } from './prompts/bankTransaction.prompt';
import type { BankTransactionData } from '../types/email.types';

type BankTransactionPayload = Omit<BankTransactionData, 'type'>;

export async function extractBankTransaction(
  subject: string,
  body: string,
  attachmentTexts: string[] = []
): Promise<BankTransactionData> {
  const attachmentSection =
    attachmentTexts.length > 0
      ? '\n\n' + attachmentTexts.map((t, i) => `Attachment ${i + 1}:\n${t}`).join('\n\n')
      : '';

  const userContent = `Subject: ${subject}\n\nBody:\n${body}${attachmentSection}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: BANK_TRANSACTION_SYSTEM },
      ...BANK_TRANSACTION_EXAMPLES,
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
  });

  const raw = response.choices[0]?.message?.content ?? '{}';

  try {
    const data = JSON.parse(raw) as BankTransactionPayload;
    return { type: 'bank_transaction', ...data };
  } catch {
    throw new AppError('AI returned malformed JSON for bank transaction extraction', 502, { raw });
  }
}
