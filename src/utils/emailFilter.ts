const FINANCE_KEYWORDS = [
  // bank transactions
  'debit', 'credit', 'debited', 'credited',
  'transaction', 'txn', 'transfer',
  'payment', 'paid',
  'upi', 'neft', 'rtgs', 'imps',
  'withdrawal', 'deposit',
  'bank alert', 'bank notification',
  'account alert', 'a/c',
  'balance',
  // invoices / billing
  'invoice', 'bill', 'receipt', 'order confirmation',
  'purchase order', 'proforma', 'quotation', 'quote',
];

export function isBankEmail(subject: string): boolean {
  const lower = subject.toLowerCase();
  return FINANCE_KEYWORDS.some((kw) => lower.includes(kw));
}

/**
 * Returns true if this email should enter the processing pipeline.
 * Passes through finance/invoice subject keywords OR any email with attachments.
 */
export function shouldProcessEmail(subject: string, attachmentCount: number): boolean {
  return isBankEmail(subject) || attachmentCount > 0;
}

/**
 * Gmail query — fetches unread inbox emails matching finance/invoice subjects
 * OR with attachments.
 */
export const GMAIL_FETCH_QUERY =
  'is:unread in:inbox (subject:debit OR subject:credit OR subject:transaction OR subject:txn OR subject:payment OR subject:transfer OR subject:UPI OR subject:NEFT OR subject:RTGS OR subject:IMPS OR subject:alert OR subject:bank OR subject:invoice OR subject:bill OR subject:receipt OR subject:order OR subject:quotation OR has:attachment)';
