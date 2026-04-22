import { prisma } from '../config/prisma';
import { uptimeTracker } from '../utils/uptimeTracker';

type ServiceStatus = 'up' | 'down';
type OverallStatus = 'healthy' | 'degraded' | 'unhealthy';

interface HealthReport {
  status: OverallStatus;
  startedAt: Date;
  uptime: { seconds: number; human: string };
  downtime: { percentage: string; totalMs: number };
  services: { database: ServiceStatus };
  timestamp: Date;
}

async function pingDatabase(): Promise<boolean> {
  try {
    await prisma.email.count();
    return true;
  } catch {
    return false;
  }
}

function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h ${m % 60}m`;
  if (h > 0) return `${h}h ${m % 60}m ${s % 60}s`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

export const healthService = {
  /**
   * Runs a live DB ping and returns a full health report.
   * Also updates the uptime tracker so the downtime percentage stays accurate.
   */
  async check(): Promise<HealthReport> {
    const dbOk = await pingDatabase();

    if (dbOk) {
      uptimeTracker.markUp();
    } else {
      uptimeTracker.markDown();
    }

    const elapsedMs = uptimeTracker.getTotalElapsedMs();
    const downtimeMs = uptimeTracker.getTotalDowntimeMs();
    const downtimePct = uptimeTracker.getDowntimePercentage();

    const overallStatus: OverallStatus = dbOk ? 'healthy' : 'unhealthy';

    return {
      status: overallStatus,
      startedAt: uptimeTracker.getStartedAt(),
      uptime: {
        seconds: Math.floor(elapsedMs / 1000),
        human: formatDuration(elapsedMs),
      },
      downtime: {
        percentage: `${downtimePct.toFixed(4)}%`,
        totalMs: Math.floor(downtimeMs),
      },
      services: {
        database: dbOk ? 'up' : 'down',
      },
      timestamp: new Date(),
    };
  },

  /**
   * Lightweight background poll — called on an interval from server.ts.
   * Updates the tracker without building the full report object.
   */
  async poll(): Promise<void> {
    const dbOk = await pingDatabase();
    dbOk ? uptimeTracker.markUp() : uptimeTracker.markDown();
  },
};
