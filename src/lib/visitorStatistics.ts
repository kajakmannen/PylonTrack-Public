export interface VisitorSnapshot {
  collectionStarted: string;
  periodStart: string;
  periodEnd: string;
  snapshotDate: string;
  estimatedVisitors: number;
  countriesReached?: number;
}

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function parseVisitorSnapshot(data: unknown): VisitorSnapshot | null {
  if (!data || typeof data !== 'object') return null;
  const {
    collectionStarted,
    periodStart,
    periodEnd,
    snapshotDate,
    estimatedVisitors,
    countriesReached,
  } = data as Partial<Record<keyof VisitorSnapshot, unknown>>;
  if (
    !isDate(collectionStarted) ||
    !isDate(periodStart) ||
    !isDate(periodEnd) ||
    !isDate(snapshotDate) ||
    collectionStarted > periodStart ||
    periodStart > periodEnd ||
    periodEnd > snapshotDate ||
    periodStart.slice(0, 7) !== periodEnd.slice(0, 7) ||
    !isCount(estimatedVisitors) ||
    (countriesReached !== undefined && !isCount(countriesReached))
  ) {
    return null;
  }
  return {
    collectionStarted,
    periodStart,
    periodEnd,
    snapshotDate,
    estimatedVisitors,
    countriesReached,
  };
}

export type VisitorSnapshotResult = VisitorSnapshot | null | 'unavailable';

let pendingSnapshot: Promise<VisitorSnapshotResult> | undefined;

export function loadVisitorSnapshot(): Promise<VisitorSnapshotResult> {
  pendingSnapshot ??= (async () => {
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}visitor-statistics.json`, {
        credentials: 'omit',
        signal: AbortSignal.timeout(6000),
      });
      if (response.ok) {
        const data: unknown = await response.json();
        return data === null ? null : (parseVisitorSnapshot(data) ?? 'unavailable');
      }
    } catch {
      // The public report is optional when unavailable.
    }
    return 'unavailable';
  })();
  return pendingSnapshot;
}
