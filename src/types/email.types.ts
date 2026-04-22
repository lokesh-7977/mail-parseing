// ─── DTOs ────────────────────────────────────────────────────────────────────

export interface CreateEmailDto {
  from: string;
  to: string;
  subject: string;
  body: string;
  attachments?: string[];
  erpData?: ERPExtractionResult | null;
  gmailMessageId?: string | null;
}

export interface EmailFilters {
  page?: number;
  limit?: number;
}

// ─── Domain ──────────────────────────────────────────────────────────────────

export interface ParsedAttachment {
  filename: string;
  contentType: string;
  content: Buffer;
}

export interface ParsedEmail {
  from: string;
  to: string;
  subject: string;
  body: string;
  attachments: ParsedAttachment[];
}

// ─── ERP / Finance AI Extraction ─────────────────────────────────────────────

export interface InvoiceData {
  type: 'invoice';
  vendor_name: string | null;
  invoice_number: string | null;
  invoice_date: string | null;   // YYYY-MM-DD
  due_date: string | null;       // YYYY-MM-DD
  total_amount: number | null;
  tax_amount: number | null;
  currency: string;
}

export interface BankTransactionData {
  type: 'bank_transaction';
  transaction_type: 'credit' | 'debit' | null;
  amount: number | null;
  transaction_date: string | null; // YYYY-MM-DD
  account_last4: string | null;
  reference_id: string | null;
  description: string | null;
}

export interface OtherData {
  type: 'other';
}

export type ERPExtractionResult = InvoiceData | BankTransactionData | OtherData;

// ─── Responses ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ParseAndStoreResult {
  email: {
    id: string;
    from: string;
    to: string;
    subject: string;
    body: string;
    attachments: string[];
    erpData: ERPExtractionResult | null;
    gmailMessageId: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
  erpData: ERPExtractionResult;
  draftId: string | null;
}

// ─── Errors ──────────────────────────────────────────────────────────────────

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}
