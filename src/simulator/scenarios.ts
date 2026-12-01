/**
 * Deterministic demonstration scenarios for the conceptual simulator.
 *
 * Scenarios script cuts as early turns whose centre lies inside the course on the real flight
 * path. The aircraft then never reaches the far side of that pylon's judging plane during that
 * passage, and judging-plane detection registers the cut, so the signal lamps, penalty and
 * results all follow the same geometry.
 */
import { DEFAULT_COURSE_OPTIONS, type Course, type PylonId } from './geometry';
import {
  DEMO_LAP_COUNT,
  buildAircraftRace,
  type AircraftRace,
  type AircraftSpec,
  type CutPlan,
  type DeepRecoveryPlan,
} from './race';

export type SimulatorMode = 'training' | 'heat';

export type ScenarioId =
  'clean' | 'single-cut' | 'double-cut' | 'penalty-winner' | 'mixed' | 'deep-recovery';

/** A scripted cut for one aircraft in a mode. `aircraft` is the zero-based index in that mode. */
export interface ScriptedCut {
  readonly aircraft: number;
  readonly lap: number;
  readonly pylon: PylonId;
}

/** A scripted deep recovery at P2 for one aircraft in a mode. */
export interface ScriptedDeepRecovery {
  readonly aircraft: number;
  readonly lap: number;
}

interface AircraftPlan {
  readonly id: string;
  readonly label: string;
  readonly speedKmh: number;
  readonly roundingRadiusM: number;
}

export interface ModeScript {
  readonly cuts: readonly ScriptedCut[];
  readonly deepRecoveries?: readonly ScriptedDeepRecovery[];
  /** Aircraft for this mode. Defaults to the mode's standard plans. */
  readonly plans?: readonly AircraftPlan[];
}

export interface ScenarioDefinition {
  readonly id: ScenarioId;
  readonly label: string;
  readonly description: string;
  readonly training?: ModeScript;
  readonly heat?: ModeScript;
}

export interface ScenarioAircraft {
  readonly spec: AircraftSpec;
  /** Course flown by this aircraft, including its scripted cut corners. */
  readonly course: Course;
  readonly race: AircraftRace;
}

export interface Scenario {
  readonly mode: SimulatorMode;
  readonly id: ScenarioId;
  readonly laps: number;
  readonly aircraft: readonly ScenarioAircraft[];
}

/** Single aircraft used in training mode. */
const TRAINING_PLAN: AircraftPlan = {
  id: 'training',
  label: 'Training aircraft',
  speedKmh: 372,
  roundingRadiusM: DEFAULT_COURSE_OPTIONS.roundingRadiusM,
};

/**
 * Three representative aircraft within the approved 350–400 km/h range. Each uses a slightly
 * different rounding radius, as an initial demonstration assumption.
 */
const HEAT_PLANS: readonly AircraftPlan[] = [
  { id: 'heat-1', label: 'Aircraft 1', speedKmh: 355, roundingRadiusM: 21 },
  { id: 'heat-2', label: 'Aircraft 2', speedKmh: 372, roundingRadiusM: 20 },
  { id: 'heat-3', label: 'Aircraft 3', speedKmh: 388, roundingRadiusM: 19 },
];

/** Aircraft 1 is fastest on raw time but takes a cut, so the one-lap penalty changes the winner. */
const PENALTY_WINNER_PLANS: readonly AircraftPlan[] = [
  { id: 'heat-1', label: 'Aircraft 1', speedKmh: 380, roundingRadiusM: 21 },
  { id: 'heat-2', label: 'Aircraft 2', speedKmh: 372, roundingRadiusM: 20 },
  { id: 'heat-3', label: 'Aircraft 3', speedKmh: 355, roundingRadiusM: 19 },
];

const MIXED_PLANS: readonly AircraftPlan[] = [
  { id: 'heat-1', label: 'Aircraft 1', speedKmh: 365, roundingRadiusM: 21 },
  { id: 'heat-2', label: 'Aircraft 2', speedKmh: 395, roundingRadiusM: 19 },
  { id: 'heat-3', label: 'Aircraft 3', speedKmh: 378, roundingRadiusM: 20 },
];

export const SCENARIOS: readonly ScenarioDefinition[] = [
  {
    id: 'clean',
    label: 'Clean race',
    description:
      'No simulated cuts. The TURN lamp and a continuous turn tone show each far-side period.',
    training: { cuts: [] },
    heat: { cuts: [] },
  },
  {
    id: 'single-cut',
    label: 'Single cut',
    description: 'One simulated cut. The CUT bar lights and the one-lap penalty is applied.',
    training: { cuts: [{ aircraft: 0, lap: 3, pylon: 2 }] },
    heat: { cuts: [{ aircraft: 1, lap: 3, pylon: 1 }] },
  },
  {
    id: 'double-cut',
    label: 'Double cut',
    description: 'Two simulated cuts. The aircraft is disqualified and the round lamp blinks.',
    training: {
      cuts: [
        { aircraft: 0, lap: 2, pylon: 1 },
        { aircraft: 0, lap: 6, pylon: 3 },
      ],
    },
    heat: {
      cuts: [
        { aircraft: 2, lap: 2, pylon: 1 },
        { aircraft: 2, lap: 6, pylon: 2 },
      ],
    },
  },
  {
    id: 'deep-recovery',
    label: 'Deep recovery at P2',
    description:
      'Training only. A tight approach to P2 followed by a deep recovery beyond the P2–P3 baseline. Both pylons are valid.',
    training: {
      cuts: [],
      deepRecoveries: [{ aircraft: 0, lap: 1 }],
    },
  },
  {
    id: 'penalty-winner',
    label: 'Penalty changes winner',
    description:
      'Heat only. Aircraft 1 has the fastest raw time but one cut, so Aircraft 2 wins on final time.',
    heat: {
      plans: PENALTY_WINNER_PLANS,
      cuts: [{ aircraft: 0, lap: 5, pylon: 3 }],
    },
  },
  {
    id: 'mixed',
    label: 'Mixed performance',
    description: 'Heat only. Different speeds and radii, with cuts on Aircraft 1 and Aircraft 3.',
    heat: {
      plans: MIXED_PLANS,
      cuts: [
        { aircraft: 0, lap: 3, pylon: 2 },
        { aircraft: 2, lap: 7, pylon: 3 },
      ],
    },
  },
];

export const DEFAULT_SCENARIO: Record<SimulatorMode, ScenarioId> = {
  training: 'single-cut',
  heat: 'mixed',
};

export function scenariosForMode(mode: SimulatorMode): readonly ScenarioDefinition[] {
  return SCENARIOS.filter((definition) => definition[mode] !== undefined);
}

/** Builds every aircraft's race for a mode and scenario. */
export function createScenario(mode: SimulatorMode, id: ScenarioId): Scenario {
  const definition = SCENARIOS.find((candidate) => candidate.id === id);
  const script = definition?.[mode];
  if (definition === undefined || script === undefined) {
    throw new RangeError(`Scenario "${id}" is not available in ${mode} mode.`);
  }

  const plans = script.plans ?? (mode === 'training' ? [TRAINING_PLAN] : HEAT_PLANS);
  const aircraft = plans.map((plan, index): ScenarioAircraft => {
    const cuts: CutPlan[] = script.cuts
      .filter((cut) => cut.aircraft === index)
      .map((cut) => ({ lap: cut.lap, pylon: cut.pylon }));
    const deepRecoveries: DeepRecoveryPlan[] = (script.deepRecoveries ?? [])
      .filter((recovery) => recovery.aircraft === index)
      .map((recovery) => ({ lap: recovery.lap }));
    const spec: AircraftSpec = {
      id: plan.id,
      label: plan.label,
      gridPosition: index + 1,
      speedKmh: plan.speedKmh,
      roundingRadiusM: plan.roundingRadiusM,
      cuts,
      deepRecoveries,
    };
    const race = buildAircraftRace(spec);
    return { spec, course: race.course, race };
  });

  return { mode, id, laps: DEMO_LAP_COUNT, aircraft };
}
