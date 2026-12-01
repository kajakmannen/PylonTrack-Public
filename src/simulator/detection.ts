/**
 * Judging-plane detection along the flight path.
 *
 * A valid passage is an aircraft crossing its pylon's judging plane from the near side to the
 * far side inside that pylon's passage window. A cut is a window that ends without such a
 * crossing. Distance to the pylon and turn radius play no part in the decision.
 *
 * The passage windows are a simulator-specific split of the flight path at the arc ends
 * (see geometry.ts). They are not the detection architecture of the physical UWB-based system.
 */
import type { Course, PylonId } from './geometry';

/**
 * Signed distances within this band of the judging plane (metres) are treated as on the plane
 * and do not change the near/far state. Only a decisive near or far sample counts.
 */
export const JUDGING_TOLERANCE_M = 1e-3;

/** Sampling step along the flight path, in metres. */
export const SAMPLE_STEP_M = 0.1;
const BISECTION_STEPS = 40;

export interface PlaneCrossing {
  readonly pylon: PylonId;
  /** Distance from the start/finish line along the flight path, in metres. */
  readonly distanceM: number;
  /** True when the aircraft crosses from the near side to the far side. */
  readonly inbound: boolean;
}

export interface PassageJudgement {
  readonly corner: number;
  readonly lap: number;
  readonly pylon: PylonId;
  readonly outcome: 'valid' | 'cut';
  /**
   * Flight-path distance at which the outcome is established: the judging-plane crossing for
   * a valid passage, or the end of the window for a cut.
   */
  readonly distanceM: number;
}

/**
 * Every judging-plane crossing from the start to `endM`, sorted by distance. Only decisive samples
 * (outside the tolerance band) count, so touching the plane does not produce a crossing.
 */
export function detectCrossings(course: Course, endM: number): PlaneCrossing[] {
  const crossings: PlaneCrossing[] = [];
  for (const pylon of [1, 2, 3] as const) {
    const signed = (s: number) => course.signedDistance(pylon, course.pointAt(s));
    let farSide: boolean | null = null;
    let decisiveS = 0;
    const steps = Math.ceil(endM / SAMPLE_STEP_M);
    for (let i = 0; i <= steps; i += 1) {
      const s = Math.min(i * SAMPLE_STEP_M, endM);
      const f = signed(s);
      if (Math.abs(f) <= JUDGING_TOLERANCE_M) continue;
      const far = f > 0;
      if (farSide !== null && far !== farSide) {
        let lo = decisiveS;
        let hi = s;
        for (let k = 0; k < BISECTION_STEPS; k += 1) {
          const mid = (lo + hi) / 2;
          if (signed(mid) > 0 === farSide) lo = mid;
          else hi = mid;
        }
        crossings.push({ pylon, distanceM: (lo + hi) / 2, inbound: far });
      }
      farSide = far;
      decisiveS = s;
    }
  }
  return crossings.sort((a, b) => a.distanceM - b.distanceM);
}

/**
 * Sequential judging of every expected pylon passage, in race order (P1 → P2 → P3 → P1).
 *
 * Each corner has one candidate: the first near→far crossing of its own judging plane that lies
 * after the lower bound and no later than the corner's passage-window end. The lower bound is the
 * previous corner's valid crossing when that corner was valid (carry-over: the next pylon becomes
 * eligible immediately). After a cut it is the corner's own window start, so crossings made before
 * the missed passage cannot be associated with it. A corner with no candidate is a cut, registered
 * at the window end, and the next corner is judged from that point on.
 *
 * Each corner produces exactly one judgement, so duplicate crossings cannot create extra results.
 * Passage windows and known trajectory geometry are simulator-specific; they are not the detection
 * architecture of the physical UWB-based system.
 */
export function judgeCourse(course: Course): PassageJudgement[] {
  return judgeCourseWithCrossings(course).judgements;
}

/** Judgements together with every judging-plane crossing they were derived from. */
export function judgeCourseWithCrossings(course: Course): {
  judgements: PassageJudgement[];
  crossings: PlaneCrossing[];
} {
  const windows = course.passageWindows;
  const endM = Math.max(...windows.map((window) => window.endS));
  const crossings = detectCrossings(course, endM);

  const judgements: PassageJudgement[] = [];
  let carryOverM: number | null = null;
  for (const window of windows) {
    const lowerM: number = carryOverM ?? window.startS;
    const crossing: PlaneCrossing | undefined = crossings.find(
      (candidate) =>
        candidate.pylon === window.pylon &&
        candidate.inbound &&
        candidate.distanceM > lowerM &&
        candidate.distanceM <= window.endS,
    );
    const judgement: PassageJudgement = {
      corner: window.corner,
      lap: window.lap,
      pylon: window.pylon,
      outcome: crossing === undefined ? 'cut' : 'valid',
      distanceM: crossing?.distanceM ?? window.endS,
    };
    judgements.push(judgement);
    carryOverM = crossing?.distanceM ?? null;
  }
  return { judgements, crossings };
}
