import { gmailService } from '../services/gmail.service';
import { emailService } from '../services/email.service';
import { env } from '../config/env';

const log = (msg: string) => console.log(`[email-agent] ${new Date().toISOString()} — ${msg}`);
const err = (msg: string, e: unknown) => console.error(`[email-agent] ${msg}`, e);

export const emailAgent = {
  async tick(): Promise<void> {
    let messageIds: string[];

    try {
      messageIds = await gmailService.listUnreadMessageIds(env.AGENT_MAX_EMAILS_PER_POLL);
    } catch (e) {
      err('Failed to list Gmail messages', e);
      return;
    }

    if (messageIds.length === 0) {
      log('No new emails.');
      return;
    }

    log(`Found ${messageIds.length} unread message(s). Processing…`);

    let processed = 0;
    let skipped = 0;

    for (const id of messageIds) {
      try {
        const result = await emailService.processGmailMessage(id);

        if (result === null) {
          skipped++;
          continue;
        }

        processed++;
        log(`Processed [${id}] — type: ${result.erpData.type} | subject: "${result.email.subject}"`);
      } catch (e) {
        err(`Failed to process message [${id}]`, e);
        // continue with the next message instead of crashing the whole tick
      }
    }

    log(`Done — processed: ${processed}, skipped (not bank / already stored): ${skipped}`);
  },

  start(): void {
    if (!env.AGENT_ENABLED) {
      log('Agent disabled (AGENT_ENABLED is not "true"). Set it in .env to start.');
      return;
    }

    log(`Starting — polling every ${env.AGENT_POLL_INTERVAL_MS / 1000}s`);

    // Run immediately on startup, then on interval
    this.tick().catch((e) => err('Initial tick failed', e));

    setInterval(() => {
      this.tick().catch((e) => err('Tick failed', e));
    }, env.AGENT_POLL_INTERVAL_MS);
  },
};
