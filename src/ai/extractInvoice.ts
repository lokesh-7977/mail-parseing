import { openai } from '../config/openai';
import { AppError } from '../types/email.types';
import { INVOICE_SYSTEM, INVOICE_EXAMPLES } from './prompts/invoice.prompt';
import type { InvoiceData } from '../types/email.types';

type InvoicePayload = Omit<InvoiceData, 'type'>;

export async function extractInvoice(
  subject: string,
  body: string,
  attachmentTexts: string[] = []
): Promise<InvoiceData> {
  const attachmentSection =
    attachmentTexts.length > 0
      ? '\n\n' + attachmentTexts.map((t, i) => `Attachment ${i + 1}:\n${t}`).join('\n\n')
      : '';

  const userContent = `Subject: ${subject}\n\nBody:\n${body}${attachmentSection}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: INVOICE_SYSTEM },
      ...INVOICE_EXAMPLES,
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
  });

  const raw = response.choices[0]?.message?.content ?? '{}';

  try {
    const data = JSON.parse(raw) as InvoicePayload;
    return { type: 'invoice', ...data };
  } catch {
    throw new AppError('AI returned malformed JSON for invoice extraction', 502, { raw });
  }
}
