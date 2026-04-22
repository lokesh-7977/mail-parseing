import './config/env';
import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { healthService } from './services/health.service';
import { emailAgent } from './agents/email.agent';

const HEALTH_POLL_INTERVAL_MS = 30_000;

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('Connected to database');

    await healthService.poll();
    setInterval(() => {
      healthService.poll().catch((e) => console.error('[health poll]', e));
    }, HEALTH_POLL_INTERVAL_MS);

    emailAgent.start();

    app.listen(env.PORT, () => {
      console.log(`Server running on http://localhost:${env.PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();
