import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

export const CLASSIFIER_SYSTEM = `
You are an intelligent email processing agent for a finance automation system.
Classify incoming emails into exactly one of: "invoice", "bank_transaction", "other".

- "invoice"           — vendor billing, bill, purchase order, or payment request
- "bank_transaction"  — bank alert, debit/credit notification, UPI/NEFT/RTGS/IMPS alert
- "other"             — everything else

Return ONLY valid JSON: { "type": "invoice" | "bank_transaction" | "other" }
No explanation. No extra text.
`.trim();

export const CLASSIFIER_EXAMPLES: ChatCompletionMessageParam[] = [
  {
    role: 'user',
    content: 'Subject: INV-2024-001 from Acme Corp\n\nBody:\nPlease find attached invoice #INV-2024-001 for services rendered in March. Total: ₹45,000. Due by 15 April 2024.',
  },
  {
    role: 'assistant',
    content: '{"type":"invoice"}',
  },
  {
    role: 'user',
    content: 'Subject: Your HDFC Bank account has been debited\n\nBody:\nDear Customer, ₹1,200.00 has been debited from your account XX1234 on 01-Apr-2024 via UPI. Reference: UPI123456789.',
  },
  {
    role: 'assistant',
    content: '{"type":"bank_transaction"}',
  },
  {
    role: 'user',
    content: 'Subject: Team lunch this Friday\n\nBody:\nHey, we\'re planning a team lunch on Friday at 1pm. Let me know if you can make it.',
  },
  {
    role: 'assistant',
    content: '{"type":"other"}',
  },
  {
    role: 'user',
    content: 'Subject: Amount credited to your SBI account\n\nBody:\nAmount INR 50,000.00 credited to A/C XX5678 on 02-Apr-2024. Available Balance: INR 1,23,456.78. NEFT Ref: SBIN24092123456.',
  },
  {
    role: 'assistant',
    content: '{"type":"bank_transaction"}',
  },
];
