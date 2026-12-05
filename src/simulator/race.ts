/**
 * Framework-independent race model for the conceptual demonstration.
 *
 * Every aircraft flies a real path on its own course. Passages, cuts, lap ends and the
 * finish come from judging-plane crossings on that path, so race times depend only on
 * speed and trajectory length, never on animation speed. Signal lamps and the
 * demonstration penalty are separate from any official race rules.
 */
import {
  DEFAULT_COURSE_OPTIONS,
  createCourse,
  cornerIndex,
  NOMINAL_P2_P3_CENTRE_SHIFT_M,
  type Course,
  type PathPose,
  type Point,
  type PylonId,
} from './geometry';
import { judgeCourseWithCrossings } from './detection';

/** Undoes the nominal P2/P3 centre shift for scripted corners. */
const CANCEL_NOMINAL_SHIFT_M: Point = {
  x: -NOMINAL_P2_P3_CENTRE_SHIFT_M.x,
  y: -NOMINAL_P2_P3_CENTRE_SHIFT_M.y,
};

export const DEMO_LAP_COUNT = 10;
export const PREPARATION_COUNTDOWN_MS = 60_000;
export const STARTER_JUMP_TARGET_MS = 10_000;
const START_INTERVAL_MS = 1_000;

/**
 * Clearance (metres) kept between a scripted cut's turn circle and the judging plane. The turn
 * circle's farthest point then lies this far on the near side, so the aircraft never reaches
 * the far side during that passage.
 */
export const CUT_CLEARANCE_M = 2;

export interface CutPlan {
  readonly lap: number;
  readonly pylon: PylonId;
}

export interface AircraftSpec {
  readonly id: string;
  readonly label: string;
  /** One-based starting position in the heat. */
  readonly gridPosition: number;
  readonly speedKmh: number;
  /** Rounding radius of this aircraft's turns. A demonstration parameter, not a validated aerodynamic limit. */
  readonly roundingRadiusM: number;
  /** Scripted cuts. Each cut turns early, with its turn centre displaced into the course interior. */
  readonly cuts: readonly CutPlan[];
  /** Scripted deep recoveries at P2. Each shifts that corner's centre to fly deep beyond the P2–P3 baseline. */
  readonly deepRecoveries?: readonly DeepRecoveryPlan[];
}

/** Predefined deep recovery at P2 on the given lap. Only this demonstration manoeuvre is supported. */
export interface DeepRecoveryPlan {
  readonly lap: number;
}

/** Corner-centre shift for the deep recovery: 25 m deeper than the nominal P2 corner, along the course y axis. */
export const DEEP_RECOVERY_SHIFT_M: Readonly<{ x: number; y: number }> = { x: 0, y: -25 };

interface PassageTime {
  readonly lap: number;
  readonly pylon: PylonId;
  readonly timeMs: number;
}

export type CutEvent = PassageTime & { readonly kind: 'cut'; readonly cutNumber: 1 | 2 };
export type RaceEvent = (PassageTime & { readonly kind: 'passage' }) | CutEvent;

interface P1Passage {
  readonly entryMs: number;
  readonly exitMs: number;
}

export interface AircraftRace {
  readonly spec: AircraftSpec;
  readonly course: Course;
  /** Scheduled start on the common heat clock. Other race timestamps use the aircraft's clock. */
  readonly startOffsetMs: number;
  /** Passages and cuts up to the aircraft's terminal time, in time order. */
  readonly events: readonly RaceEvent[];
  /**
   * Time spent on the far side of each validly judged pylon's plane: from the valid crossing to the
   * next crossing back to the near side, capped at the terminal time. Drives the continuous turn tone.
   */
  readonly turnIntervals: readonly TurnInterval[];
  /** Accepted P1 crossings by judged lap, before any truncation for the turn tone. */
  readonly p1Passages: ReadonlyMap<number, P1Passage>;
  /** Lap-end times. Index n-1 is the end of lap n. Only laps reached before termination appear. */
  readonly lapEndsMs: readonly number[];
  readonly cutTimesMs: readonly number[];
  /** Time of the second cut, which disqualifies the aircraft, or null. */
  readonly dqTimeMs: number | null;
  /** Raw race time at the finish, or null when disqualified. */
  readonly rawFinishMs: number | null;
  /** Time at which the aircraft's race clock stops: its DQ time or its finish time. */
  readonly terminalMs: number;
}

export interface TurnInterval {
  readonly pylon: PylonId;
  readonly startMs: number;
  readonly endMs: number;
}

export type AircraftStatus = 'ready' | 'racing' | 'finished' | 'dq';

export interface CompletedLap {
  readonly lap: number;
  readonly timeMs: number;
  readonly cutCount: number;
  readonly p1ReactionMs: number | null;
  readonly p1Passage: P1Passage | null;
  readonly elapsedMs: number;
}

export interface AircraftTiming {
  readonly status: AircraftStatus;
  /** One-based lap currently being flown, capped at the lap count. */
  readonly currentLap: number;
  readonly completedLaps: number;
  /** Running time of the current lap. Zero once the aircraft has stopped. */
  readonly currentLapMs: number;
  readonly lapHistory: readonly CompletedLap[];
  readonly bestCleanLapMs: number | null;
  readonly averageP1ReactionMs: number | null;
  readonly terminalCutLap: number | null;
  /** Race clock for this aircraft, stopped at its terminal time. */
  readonly elapsedMs: number;
  readonly cutCount: number;
  readonly rawMs: number | null;
  readonly averageLapMs: number | null;
  /** Demonstration penalty: one average lap after any cut. Null until the race is finished. */
  readonly penaltyMs: number | null;
  /** Raw time plus demonstration penalty. Null until the race is finished. */
  readonly finalMs: number | null;
}

export type RoundLampState = 'off' | 'on' | 'blink';

export interface SignalState {
  /** Round TURN lamp. Blinks after a double cut until the race is reset. */
  readonly round: RoundLampState;
  /** Horizontal CUT bar. Stays lit after the first cut. */
  readonly bar: boolean;
  /** True when the aircraft has been disqualified by a double cut. */
  readonly dq: boolean;
}

export type SessionPhase = 'ready' | 'preparing' | 'racing' | 'finished';

export interface SessionState {
  readonly phase: SessionPhase;
  /** Remaining preparation time while preparing. */
  readonly remainingMs: number;
  /** Race time in milliseconds, or null before the race starts. */
  readonly raceMs: number | null;
}

/**
 * Builds the course for one aircraft. Each scripted cut displaces its turn centre along the
 * pylon's far normal, towards the course interior, by the turn radius plus the clearance. Each
 * deep recovery shifts the P2 turn centre 25 m along the course y axis (see DEEP_RECOVERY_SHIFT_M).
 */
/**
 * Builds the course for one aircraft. Each scripted cut displaces its turn centre along the
 * pylon's far normal, towards the course interior, by the turn radius plus the clearance. Each
 * deep recovery shifts the P2 turn centre 25 m along the course y axis (see DEEP_RECOVERY_SHIFT_M).
 * Scripted corners cancel the nominal P2/P3 centre shift, so cut and deep-recovery geometry is
 * unchanged by it.
 */
export function courseForAircraft(spec: AircraftSpec): Course {
  const cornerOffsetsM: Record<number, number> = {};
  const cornerShiftsM: Record<number, Point> = {};
  const addShift = (corner: number, shift: Point): void => {
    const current = cornerShiftsM[corner] ?? { x: 0, y: 0 };
    cornerShiftsM[corner] = { x: current.x + shift.x, y: current.y + shift.y };
  };
  for (const cut of spec.cuts) {
    const corner = cornerIndex(cut.lap, cut.pylon);
    cornerOffsetsM[corner] = -(spec.roundingRadiusM + CUT_CLEARANCE_M);
    if (cut.pylon !== 1) addShift(corner, CANCEL_NOMINAL_SHIFT_M);
  }
  for (const recovery of spec.deepRecoveries ?? []) {
    const corner = cornerIndex(recovery.lap, 2);
    addShift(corner, DEEP_RECOVERY_SHIFT_M);
    addShift(corner, CANCEL_NOMINAL_SHIFT_M);
  }
  return createCourse({
    ...DEFAULT_COURSE_OPTIONS,
    roundingRadiusM: spec.roundingRadiusM,
    raceLaps: DEMO_LAP_COUNT,
    cornerOffsetsM,
    cornerShiftsM,
  });
}

/** Simulates one aircraft's race from its geometry-derived judging-plane crossings. */
export function buildAircraftRace(spec: AircraftSpec): AircraftRace {
  const course = courseForAircraft(spec);
  const speedMs = spec.speedKmh / 3.6;
  const toMs = (distanceM: number) => Math.round((distanceM / speedMs) * 1000);
  const laps = course.raceLaps;

  const events: RaceEvent[] = [];
  const cutTimesMs: number[] = [];
  const turnIntervals: { pylon: PylonId; startMs: number; endMs: number | null }[] = [];
  const p1Passages = new Map<number, P1Passage>();
  let dqTimeMs: number | null = null;

  const { judgements, crossings } = judgeCourseWithCrossings(course);
  for (const judgement of judgements) {
    const timeMs = toMs(judgement.distanceM);
    if (judgement.outcome === 'valid') {
      events.push({ kind: 'passage', lap: judgement.lap, pylon: judgement.pylon, timeMs });
      const exit = crossings.find(
        (crossing) =>
          crossing.pylon === judgement.pylon &&
          !crossing.inbound &&
          crossing.distanceM > judgement.distanceM,
      );
      const exitMs = exit === undefined ? null : toMs(exit.distanceM);
      turnIntervals.push({ pylon: judgement.pylon, startMs: timeMs, endMs: exitMs });
      if (judgement.pylon === 1 && exitMs !== null) {
        p1Passages.set(judgement.lap, { entryMs: timeMs, exitMs });
      }
      continue;
    }
    const cutNumber: 1 | 2 = cutTimesMs.length === 0 ? 1 : 2;
    cutTimesMs.push(timeMs);
    events.push({ kind: 'cut', lap: judgement.lap, pylon: judgement.pylon, timeMs, cutNumber });
    if (cutNumber === 2) {
      dqTimeMs = timeMs;
      break;
    }
  }

  const lapEndsMs: number[] = [];
  for (let k = 0; k < laps; k += 1) {
    const endMs = toMs(course.lapStartS[k + 1] ?? course.raceFinishS);
    if (dqTimeMs !== null && endMs > dqTimeMs) break;
    lapEndsMs.push(endMs);
  }

  const finishMs = toMs(course.raceFinishS);
  const finished = dqTimeMs === null;
  const terminalMs = dqTimeMs ?? finishMs;
  return {
    spec,
    course,
    startOffsetMs: (spec.gridPosition - 1) * START_INTERVAL_MS,
    events,
    turnIntervals: turnIntervals.map((interval) => ({
      pylon: interval.pylon,
      startMs: interval.startMs,
      endMs: Math.min(interval.endMs ?? terminalMs, terminalMs),
    })),
    p1Passages,
    lapEndsMs,
    cutTimesMs,
    dqTimeMs,
    rawFinishMs: finished ? finishMs : null,
    terminalMs,
  };
}

/**
 * The pylon whose far-side turn indication is active at a race time, or null. Intervals are
 * half-open: active from `startMs` (inclusive) to `endMs` (exclusive).
 */
export function turnPylonAt(race: AircraftRace, raceMs: number | null): PylonId | null {
  if (raceMs === null) return null;
  const active = race.turnIntervals.find(
    (interval) => raceMs >= interval.startMs && raceMs < interval.endMs,
  );
  return active?.pylon ?? null;
}

/** Race timing for one aircraft at a race time. Null race time means the race has not started. */
export function timingAt(race: AircraftRace, raceMs: number | null): AircraftTiming {
  const laps = race.course.raceLaps;

  if (raceMs === null || raceMs < 0) {
    return {
      status: 'ready',
      currentLap: 1,
      completedLaps: 0,
      currentLapMs: 0,
      lapHistory: [],
      bestCleanLapMs: null,
      averageP1ReactionMs: null,
      terminalCutLap: null,
      elapsedMs: 0,
      cutCount: 0,
      rawMs: null,
      averageLapMs: null,
      penaltyMs: null,
      finalMs: null,
    };
  }

  const clock = Math.min(raceMs, race.terminalMs);
  const cutCount = race.cutTimesMs.filter((time) => time <= clock).length;
  const cutsByLap = new Map<number, number>();
  let terminalCutLap: number | null = null;
  for (const event of race.events) {
    if (event.timeMs > clock) break;
    if (event.kind === 'cut') {
      cutsByLap.set(event.lap, (cutsByLap.get(event.lap) ?? 0) + 1);
      if (event.cutNumber === 2) terminalCutLap = event.lap;
    }
  }

  const lapHistory: CompletedLap[] = [];
  let bestCleanLapMs: number | null = null;
  let p1ReactionTotalMs = 0;
  let p1ReactionCount = 0;
  let previousEnd = 0;
  for (const end of race.lapEndsMs) {
    if (end > clock) break;
    const lap = lapHistory.length + 1;
    const timeMs = end - previousEnd;
    const lapCuts = cutsByLap.get(lap) ?? 0;
    const passage = race.p1Passages.get(lap);
    const p1Passage = passage && passage.exitMs <= clock ? passage : null;
    const p1ReactionMs = p1Passage === null ? null : p1Passage.exitMs - p1Passage.entryMs;
    lapHistory.push({ lap, timeMs, cutCount: lapCuts, p1ReactionMs, p1Passage, elapsedMs: end });
    if (p1ReactionMs !== null) {
      p1ReactionTotalMs += p1ReactionMs;
      p1ReactionCount += 1;
    }
    if (lapCuts === 0) bestCleanLapMs = Math.min(bestCleanLapMs ?? timeMs, timeMs);
    previousEnd = end;
  }

  const completedLaps = lapHistory.length;
  const finished = race.rawFinishMs !== null && clock >= race.rawFinishMs;
  const dq = race.dqTimeMs !== null && clock >= race.dqTimeMs;
  const status: AircraftStatus = finished ? 'finished' : dq ? 'dq' : 'racing';

  const rawMs = finished ? race.rawFinishMs : null;
  const averageLapMs = rawMs === null ? null : rawMs / laps;
  const penaltyMs = averageLapMs === null ? null : cutCount >= 1 ? averageLapMs : 0;
  const finalMs = rawMs === null || penaltyMs === null ? null : rawMs + penaltyMs;

  return {
    status,
    currentLap: Math.min(completedLaps + 1, laps),
    completedLaps,
    currentLapMs: status === 'racing' ? clock - previousEnd : 0,
    lapHistory,
    bestCleanLapMs,
    averageP1ReactionMs: p1ReactionCount > 0 ? p1ReactionTotalMs / p1ReactionCount : null,
    terminalCutLap,
    elapsedMs: clock,
    cutCount,
    rawMs,
    averageLapMs,
    penaltyMs,
    finalMs,
  };
}

/** Position of the aircraft at a race time. Finished aircraft stop at the finish line. */
export function poseAt(race: AircraftRace, raceMs: number | null): PathPose {
  if (raceMs === null || raceMs <= 0) return race.course.pointAt(0);
  const finishedAt = race.rawFinishMs;
  const t = finishedAt !== null ? Math.min(raceMs, finishedAt) : raceMs;
  return race.course.pointAt((race.spec.speedKmh / 3.6) * (t / 1000));
}

/** Indicator lamps for one aircraft. These are indications only, not penalty logic. */
export function signalsAt(race: AircraftRace, raceMs: number | null): SignalState {
  const cutCount = raceMs === null ? 0 : race.cutTimesMs.filter((time) => time <= raceMs).length;
  const started = raceMs !== null && raceMs >= 0;
  const beyondP1 = started && race.course.signedDistance(1, poseAt(race, raceMs)) > 0;
  return {
    round: cutCount >= 2 ? 'blink' : beyondP1 ? 'on' : 'off',
    bar: cutCount >= 1,
    dq: cutCount >= 2,
  };
}

/** The aircraft's own clock, which has not started before its scheduled release. */
export function aircraftElapsedMs(heatMs: number | null, startOffsetMs: number): number | null {
  return heatMs === null || heatMs < startOffsetMs ? null : heatMs - startOffsetMs;
}

/** Time at which the whole heat ends: the last terminal event on the common clock. */
export function heatEndMs(races: readonly AircraftRace[]): number {
  return Math.max(0, ...races.map((race) => race.startOffsetMs + race.terminalMs));
}

export function createSession(): SessionState {
  return { phase: 'ready', remainingMs: PREPARATION_COUNTDOWN_MS, raceMs: null };
}

export function startPreparation(state: SessionState): SessionState {
  if (state.phase !== 'ready') return state;
  return { phase: 'preparing', remainingMs: PREPARATION_COUNTDOWN_MS, raceMs: null };
}

/** Starter-controlled jump of the preparation countdown to 10 seconds. */
export function starterJump(state: SessionState): SessionState {
  if (state.phase !== 'preparing' || state.remainingMs <= STARTER_JUMP_TARGET_MS) return state;
  return { ...state, remainingMs: STARTER_JUMP_TARGET_MS };
}

/** Advances the session clock by whole milliseconds. */
export function advanceSession(
  state: SessionState,
  deltaMs: number,
  finishMs: number,
): SessionState {
  const dt = Math.max(0, Math.round(deltaMs));
  if (state.phase === 'preparing') {
    const remaining = state.remainingMs - dt;
    if (remaining > 0) return { ...state, remainingMs: remaining };
    return advanceSession({ phase: 'racing', remainingMs: 0, raceMs: -remaining }, 0, finishMs);
  }
  if (state.phase === 'racing' && state.raceMs !== null) {
    const raceMs = state.raceMs + dt;
    if (raceMs >= finishMs) return { phase: 'finished', remainingMs: 0, raceMs: finishMs };
    return { ...state, raceMs };
  }
  return state;
}

/**
 * Earlier flight positions behind the aircraft, for display trails only.
 * Derived from the same geometry, so trails never affect recorded times.
 */
export function trailAt(
  race: AircraftRace,
  raceMs: number | null,
  stepMs: number,
  count: number,
): PathPose[] {
  if (raceMs === null || raceMs <= 0) return [];
  const poses: PathPose[] = [];
  for (let k = 1; k <= count; k += 1) {
    const t = raceMs - k * stepMs;
    if (t < 0) break;
    poses.push(poseAt(race, t));
  }
  return poses;
}

/** Lead time before a manually registered cut, so the flight path never changes behind the aircraft. */
export const CUT_LEAD_MS = 3000;

/** Cut plan for the next uncut pylon passage that is at least `leadMs` after the race time. */
export function nextCutPlan(race: AircraftRace, raceMs: number, leadMs: number): CutPlan | null {
  const passage = race.events.find(
    (event) => event.kind === 'passage' && event.timeMs > raceMs + leadMs,
  );
  return passage === undefined ? null : { lap: passage.lap, pylon: passage.pylon };
}
