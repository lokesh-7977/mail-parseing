import { createGmailClient } from '../config/gmail';
import { parserService } from './parser.service';
import { ParsedEmail } from '../types/email.types';
import { GMAIL_FETCH_QUERY } from '../utils/emailFilter';

export const gmailService = {
  /** Returns Gmail message IDs for unread inbox emails. */
  async listUnreadMessageIds(maxResults = 50): Promise<string[]> {
    const gmail = createGmailClient();
    const res = await gmail.users.messages.list({
      userId: 'me',
      maxResults,
      q: GMAIL_FETCH_QUERY,
    });
    return (res.data.messages ?? []).map((m) => m.id!);
  },

  /** Fetches a raw RFC-822 message buffer by its Gmail message ID. */
  async getRawMessage(messageId: string): Promise<Buffer> {
    const gmail = createGmailClient();
    const res = await gmail.users.messages.get({
      userId: 'me',
      id: messageId,
      format: 'raw',
    });
    return Buffer.from(res.data.raw!, 'base64url');
  },

  /** Removes the UNREAD label so the agent doesn't reprocess this message. */
  async markAsRead(messageId: string): Promise<void> {
    const gmail = createGmailClient();
    await gmail.users.messages.modify({
      userId: 'me',
      id: messageId,
      requestBody: { removeLabelIds: ['UNREAD'] },
    });
  },

  /** Manual endpoint helper — fetches and parses the N most recent emails. */
  async fetchLatestEmails(maxResults = 10): Promise<ParsedEmail[]> {
    const gmail = createGmailClient();
    const listRes = await gmail.users.messages.list({ userId: 'me', maxResults });
    const messages = listRes.data.messages ?? [];

    return Promise.all(
      messages.map(async (msg) => {
        const raw = await this.getRawMessage(msg.id!);
        return parserService.parseRawEmail(raw);
      })
    );
  },
};
