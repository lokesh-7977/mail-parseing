import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

export const INVOICE_SYSTEM = `
You are an intelligent email processing agent for a finance automation system.
Extract structured invoice data from email content (body + any attachments).

Fields to extract:
- vendor_name     (string | null)
- invoice_number  (string | null)
- invoice_date    (YYYY-MM-DD | null)
- due_date        (YYYY-MM-DD | null)
- total_amount    (number | null  — no currency symbols)
- tax_amount      (number | null  — no currency symbols)
- currency        (string, default "INR" if not specified)

Return ONLY valid JSON matching this shape:
{
  "vendor_name": "...",
  "invoice_number": "...",
  "invoice_date": "...",
  "due_date": "...",
  "total_amount": 0,
  "tax_amount": 0,
  "currency": "INR"
}

Rules:
- Return ONLY valid JSON — no explanation, no extra text.
- Missing fields → null.
- Normalize dates to YYYY-MM-DD.
- Normalize amounts to plain numbers (strip ₹, $, commas).
- Be tolerant to messy, unstructured, or partial content.
`.trim();

export const INVOICE_EXAMPLES: ChatCompletionMessageParam[] = [
  {
    role: 'user',
    content: `Subject: Invoice #INV-2024-042 from TechSupplies Ltd

Body:
Dear Sir/Madam,

Please find the invoice details below:
Vendor: TechSupplies Ltd
Invoice No: INV-2024-042
Invoice Date: 05-Mar-2024
Due Date: 20-Mar-2024
Subtotal: ₹38,000
GST (18%): ₹6,840
Total: ₹44,840`,
  },
  {
    role: 'assistant',
    content: JSON.stringify({
      vendor_name: 'TechSupplies Ltd',
      invoice_number: 'INV-2024-042',
      invoice_date: '2024-03-05',
      due_date: '2024-03-20',
      total_amount: 44840,
      tax_amount: 6840,
      currency: 'INR',
    }),
  },
  {
    role: 'user',
    content: `Subject: Bill from CloudHost Pro

Body:
Hi,
Your monthly hosting bill is attached. Amount due: $120. No tax applicable. Please pay by April 30.
We don't have an invoice number for this cycle.`,
  },
  {
    role: 'assistant',
    content: JSON.stringify({
      vendor_name: 'CloudHost Pro',
      invoice_number: null,
      invoice_date: null,
      due_date: '2024-04-30',
      total_amount: 120,
      tax_amount: null,
      currency: 'USD',
    }),
  },
];
