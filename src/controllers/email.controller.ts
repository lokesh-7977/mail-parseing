import { Request, Response } from 'express';
import { emailService } from '../services/email.service';
import { gmailService } from '../services/gmail.service';
import {
  CreateEmailInput,
  ParseEmailInput,
  PaginationInput,
  IdParamInput,
  GmailFetchInput,
} from '../validators/email.validator';

// POST /emails
export async function createEmail(req: Request, res: Response): Promise<void> {
  const body = req.body as CreateEmailInput;
  const email = await emailService.createEmail(body);
  res.status(201).json(email);
}

// GET /emails
export async function getAllEmails(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as PaginationInput;
  const result = await emailService.getAllEmails(query);
  res.json(result);
}

// GET /emails/:id
export async function getEmailById(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as IdParamInput;
  const email = await emailService.getEmailById(id);
  res.json(email);
}

// POST /emails/parse
export async function parseAndStore(req: Request, res: Response): Promise<void> {
  const { raw } = req.body as ParseEmailInput;
  const result = await emailService.parseAndStoreEmail(raw);
  res.status(201).json(result);
}

// DELETE /emails/:id
export async function deleteEmail(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as IdParamInput;
  await emailService.deleteEmail(id);
  res.status(204).send();
}

// GET /emails/gmail/fetch
export async function fetchFromGmail(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as GmailFetchInput;
  const emails = await gmailService.fetchLatestEmails(query.maxResults);
  res.json({ count: emails.length, emails });
}
