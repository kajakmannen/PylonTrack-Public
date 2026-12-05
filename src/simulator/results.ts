/**
 * Demonstration race results, ranking and CSV export.
 *
 * Raw simulated timing is kept separate from the demonstration penalty. The penalty and
 * disqualification rules here are illustrative only and are not official FAI rules.
 */
import {
  aircraftElapsedMs,
  timingAt,
  type AircraftStatus,
  type CompletedLap,
  type CutEvent,
} from './race';
import { laneColour } from './lanes';
import type { ScenarioAircraft } from './scenarios';

export const SIMULATION_DISCLAIMER =
  'Conceptual public demonstration. Not official timing, not FAI-compliant and not a race result. The penalty and disqualification rules are illustrative demonstration logic only.';

export interface HeatIdentification {
  readonly round: number;
  readonly heat: number;
}

export interface AircraftResult {
  readonly id: string;
  readonly label: string;
  readonly heatIdentification: HeatIdentification;
  readonly gridPosition: number;
  readonly startOffsetMs: number;
  readonly elapsedMs: number;
  readonly speedKmh: number;
  readonly roundingRadiusM: number;
  readonly status: AircraftStatus;
  readonly completedLaps: number;
  readonly totalLaps: number;
  readonly lapHistory: readonly CompletedLap[];
  readonly bestCleanLapMs: number | null;
  readonly averageLapMs: number | null;
  readonly averageP1ReactionMs: number | null;
  readonly terminalCutLap: number | null;
  readonly rawRaceTimeMs: number | null;
  readonly cutCount: number;
  readonly cutEvents: readonly CutEvent[];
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
  heatIdentification: HeatIdentification,
): AircraftResult[] {
  const rows = aircraft.map(({ spec, race }): AircraftResult => {
    const timing = timingAt(race, aircraftElapsedMs(atRaceMs, race.startOffsetMs));
    return {
      id: spec.id,
      label: spec.label,
      heatIdentification,
      gridPosition: spec.gridPosition,
      startOffsetMs: race.startOffsetMs,
      elapsedMs: timing.elapsedMs,
      speedKmh: spec.speedKmh,
      roundingRadiusM: spec.roundingRadiusM,
      status: timing.status,
      completedLaps: timing.completedLaps,
      totalLaps: race.course.raceLaps,
      lapHistory: timing.lapHistory,
      bestCleanLapMs: timing.bestCleanLapMs,
      averageLapMs: timing.averageLapMs,
      averageP1ReactionMs: timing.averageP1ReactionMs,
      terminalCutLap: timing.terminalCutLap,
      rawRaceTimeMs: timing.rawMs,
      cutCount: timing.cutCount,
      cutEvents: race.events.filter(
        (event): event is CutEvent =>
          event.kind === 'cut' && timing.status !== 'ready' && event.timeMs <= timing.elapsedMs,
      ),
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

/** CSV export. `best_lap_ms` is the best clean lap. P1 measurements use seconds. */
export function buildResultsCsv(results: readonly AircraftResult[], laps: number): string {
  const lapHeaders = Array.from({ length: laps }, (_, i) => `lap_${String(i + 1)}_ms`);
  const cutHeaders = Array.from({ length: laps }, (_, i) => `lap_${String(i + 1)}_cut_count`);
  const p1Headers = Array.from({ length: laps }, (_, i) => `lap_${String(i + 1)}_p1_reaction_s`);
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
    ...cutHeaders,
    ...p1Headers,
    'avg_p1_reaction_s',
    'terminal_cut_lap',
    'round_number',
    'heat_number',
    'start_offset_ms',
    'lane_colour',
  ];
  const rows = results.map((result) => {
    const lapCells = Array.from({ length: laps }, (_, i) => result.lapHistory[i]?.timeMs ?? null);
    const cutCells = Array.from({ length: laps }, (_, i) => result.lapHistory[i]?.cutCount ?? null);
    const p1Cells = Array.from({ length: laps }, (_, i) => {
      const ms = result.lapHistory[i]?.p1ReactionMs ?? null;
      return ms === null ? null : ms / 1000;
    });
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
      result.bestCleanLapMs,
      result.rawRaceTimeMs,
      result.cutCount,
      result.penaltyMs === null ? null : result.penaltyMs.toFixed(3),
      result.finalTimeMs === null ? null : result.finalTimeMs.toFixed(3),
      'conceptual_demonstration_not_official',
      ...cutCells,
      ...p1Cells,
      result.averageP1ReactionMs === null ? null : result.averageP1ReactionMs / 1000,
      result.terminalCutLap,
      result.heatIdentification.round,
      result.heatIdentification.heat,
      result.startOffsetMs,
      laneColour(result.gridPosition)?.label ?? null,
    ].map(csvCell);
  });
  return [header, ...rows].map((row) => row.join(',')).join('\r\n') + '\r\n';
}
