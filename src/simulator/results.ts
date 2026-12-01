/**
 * Demonstration race results, ranking and CSV export.
 *
 * Raw simulated timing is kept separate from the demonstration penalty. The penalty and
 * disqualification rules here are illustrative only and are not official FAI rules.
 */
import { timingAt, type AircraftStatus } from './race';
import type { ScenarioAircraft } from './scenarios';

export const SIMULATION_DISCLAIMER =
  'Conceptual public demonstration. Not official timing, not FAI-compliant and not a race result. The penalty and disqualification rules are illustrative demonstration logic only.';

export interface AircraftResult {
  readonly id: string;
  readonly label: string;
  readonly gridPosition: number;
  readonly speedKmh: number;
  readonly roundingRadiusM: number;
  readonly status: AircraftStatus;
  readonly completedLaps: number;
  readonly totalLaps: number;
  readonly lapTimesMs: readonly number[];
  readonly bestLapMs: number | null;
  readonly rawRaceTimeMs: number | null;
  readonly cutCount: number;
  readonly penaltyMs: number | null;
  readonly finalTimeMs: number | null;
  /** One-based rank among finishers, or null when not ranked. */
  readonly rank: number | null;
}

export function statusLabel(result: Pick<AircraftResult, 'status' | 'cutCount'>): string {
  switch (result.status) {
    case 'finished':
      return result.cutCount >= 1
        ? `Finished — ${String(result.cutCount)} Cut${result.cutCount === 1 ? '' : 's'}`
        : 'Finished';
    case 'dq':
      return 'Disqualified — Double cut';
    case 'racing':
      return 'Racing';
    case 'ready':
      return 'Ready';
  }
}

/** Results of every aircraft at a race time, in grid order. Ranks are assigned to finishers. */
export function buildResults(
  aircraft: readonly ScenarioAircraft[],
  atRaceMs: number,
): AircraftResult[] {
  const rows = aircraft.map(({ spec, race }): AircraftResult => {
    const timing = timingAt(race, atRaceMs);
    return {
      id: spec.id,
      label: spec.label,
      gridPosition: spec.gridPosition,
      speedKmh: spec.speedKmh,
      roundingRadiusM: spec.roundingRadiusM,
      status: timing.status,
      completedLaps: timing.completedLaps,
      totalLaps: race.course.raceLaps,
      lapTimesMs: timing.lapTimesMs,
      bestLapMs: timing.bestLapMs,
      rawRaceTimeMs: timing.rawMs,
      cutCount: timing.cutCount,
      penaltyMs: timing.penaltyMs,
      finalTimeMs: timing.finalMs,
      rank: null,
    };
  });
  return rankResults(rows);
}

/**
 * Ranks finishers by final time, ties broken by grid position. Disqualified and unfinished
 * aircraft are unranked.
 */
export function rankResults(results: readonly AircraftResult[]): AircraftResult[] {
  const finishers = results
    .filter((result) => result.finalTimeMs !== null)
    .sort((a, b) => (a.finalTimeMs ?? 0) - (b.finalTimeMs ?? 0) || a.gridPosition - b.gridPosition);
  const rankById = new Map(finishers.map((result, index) => [result.id, index + 1]));
  return results.map((result) => ({ ...result, rank: rankById.get(result.id) ?? null }));
}

/** Winner by final time, or null when no aircraft has a valid finish. */
export function winnerOf(results: readonly AircraftResult[]): AircraftResult | null {
  return results.find((result) => result.rank === 1) ?? null;
}

function csvCell(value: string | number | null): string {
  if (value === null) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV export of the results. Lap, raw, penalty and final times are in milliseconds. */
export function buildResultsCsv(results: readonly AircraftResult[], laps: number): string {
  const lapHeaders = Array.from({ length: laps }, (_, i) => `lap_${String(i + 1)}_ms`);
  const header = [
    'rank',
    'grid_position',
    'aircraft_id',
    'aircraft_label',
    'speed_kmh',
    'rounding_radius_m',
    'status',
    'completed_laps',
    ...lapHeaders,
    'best_lap_ms',
    'raw_race_time_ms',
    'cut_count',
    'penalty_ms',
    'final_time_ms',
    'data_source',
  ];
  const rows = results.map((result) => {
    const lapCells = Array.from({ length: laps }, (_, i) => result.lapTimesMs[i] ?? null);
    return [
      result.rank,
      result.gridPosition,
      result.id,
      result.label,
      result.speedKmh,
      result.roundingRadiusM,
      statusLabel(result),
      result.completedLaps,
      ...lapCells,
      result.bestLapMs,
      result.rawRaceTimeMs,
      result.cutCount,
      result.penaltyMs === null ? null : result.penaltyMs.toFixed(3),
      result.finalTimeMs === null ? null : result.finalTimeMs.toFixed(3),
      'conceptual_demonstration_not_official',
    ].map(csvCell);
  });
  return [header, ...rows].map((row) => row.join(',')).join('\r\n') + '\r\n';
}
