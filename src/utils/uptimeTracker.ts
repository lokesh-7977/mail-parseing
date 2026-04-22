interface DowntimeInterval {
  start: Date;
  end?: Date; // undefined = still ongoing
}

class UptimeTracker {
  private readonly startedAt: Date;
  private readonly intervals: DowntimeInterval[] = [];

  constructor() {
    this.startedAt = new Date();
  }

  /** Call when a dependency goes down. No-op if already marked down. */
  markDown(): void {
    const last = this.intervals[this.intervals.length - 1];
    if (!last || last.end !== undefined) {
      this.intervals.push({ start: new Date() });
    }
  }

  /** Call when the dependency recovers. No-op if already marked up. */
  markUp(): void {
    const last = this.intervals[this.intervals.length - 1];
    if (last && last.end === undefined) {
      last.end = new Date();
    }
  }

  isDown(): boolean {
    const last = this.intervals[this.intervals.length - 1];
    return !!last && last.end === undefined;
  }

  /** Total milliseconds classified as downtime since process start. */
  getTotalDowntimeMs(): number {
    const now = Date.now();
    return this.intervals.reduce((acc, interval) => {
      const end = interval.end ? interval.end.getTime() : now;
      return acc + (end - interval.start.getTime());
    }, 0);
  }

  /** Total milliseconds since process start. */
  getTotalElapsedMs(): number {
    return Date.now() - this.startedAt.getTime();
  }

  /** Downtime as a percentage of total elapsed time (0–100). */
  getDowntimePercentage(): number {
    const total = this.getTotalElapsedMs();
    if (total === 0) return 0;
    return (this.getTotalDowntimeMs() / total) * 100;
  }

  getStartedAt(): Date {
    return this.startedAt;
  }

  getIntervals(): ReadonlyArray<DowntimeInterval> {
    return this.intervals;
  }
}

/** Singleton — shared across the entire process. */
export const uptimeTracker = new UptimeTracker();
