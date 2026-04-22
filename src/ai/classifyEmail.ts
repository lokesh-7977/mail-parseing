import { openai } from '../config/openai';
import { CLASSIFIER_SYSTEM, CLASSIFIER_EXAMPLES } from './prompts/classifier.prompt';

export type EmailType = 'invoice' | 'bank_transaction' | 'other';

const CLASSIFIER_BODY_CHAR_LIMIT = 8000;

export async function classifyEmail(subject: string, body: string): Promise<EmailType> {
  const truncatedBody = body.length > CLASSIFIER_BODY_CHAR_LIMIT
    ? body.slice(0, CLASSIFIER_BODY_CHAR_LIMIT) + '\n[truncated]'
    : body;
  const userContent = `Subject: ${subject}\n\nBody:\n${truncatedBody}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: CLASSIFIER_SYSTEM },
      ...CLASSIFIER_EXAMPLES,
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
  });

  const raw = response.choices[0]?.message?.content ?? '{}';

  try {
    const parsed = JSON.parse(raw) as { type: EmailType };
    return parsed.type ?? 'other';
  } catch {
    return 'other';
  }
}
