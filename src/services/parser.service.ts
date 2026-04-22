import { simpleParser } from 'mailparser';

function stripHtml(html: string): string {
  return html
    .replace(/data:[^;]+;base64,[^"'\s]*/g, '') // strip base64 data URIs
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require('pdf-parse') as (buffer: Buffer) => Promise<{ text: string }>;
import { ParsedEmail, ParsedAttachment } from '../types/email.types';
import { ocrImage, ocrPdf, MIN_PDF_TEXT_LENGTH } from '../ai/ocrAttachment';

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/tiff',
  'image/bmp',
  'image/webp',
  'image/gif',
]);

export const parserService = {
  async parseRawEmail(rawEmail: Buffer | string): Promise<ParsedEmail> {
    const parsed = await simpleParser(rawEmail);

    const attachments: ParsedAttachment[] = (parsed.attachments ?? []).map((att) => ({
      filename: att.filename ?? 'unknown',
      contentType: att.contentType,
      content: att.content,
    }));

    const to = Array.isArray(parsed.to)
      ? parsed.to.map((a) => a.text).join(', ')
      : (parsed.to?.text ?? '');

    return {
      from: parsed.from?.text ?? '',
      to,
      subject: parsed.subject ?? '',
      body: parsed.text ?? (typeof parsed.html === 'string' ? stripHtml(parsed.html) : '') ?? '',
      attachments,
    };
  },

  async extractTextFromPdf(buffer: Buffer): Promise<string> {
    const result = await pdfParse(buffer);
    const text = result.text.trim();

    if (text.length >= MIN_PDF_TEXT_LENGTH) {
      return text;
    }

    // Sparse text → scanned/image-based PDF → fall back to OCR
    console.log('[parser] PDF text too sparse, falling back to OCR');
    return ocrPdf(buffer);
  },

  async extractTextFromImage(buffer: Buffer): Promise<string> {
    return ocrImage(buffer);
  },

  async extractAttachmentTexts(attachments: ParsedAttachment[]): Promise<string[]> {
    const supported = attachments.filter(
      (att) => att.contentType === 'application/pdf' || IMAGE_MIME_TYPES.has(att.contentType)
    );

    return Promise.all(
      supported.map((att) =>
        IMAGE_MIME_TYPES.has(att.contentType)
          ? this.extractTextFromImage(att.content)
          : this.extractTextFromPdf(att.content)
      )
    );
  },
};
