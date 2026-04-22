# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # run with ts-node (development)
npm run build        # tsc compile → dist/
npm run start        # run compiled dist/server.js
npm run prisma:generate   # regenerate Prisma client after schema changes
npm run prisma:push       # push schema to MongoDB (no migrations)
npm run gmail:token       # one-time OAuth2 token setup for Gmail
```

No test suite configured.

## Environment Setup

Copy `.env.example` → `.env`. Required vars:
- `DATABASE_URL` — MongoDB Atlas connection string
- `OPENAI_API_KEY` — for email classification and extraction
- `GMAIL_*` — OAuth2 credentials; run `npm run gmail:token` once to get `GMAIL_REFRESH_TOKEN`
- `AGENT_ENABLED=true` — enables the background Gmail polling agent

## Architecture

**Entry point:** `src/server.ts` — bootstraps DB, starts background health polling (30s), starts `emailAgent`, binds Express.

**Request path (manual):** `routes/` → `controllers/` → `services/` → `repositories/`

**Agent path (automated):** `emailAgent.tick()` polls Gmail on `AGENT_POLL_INTERVAL_MS` → `emailService.processGmailMessage()` → deduplicates by `gmailMessageId` → subject-filters via `isBankEmail()` → `parserService` → `aiService` → stored in MongoDB.

**AI pipeline (two-step, `src/services/ai.service.ts`):**
1. Classify email as `invoice | bank_transaction | other` (gpt-4o-mini)
2. Extract structured fields for the matched type (gpt-4o-mini, `response_format: json_object`)

**Key filter:** `src/utils/emailFilter.ts` — `isBankEmail()` checks subject keywords; `BANK_GMAIL_QUERY` is the Gmail API query pre-filter. Both must be updated together when changing what emails are processed.

**Database:** MongoDB via Prisma. `Email.erpData` is a `Json?` field holding the full `ERPExtractionResult` (type-discriminated union). `gmailMessageId` is unique — the dedup key preventing reprocessing.

**Health service (`src/services/health.service.ts`):** Tracks uptime percentage via background polls, exposed at `GET /health`.

**Config validation:** `src/config/env.ts` uses Zod — server exits at startup if any required env var is missing or malformed.

## Data Flow for Gmail Agent

```
Gmail API (unread, bank query)
  → raw RFC-822 buffer
  → mailparser (parserService)
  → PDF attachment text extraction (pdf-parse)
  → OpenAI classify → extract
  → Prisma create (with gmailMessageId)
  → Gmail markAsRead
```
