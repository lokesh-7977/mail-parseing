import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

export const BANK_TRANSACTION_SYSTEM = `
You are an intelligent email processing agent for a finance automation system.
Extract structured bank transaction data from email content.

Fields to extract:
- transaction_type  ("credit" | "debit" | null)
- amount            (number | null  — no currency symbols)
- transaction_date  (YYYY-MM-DD | null)
- account_last4     (string | null  — last 4 digits of account)
- reference_id      (string | null  — UPI ref, NEFT ref, txn ID, etc.)
- description       (string | null  — merchant name or transfer description)

Return ONLY valid JSON matching this shape:
{
  "transaction_type": "credit" | "debit" | null,
  "amount": 0,
  "transaction_date": "...",
  "account_last4": "...",
  "reference_id": "...",
  "description": "..."
}

Rules:
- Return ONLY valid JSON — no explanation, no extra text.
- Missing fields → null.
- Normalize dates to YYYY-MM-DD.
- Normalize amounts to plain numbers (strip ₹, $, commas).
- Be tolerant to messy, unstructured, or partial content.
`.trim();

export const BANK_TRANSACTION_EXAMPLES: ChatCompletionMessageParam[] = [
  {
    role: 'user',
    content: `Subject: Your HDFC Bank account has been debited

Body:
Dear Customer,
₹2,500.00 has been debited from your account XX1234 on 03-Apr-2024 at 14:32 via UPI.
Merchant: Swiggy
UPI Ref No: UPI240403567891
Available Balance: ₹45,200.00`,
  },
  {
    role: 'assistant',
    content: JSON.stringify({
      transaction_type: 'debit',
      amount: 2500,
      transaction_date: '2024-04-03',
      account_last4: '1234',
      reference_id: 'UPI240403567891',
      description: 'Swiggy',
    }),
  },
  {
    role: 'user',
    content: `Subject: Amount credited to your SBI account

Body:
Amount INR 1,00,000.00 credited to A/C XX5678 on 01-Apr-2024.
NEFT Ref: SBIN24091234567
Remitter: Rajesh Kumar
Balance: INR 2,50,000.00`,
  },
  {
    role: 'assistant',
    content: JSON.stringify({
      transaction_type: 'credit',
      amount: 100000,
      transaction_date: '2024-04-01',
      account_last4: '5678',
      reference_id: 'SBIN24091234567',
      description: 'Rajesh Kumar',
    }),
  },
  {
    role: 'user',
    content: `Subject: ICICI Bank - Transaction Alert

Body:
Your A/c XX9012 is debited for Rs 499.00 on 02-Apr-24. Info: NETFLIX SUBSCRIPTION. Avl Bal: Rs 12,340.56`,
  },
  {
    role: 'assistant',
    content: JSON.stringify({
      transaction_type: 'debit',
      amount: 499,
      transaction_date: '2024-04-02',
      account_last4: '9012',
      reference_id: null,
      description: 'NETFLIX SUBSCRIPTION',
    }),
  },
];
