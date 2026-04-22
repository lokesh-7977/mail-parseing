import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z
    .string()
    .optional()
    .default('3000')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().int().positive()),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY is required'),
  GMAIL_CLIENT_ID: z.string().default(''),
  GMAIL_CLIENT_SECRET: z.string().default(''),
  GMAIL_REDIRECT_URI: z.string().default(''),
  GMAIL_REFRESH_TOKEN: z.string().default(''),
  // ─── Agent (polling) ────────────────────────────────────────────────────────
  AGENT_ENABLED: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  AGENT_POLL_INTERVAL_MS: z
    .string()
    .default('60000')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().int().min(10_000, 'Minimum poll interval is 10 seconds')),
  AGENT_MAX_EMAILS_PER_POLL: z
    .string()
    .default('20')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().int().positive().max(500)),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.errors
    .map((e) => `  ${e.path.join('.')}: ${e.message}`)
    .join('\n');
  console.error(`\n[env] Invalid environment variables:\n${issues}\n`);
  process.exit(1);
}

export const env = parsed.data;
