import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_COURSE_OPTIONS,
  PROPOSED_F3D_SIDES,
  createCourse,
  cornerIndex,
  type Course,
  type PassageWindow,
  type PylonId,
} from '../src/simulator/geometry';
import { JUDGING_TOLERANCE_M, detectCrossings, judgeCourse } from '../src/simulator/detection';
import { courseForAircraft } from '../src/simulator/race';
import {
  formatCountdown,
  formatP1ReactionTime,
  formatPenalty,
  formatRaceClock,
} from '../src/simulator/format';
import {
  CUT_LEAD_MS,
  DEMO_LAP_COUNT,
  advanceSession,
  aircraftElapsedMs,
  buildAircraftRace,
  createSession,
  heatEndMs,
  nextCutPlan,
  poseAt,
  signalsAt,
  starterJump,
  startPreparation,
  STARTER_JUMP_TARGET_MS,
  timingAt,
  turnPylonAt,
  type AircraftRace,
  type AircraftSpec,
  type SessionState,
} from '../src/simulator/race';
import { createSoundPlayer } from '../src/simulator/sound';
import { createScenario } from '../src/simulator/scenarios';
import {
  advanceAudio,
  initialAudioCursor,
  type AudioEvent,
  type AudioFeed,
} from '../src/simulator/audio';
import {
  countdownWord,
  createSpeaker,
  pickVoice,
  speechStatusText,
  type SpeechEngine,
  type SpeechVoiceLike,
} from '../src/simulator/speech';
import {
  buildResults,
  buildResultsCsv,
  statusLabel,
  winnerOf,
  type AircraftResult,
} from '../src/simulator/results';

const SPEC: AircraftSpec = {
  id: 'test',
  label: 'Test aircraft',
  gridPosition: 1,
  speedKmh: 372,
  roundingRadiusM: 20,
  cuts: [],
};

const PYLON_CYCLE: readonly PylonId[] = [1, 2, 3];
const HEAT_IDENTIFICATION = { round: 1, heat: 3 };

function msPerMetre(race: AircraftRace): number {
  return 1000 / (race.spec.speedKmh / 3.6);
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Straight one-dimensional path. The along-path coordinate is the flight distance, and each
 * pylon's signed distance is given by its function of that coordinate (default: always near side).
 */
function syntheticCourse(
  windows: readonly PassageWindow[],
  signed: Partial<Record<PylonId, (x: number) => number>>,
): Course {
  return {
    passageWindows: windows,
    pointAt: (s: number) => ({ x: s, y: 0, headingRad: 0 }),
    signedDistance: (pylon: PylonId, point: { x: number }) =>
      (signed[pylon] ?? (() => -1))(point.x),
  } as unknown as Course;
}

function windowOf(pylon: PylonId, startS: number, endS: number, corner = 1): PassageWindow {
  return { corner, lap: 1, pylon, startS, endS };
}

function windowAt(course: Course, index: number): PassageWindow {
  const window = course.passageWindows[index];
  if (!window) throw new Error(`No passage window at index ${String(index)}`);
  return window;
}

function singleLapCourse(pylon: PylonId, offsetM: number): Course {
  return createCourse({
    ...DEFAULT_COURSE_OPTIONS,
    sides: PROPOSED_F3D_SIDES,
    raceLaps: 1,
    cornerOffsetsM: { [cornerIndex(1, pylon)]: offsetM },
  });
}

describe('judging semantics', () => {
  // Replaces the obsolete window-only `signed-distance passages` tests. The judgement now comes from
  // `judgeCourse`, which applies the sequential B2 rules to the same signed-distance samples.
  describe('plane-crossing detection', () => {
    it('detects a near-to-far crossing at the zero signed distance', () => {
      const course = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => (x < 5 ? -1 : 1),
      });
      const crossings = detectCrossings(course, 10).filter((c) => c.pylon === 1);
      expect(crossings).toHaveLength(1);
      expect(crossings[0]?.inbound).toBe(true);
      expect(crossings[0]?.distanceM).toBeCloseTo(5, 1);
    });

    it('ignores a touch of the plane within the tolerance band', () => {
      const course = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => (x < 5 ? -1 : x <= 6 ? JUDGING_TOLERANCE_M / 2 : -1),
      });
      expect(detectCrossings(course, 10)).toEqual([]);
    });

    it('treats an excursion beyond the tolerance band as decisive', () => {
      const course = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => (x < 5 ? -1 : x <= 6 ? JUDGING_TOLERANCE_M * 2 : -1),
      });
      const crossings = detectCrossings(course, 10).filter((c) => c.pylon === 1);
      expect(crossings.map((c) => c.inbound)).toEqual([true, false]);
      expect(crossings[1]?.distanceM).toBeCloseTo(6, 1);
    });

    it('reports repeated crossings of one plane in order', () => {
      const course = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => {
          if (x < 2) return -1;
          if (x < 3) return 1;
          if (x < 4) return -1;
          return 1;
        },
      });
      const crossings = detectCrossings(course, 10).filter((c) => c.pylon === 1);
      expect(crossings.map((c) => c.inbound)).toEqual([true, false, true]);
      expect(crossings.map((c) => Math.round(c.distanceM))).toEqual([2, 3, 4]);
    });

    it('reports coincident P2 and P3 crossings at the same distance', () => {
      const course = syntheticCourse([windowOf(2, 0, 10)], {
        2: (x) => (x < 5 ? -1 : 1),
        3: (x) => (x < 5 ? -1 : 1),
      });
      const crossings = detectCrossings(course, 10);
      expect(crossings.map((c) => c.pylon).sort()).toEqual([2, 3]);
      crossings.forEach((c) => {
        expect(c.distanceM).toBeCloseTo(5, 1);
      });
    });
  });

  describe('sequential passage judging (B2)', () => {
    it('registers one valid result for a window despite repeated inbound crossings', () => {
      const course = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => {
          if (x < 2) return -1;
          if (x < 3) return 1;
          if (x < 4) return -1;
          return 1;
        },
      });
      const judgements = judgeCourse(course);
      expect(judgements).toHaveLength(1);
      expect(judgements[0]?.outcome).toBe('valid');
      expect(judgements[0]?.distanceM).toBeCloseTo(2, 1);
    });

    it('counts a crossing exactly at the window end and rejects one just beyond it', () => {
      const atEnd = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => (x < 10 ? -1 : 1),
      });
      expect(judgeCourse(atEnd)[0]?.outcome).toBe('valid');
      const beyond = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => (x < 10.5 ? -1 : 1),
      });
      expect(judgeCourse(beyond)[0]).toMatchObject({ outcome: 'cut', distanceM: 10 });
    });

    it('does not count a far-side start without a prior near-side sample', () => {
      const course = syntheticCourse([windowOf(1, 0, 10)], { 1: () => 1 });
      expect(judgeCourse(course)[0]).toMatchObject({ outcome: 'cut', distanceM: 10 });
    });

    it('does not treat a within-tolerance sample as a decisive near side', () => {
      const course = syntheticCourse([windowOf(1, 0, 10)], {
        1: (x) => (x < 5 ? -JUDGING_TOLERANCE_M / 2 : 1),
      });
      expect(judgeCourse(course)[0]?.outcome).toBe('cut');
    });

    it('does not associate an unrelated inbound crossing that precedes a missed window', () => {
      const course = syntheticCourse([windowOf(2, 0, 10, 1), windowOf(3, 20, 30, 2)], {
        3: (x) => (x < 5 ? -1 : 1),
      });
      expect(judgeCourse(course).map((j) => j.outcome)).toEqual(['cut', 'cut']);
    });

    it('carries a valid passage over so the next pylon may be judged before its window opens', () => {
      const course = syntheticCourse([windowOf(2, 0, 10, 1), windowOf(3, 11, 20, 2)], {
        2: (x) => (x < 8 ? -1 : 1),
        3: (x) => (x < 9 ? -1 : 1),
      });
      const judgements = judgeCourse(course);
      expect(judgements.map((j) => j.outcome)).toEqual(['valid', 'valid']);
      expect(judgements[1]?.distanceM).toBeCloseTo(9, 1);
    });

    it('does not associate a later-pylon crossing that precedes a carried-over valid passage', () => {
      const course = syntheticCourse([windowOf(2, 0, 10, 1), windowOf(3, 11, 20, 2)], {
        2: (x) => (x < 8 ? -1 : 1),
        3: (x) => (x < 6 ? -1 : 1),
      });
      expect(judgeCourse(course).map((j) => j.outcome)).toEqual(['valid', 'cut']);
    });

    it('judges the next pylon immediately after a cut', () => {
      const course = syntheticCourse(
        [windowOf(1, 0, 10, 1), windowOf(2, 11, 20, 2), windowOf(3, 21, 30, 3)],
        { 2: (x) => (x < 15 ? -1 : 1), 3: (x) => (x < 25 ? -1 : 1) },
      );
      const judgements = judgeCourse(course);
      expect(judgements.map((j) => j.outcome)).toEqual(['cut', 'valid', 'valid']);
      expect(judgements[1]?.distanceM).toBeCloseTo(15, 1);
      expect(judgements[2]?.distanceM).toBeCloseTo(25, 1);
    });
  });

  describe('course geometry', () => {
    it('validates every clean passage of a ten-lap heat, one result per window', () => {
      const race = courseForAircraft({ ...SPEC, cuts: [] });
      const judgements = judgeCourse(race);
      expect(judgements).toHaveLength(30);
      expect(judgements.every((j) => j.outcome === 'valid')).toBe(true);
      judgements.forEach((j, index) => {
        const window = windowAt(race, index);
        expect(j.corner).toBe(window.corner);
        expect(j.pylon).toBe(PYLON_CYCLE[index % 3]);
        expect(j.distanceM).toBeGreaterThanOrEqual(window.startS);
        expect(j.distanceM).toBeLessThanOrEqual(window.endS);
      });
    });

    it.each(PYLON_CYCLE)(
      'keeps wide and tight valid passages and cuts only a too-early pylon %i turn',
      (pylon) => {
        const corner = cornerIndex(1, pylon);
        const outcomes = (offsetM: number) =>
          judgeCourse(singleLapCourse(pylon, offsetM)).map((j) => [j.corner, j.outcome]);
        expect(outcomes(10)).toEqual([
          [1, 'valid'],
          [2, 'valid'],
          [3, 'valid'],
        ]);
        expect(outcomes(-12)).toEqual([
          [1, 'valid'],
          [2, 'valid'],
          [3, 'valid'],
        ]);
        expect(outcomes(-22)).toEqual([1, 2, 3].map((c) => [c, c === corner ? 'cut' : 'valid']));
      },
    );

    it.each(PYLON_CYCLE)(
      'a genuine cut at pylon %i on lap 1 leaves every other passage valid',
      (pylon) => {
        const race = courseForAircraft({ ...SPEC, cuts: [{ lap: 1, pylon }] });
        const outcomes = judgeCourse(race).map((j) => j.outcome);
        expect(outcomes).toHaveLength(30);
        expect(outcomes.filter((o) => o === 'cut')).toHaveLength(1);
        expect(outcomes[PYLON_CYCLE.indexOf(pylon)]).toBe('cut');
      },
    );

    it('judges a deep recovery at P2 as valid at P2 and valid at P3, both in their own windows', () => {
      const race = courseForAircraft({ ...SPEC, cuts: [], deepRecoveries: [{ lap: 1 }] });
      const judgements = judgeCourse(race);
      expect(judgements.slice(0, 3).map((j) => j.outcome)).toEqual(['valid', 'valid', 'valid']);
      const p2 = judgements[1];
      const p3 = judgements[2];
      expect(p2?.distanceM).toBeCloseTo(385.47, 1);
      expect(p3?.distanceM).toBeCloseTo(406.38, 1);
      expect((p3?.distanceM ?? 0) - (p2?.distanceM ?? 0)).toBeCloseTo(20.92, 1);
      expect(p3?.distanceM).toBeLessThan(windowAt(race, 2).startS);
    });

    it('judges a P2 cut followed by a valid P3', () => {
      const race = courseForAircraft({ ...SPEC, cuts: [{ lap: 1, pylon: 2 }] });
      const judgements = judgeCourse(race);
      expect(judgements.slice(0, 3).map((j) => j.outcome)).toEqual(['valid', 'cut', 'valid']);
      expect(judgements[2]?.distanceM).toBeCloseTo(411.71, 1);
    });

    it('keeps the P2 and P3 training turn intervals separate with a silent gap on every lap', () => {
      const race = buildAircraftRace({ ...SPEC, cuts: [] });
      const metresPerMs = SPEC.speedKmh / 3.6 / 1000;
      const intervals = race.turnIntervals;
      for (let lap = 0; lap < DEMO_LAP_COUNT; lap += 1) {
        const p2 = intervals[3 * lap + 1];
        const p3 = intervals[3 * lap + 2];
        expect(p2?.pylon).toBe(2);
        expect(p3?.pylon).toBe(3);
        const gapMs = (p3?.startMs ?? 0) - (p2?.endMs ?? 0);
        expect(gapMs * metresPerMs).toBeGreaterThan(15);
        expect(gapMs * metresPerMs).toBeLessThan(25);
      }
    });

    it('judges consecutive P2 and P3 cuts, with the next lap judged normally', () => {
      const race = courseForAircraft({
        ...SPEC,
        cuts: [
          { lap: 1, pylon: 2 },
          { lap: 1, pylon: 3 },
        ],
      });
      const outcomes = judgeCourse(race).map((j) => j.outcome);
      expect(outcomes.slice(0, 4)).toEqual(['valid', 'cut', 'cut', 'valid']);
      expect(outcomes.slice(4)).toEqual(Array<string>(26).fill('valid'));
    });

    it('judges missed passages at lap boundaries without affecting the following lap', () => {
      const race = courseForAircraft({
        ...SPEC,
        cuts: [
          { lap: 2, pylon: 1 },
          { lap: 5, pylon: 3 },
        ],
      });
      const cutIndices = judgeCourse(race)
        .map((j, index) => (j.outcome === 'cut' ? index : -1))
        .filter((index) => index >= 0);
      expect(cutIndices).toEqual([3, 14]);
      expect(judgeCourse(race).find((j) => j.outcome === 'cut')?.corner).toBe(4);
    });

    it('keeps independent judging for each aircraft in a shared heat', () => {
      const cutAircraft = courseForAircraft({ ...SPEC, cuts: [{ lap: 1, pylon: 2 }] });
      const cleanAircraft = courseForAircraft({ ...SPEC, id: 'clean', cuts: [] });
      expect(judgeCourse(cleanAircraft).every((j) => j.outcome === 'valid')).toBe(true);
      expect(judgeCourse(cutAircraft)[1]?.outcome).toBe('cut');
      expect(judgeCourse(cleanAircraft).every((j) => j.outcome === 'valid')).toBe(true);
    });

    it('flies left turns only, with heading continuous through a cut lap', () => {
      const race = courseForAircraft({
        ...SPEC,
        cuts: [
          { lap: 2, pylon: 1 },
          { lap: 5, pylon: 3 },
        ],
      });
      let previous = race.pointAt(0).headingRad;
      let totalTurnRad = 0;
      for (let s = 0.1; s < race.raceFinishS; s += 0.1) {
        const heading = race.pointAt(s).headingRad;
        let delta = heading - previous;
        while (delta > Math.PI) delta -= 2 * Math.PI;
        while (delta < -Math.PI) delta += 2 * Math.PI;
        expect(delta).toBeGreaterThanOrEqual(-1e-9);
        totalTurnRad += delta;
        previous = heading;
      }
      expect(totalTurnRad / (2 * Math.PI)).toBeCloseTo(10, 3);
    });
  });
});

describe('FAI F3D course geometry', () => {
  it('uses the confirmed triangle sides and derived perpendicular distance', () => {
    const course = createCourse({
      ...DEFAULT_COURSE_OPTIONS,
      sides: PROPOSED_F3D_SIDES,
      raceLaps: 10,
    });
    const { pylons } = course;
    expect(distance(pylons[1], pylons[2])).toBeCloseTo(180, 6);
    expect(distance(pylons[1], pylons[3])).toBeCloseTo(180, 6);
    expect(distance(pylons[2], pylons[3])).toBeCloseTo(40, 6);
    expect(course.perpendicularM).toBeCloseTo(178.885, 3);
    expect(course.nominalLapM).toBeCloseTo(400, 6);
  });

  it('places the Pylon 2 to 3 leg through the midpoint (-10, 0) of the near-side corridor', () => {
    const { course } = buildAircraftRace({ ...SPEC, cuts: [] });
    const p2Window = course.passageWindows[1];
    const p3Window = course.passageWindows[2];
    if (p2Window === undefined || p3Window === undefined) throw new Error('missing windows');
    let nearest = Infinity;
    for (let d = p2Window.endS; d <= p3Window.endS; d += 0.25) {
      const p = course.pointAt(d);
      nearest = Math.min(nearest, Math.hypot(p.x + 10, p.y));
    }
    expect(nearest).toBeLessThan(0.1);
  });

  it('flies the course counterclockwise with left-hand turns only', () => {
    const race = buildAircraftRace(SPEC);
    const { course } = race;
    let totalTurn = 0;
    let previous = course.pointAt(0).headingRad;
    for (let d = 0.5; d <= course.raceFinishS; d += 0.5) {
      const heading = course.pointAt(d).headingRad;
      const delta =
        ((((heading - previous + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) -
        Math.PI;
      expect(delta).toBeGreaterThanOrEqual(-1e-6);
      totalTurn += delta;
      previous = heading;
    }
    expect(totalTurn).toBeGreaterThan(2 * Math.PI * (DEMO_LAP_COUNT - 1));
  });

  it('uses a configurable rounding radius for each aircraft', () => {
    const tight = buildAircraftRace({ ...SPEC, roundingRadiusM: 19 });
    const wide = buildAircraftRace({ ...SPEC, roundingRadiusM: 21 });
    expect(tight.course.roundingRadiusM).toBe(19);
    expect(wide.course.raceFinishS).not.toBeCloseTo(tight.course.raceFinishS, 3);
  });

  it('measures actual flight distance above the nominal 4000 m race distance', () => {
    const race = buildAircraftRace(SPEC);
    expect(race.course.raceFinishS).toBeGreaterThan(race.course.nominalLapM * DEMO_LAP_COUNT);
  });
});

describe('judging-plane crossings and passages', () => {
  it('registers 30 ordered passages on a clean 10-lap race', () => {
    const race = buildAircraftRace(SPEC);
    const passages = race.events.filter((event) => event.kind === 'passage');
    expect(passages).toHaveLength(DEMO_LAP_COUNT * 3);
    expect(passages.map((event) => event.pylon)).toEqual(
      Array.from({ length: passages.length }, (_, i) => PYLON_CYCLE[i % 3]),
    );
    expect(race.cutTimesMs).toEqual([]);
    expect(timingAt(race, race.terminalMs).completedLaps).toBe(DEMO_LAP_COUNT);
  });

  it('reports outbound and inbound P1 judging-plane crossings in sequence', () => {
    const race = buildAircraftRace(SPEC);
    const crossings = detectCrossings(race.course, race.course.raceFinishS).filter(
      (crossing) => crossing.pylon === 1,
    );
    expect(crossings.some((crossing) => !crossing.inbound)).toBe(true);
    expect(crossings.some((crossing) => crossing.inbound)).toBe(true);
    expect(crossings.map((crossing) => crossing.inbound)).toEqual(
      crossings.map((_, i) => i % 2 === 0),
    );
  });
});

describe('TURN lamp and CUT latching', () => {
  it('lights the TURN lamp beyond P1 and extinguishes it on the return to the near side', () => {
    const race = buildAircraftRace(SPEC);
    const p1 = detectCrossings(race.course, race.course.raceFinishS).filter((c) => c.pylon === 1);
    const msPerM = msPerMetre(race);
    for (const crossing of p1) {
      const t = Math.round(crossing.distanceM * msPerM) + 5;
      expect(signalsAt(race, t).round).toBe(crossing.inbound ? 'on' : 'off');
    }
  });

  it('is off at the start and fully reset when the race is reset', () => {
    const race = buildAircraftRace({ ...SPEC, cuts: [{ lap: 1, pylon: 2 }] });
    expect(signalsAt(race, 0)).toEqual({ round: 'off', bar: false, dq: false });
    expect(signalsAt(race, null)).toEqual({ round: 'off', bar: false, dq: false });
  });

  it('latches the CUT bar after the first cut and keeps it for the rest of the race', () => {
    const race = buildAircraftRace({ ...SPEC, cuts: [{ lap: 3, pylon: 2 }] });
    expect(race.cutTimesMs).toHaveLength(1);
    const cutTime = race.cutTimesMs[0] ?? 0;
    expect(signalsAt(race, cutTime - 1).bar).toBe(false);
    expect(signalsAt(race, cutTime).bar).toBe(true);
    expect(signalsAt(race, race.terminalMs).bar).toBe(true);
    expect(signalsAt(race, race.terminalMs).round).not.toBe('blink');
  });

  it('blinks the round lamp and disqualifies the aircraft after a double cut', () => {
    const race = buildAircraftRace({
      ...SPEC,
      cuts: [
        { lap: 2, pylon: 1 },
        { lap: 6, pylon: 3 },
      ],
    });
    expect(race.dqTimeMs).not.toBeNull();
    expect(race.rawFinishMs).toBeNull();
    const after = signalsAt(race, race.terminalMs + 60_000);
    expect(after).toEqual({ round: 'blink', bar: true, dq: true });
    expect(timingAt(race, race.terminalMs).status).toBe('dq');
  });
});

describe('race timing, penalty and results', () => {
  it('derives lap times from speed and trajectory distance', () => {
    const race = buildAircraftRace(SPEC);
    const timing = timingAt(race, race.terminalMs);
    const rawSeconds = race.course.raceFinishS / (SPEC.speedKmh / 3.6);
    expect(timing.rawMs).not.toBeNull();
    expect(timing.rawMs ?? 0).toBeCloseTo(rawSeconds * 1000, -1);
    expect(timing.lapHistory.reduce((sum, lap) => sum + lap.timeMs, 0)).toBeLessThanOrEqual(
      timing.rawMs ?? 0,
    );
  });

  it('applies a one-lap demonstration penalty to a single-cut race and keeps raw time separate', () => {
    const scenario = createScenario('training', 'single-cut');
    const [aircraft] = scenario.aircraft;
    if (aircraft === undefined) throw new Error('missing aircraft');
    const timing = timingAt(aircraft.race, aircraft.race.terminalMs);
    expect(timing.status).toBe('finished');
    expect(timing.cutCount).toBe(1);
    const allLapTimes = timing.lapHistory.map((lap) => lap.timeMs);
    const cleanLapTimes = timing.lapHistory
      .filter((lap) => lap.cutCount === 0)
      .map((lap) => lap.timeMs);
    expect(timing.lapHistory[2]).toMatchObject({
      lap: 3,
      timeMs: Math.min(...allLapTimes),
      cutCount: 1,
    });
    expect(timing.lapHistory[2]?.p1ReactionMs).toBeTypeOf('number');
    expect(cleanLapTimes).toHaveLength(DEMO_LAP_COUNT - 1);
    expect(timing.bestCleanLapMs).toBe(Math.min(...cleanLapTimes));
    expect(timing.bestCleanLapMs).toBeGreaterThan(Math.min(...allLapTimes));
    expect(timing.averageLapMs).toBe(
      allLapTimes.reduce((sum, time) => sum + time, 0) / DEMO_LAP_COUNT,
    );
    expect(timing.penaltyMs).toBeCloseTo((timing.rawMs ?? 0) / DEMO_LAP_COUNT, 6);
    expect(timing.finalMs).toBeCloseTo((timing.rawMs ?? 0) + (timing.penaltyMs ?? 0), 6);
  });

  it('uses the judged lap on both sides of the lap timing boundary', () => {
    const race = buildAircraftRace({
      ...SPEC,
      cuts: [
        { lap: 1, pylon: 3 },
        { lap: 2, pylon: 1 },
      ],
    });
    const firstLapEnd = race.lapEndsMs[0] ?? 0;
    expect(race.cutTimesMs[0]).toBeLessThan(firstLapEnd);
    expect(race.dqTimeMs).toBeGreaterThan(firstLapEnd);
    expect(timingAt(race, firstLapEnd - 1).lapHistory).toEqual([]);
    const completed = timingAt(race, firstLapEnd);
    expect(completed.lapHistory).toMatchObject([{ lap: 1, timeMs: firstLapEnd, cutCount: 1 }]);
    expect(completed.lapHistory[0]?.p1ReactionMs).toBeTypeOf('number');
    expect(completed.bestCleanLapMs).toBeNull();
    expect(timingAt(race, race.terminalMs - 1).status).toBe('racing');
    expect(timingAt(race, race.terminalMs)).toMatchObject({
      status: 'dq',
      cutCount: 2,
      lapHistory: completed.lapHistory,
      bestCleanLapMs: null,
      terminalCutLap: 2,
    });
  });

  it('keeps cuts separate by aircraft and treats a deep P2 recovery as clean', () => {
    const heat = createScenario('heat', 'mixed');
    const results = buildResults(
      heat.aircraft,
      heatEndMs(heat.aircraft.map(({ race }) => race)),
      HEAT_IDENTIFICATION,
    );
    expect(
      results.map(({ lapHistory }) =>
        lapHistory.filter((lap) => lap.cutCount > 0).map((lap) => lap.lap),
      ),
    ).toEqual([[3], [], [7]]);

    const recovery = createScenario('training', 'deep-recovery');
    const [result] = buildResults(
      recovery.aircraft,
      heatEndMs(recovery.aircraft.map(({ race }) => race)),
      HEAT_IDENTIFICATION,
    );
    expect(result?.lapHistory.map((lap) => lap.cutCount)).toEqual(
      Array<number>(DEMO_LAP_COUNT).fill(0),
    );
    expect(result?.bestCleanLapMs).toBe(
      Math.min(...(result?.lapHistory.map((lap) => lap.timeMs) ?? [])),
    );
  });

  it('lets the penalty change the heat winner in the penalty-winner scenario', () => {
    const scenario = createScenario('heat', 'penalty-winner');
    const results = buildResults(
      scenario.aircraft,
      heatEndMs(scenario.aircraft.map((a) => a.race)),
      HEAT_IDENTIFICATION,
    );
    const fastestRaw = [...results].sort(
      (a, b) => (a.rawRaceTimeMs ?? Infinity) - (b.rawRaceTimeMs ?? Infinity),
    )[0];
    expect(fastestRaw?.label).toBe('Aircraft 1');
    expect(winnerOf(results)?.label).toBe('Aircraft 2');
  });

  it('ranks no double-cut aircraft and reports no winner when everyone is disqualified', () => {
    const scenario = createScenario('training', 'double-cut');
    const results = buildResults(
      scenario.aircraft,
      heatEndMs(scenario.aircraft.map((a) => a.race)),
      HEAT_IDENTIFICATION,
    );
    expect(results.every((result) => result.rank === null)).toBe(true);
    expect(winnerOf(results)).toBeNull();
    expect(statusLabel(results[0] ?? { status: 'dq', cutCount: 2 })).toBe(
      'Disqualified — Double cut',
    );
  });

  it('exports a CSV with one row per aircraft and consistent column counts', () => {
    const scenario = createScenario('heat', 'mixed');
    const results = buildResults(
      scenario.aircraft,
      heatEndMs(scenario.aircraft.map((a) => a.race)),
      HEAT_IDENTIFICATION,
    );
    const lines = buildResultsCsv(results, scenario.laps).trimEnd().split('\r\n');
    expect(lines).toHaveLength(results.length + 1);
    const columns = lines[0]?.split(',').length ?? 0;
    expect(lines[0]).toContain('penalty_ms');
    for (const line of lines.slice(1)) {
      expect(line.split(',')).toHaveLength(columns);
    }
  });
});

describe('P1 Reaction Time', () => {
  it('uses the accepted P1 entry and corresponding exit for each aircraft and judged lap', () => {
    const heat = createScenario('heat', 'single-cut');
    const results = buildResults(
      heat.aircraft,
      heatEndMs(heat.aircraft.map(({ race }) => race)),
      HEAT_IDENTIFICATION,
    );
    for (const [index, { race }] of heat.aircraft.entries()) {
      const { course } = race;
      const crossings = detectCrossings(course, course.raceFinishS);
      const toMs = (distance: number) => Math.round(distance * msPerMetre(race));
      const expected = judgeCourse(course)
        .filter((judgement) => judgement.pylon === 1)
        .map(({ outcome, distanceM, lap }) => {
          if (outcome === 'cut') return null;
          const exit = crossings.find(
            (crossing) =>
              crossing.pylon === 1 && !crossing.inbound && crossing.distanceM > distanceM,
          );
          if (!exit) throw new Error('missing P1 exit');
          const entryMs = toMs(distanceM);
          const exitMs = toMs(exit.distanceM);
          expect(race.p1Passages.get(lap)).toEqual({ entryMs, exitMs });
          return exitMs - entryMs;
        });
      expect(results[index]?.lapHistory.map(({ p1ReactionMs }) => p1ReactionMs)).toEqual(expected);
      const valid = expected.filter((ms) => ms !== null);
      expect(results[index]?.averageP1ReactionMs).toBe(
        valid.reduce((sum, ms) => sum + ms, 0) / valid.length,
      );
    }
    expect(results[1]?.lapHistory[2]).toMatchObject({ cutCount: 1, p1ReactionMs: null });
    expect(results[0]?.lapHistory[0]?.p1ReactionMs).not.toBe(
      results[2]?.lapHistory[0]?.p1ReactionMs,
    );
  });

  it('waits for the exit across a lap boundary and leaves a missing pair unavailable', () => {
    const race = buildAircraftRace(SPEC);
    const firstLapEnd = race.lapEndsMs[0] ?? 0;
    const p1Passages = new Map(race.p1Passages);
    const first = p1Passages.get(1);
    if (!first) throw new Error('missing first P1 passage');
    p1Passages.set(1, { ...first, exitMs: firstLapEnd + 1 });
    p1Passages.delete(2);
    const delayed = { ...race, p1Passages };

    expect(timingAt(delayed, firstLapEnd - 1).lapHistory).toEqual([]);
    expect(timingAt(delayed, firstLapEnd)).toMatchObject({
      lapHistory: [{ lap: 1, p1ReactionMs: null }],
      averageP1ReactionMs: null,
    });
    expect(timingAt(delayed, race.lapEndsMs[1] ?? 0)).toMatchObject({
      lapHistory: [
        { lap: 1, p1ReactionMs: firstLapEnd + 1 - first.entryMs },
        { lap: 2, p1ReactionMs: null },
      ],
      averageP1ReactionMs: firstLapEnd + 1 - first.entryMs,
    });
    expect(timingAt(delayed, null)).toMatchObject({ lapHistory: [], averageP1ReactionMs: null });
  });

  it('formats seconds to exactly two decimals and rounds half cents up', () => {
    expect([186, 172, 205, 200, 615, null].map(formatP1ReactionTime)).toEqual([
      '0.19',
      '0.17',
      '0.21',
      '0.20',
      '0.62',
      '—',
    ]);
  });
});

describe('session clock and manual cuts', () => {
  it('runs the 60 second preparation, starter jump and race clock with exact times', () => {
    let session: SessionState = startPreparation(createSession());
    session = advanceSession(session, 30_000, 1_000_000);
    expect(session.phase).toBe('preparing');
    session = starterJump(session);
    expect(session.remainingMs).toBe(10_000);
    session = advanceSession(session, 10_000, 1_000_000);
    expect(session.phase).toBe('racing');
    expect(session.raceMs).toBe(0);
  });

  it('plans a manual cut only at a passage that is safely ahead of the current race time', () => {
    const race = buildAircraftRace(SPEC);
    const plan = nextCutPlan(race, 0, CUT_LEAD_MS);
    expect(plan).not.toBeNull();
    const passage = race.events.find(
      (event) => event.kind === 'passage' && event.lap === plan?.lap && event.pylon === plan.pylon,
    );
    expect(passage?.timeMs ?? 0).toBeGreaterThan(CUT_LEAD_MS);
  });

  it('records a manually planned cut only when the affected lap completes', () => {
    const cleanRace = buildAircraftRace(SPEC);
    const now = (cleanRace.lapEndsMs[0] ?? 0) - 1;
    const plan = nextCutPlan(cleanRace, now, CUT_LEAD_MS);
    if (!plan) throw new Error('missing manual cut plan');
    const race = buildAircraftRace({ ...SPEC, cuts: [plan] });
    const cut = race.events.find((event) => event.kind === 'cut');
    if (!cut) throw new Error('missing registered cut');
    expect(cut).toMatchObject(plan);
    expect(timingAt(race, now)).toEqual(timingAt(cleanRace, now));
    expect(timingAt(race, cut.timeMs - 1).cutCount).toBe(0);
    expect(timingAt(race, cut.timeMs).cutCount).toBe(1);
    expect(timingAt(race, cut.timeMs).lapHistory).toHaveLength(cut.lap - 1);
    const completed = timingAt(race, race.lapEndsMs[cut.lap - 1] ?? 0);
    expect(completed.lapHistory.map((lap) => lap.cutCount)).toEqual([
      ...Array<number>(cut.lap - 1).fill(0),
      1,
    ]);
  });

  it('formats lap, clock, countdown and penalty values', () => {
    expect(formatRaceClock(1234)).toBe('0:01.23');
    expect(formatCountdown(9001)).toBe('10');
    expect(formatPenalty(null)).toBe('—');
    expect(formatPenalty(0)).toBe('—');
  });
});

describe('playback-speed independence', () => {
  /** Frame sizes spanning a fast display, a slow frame and a coarse step. */
  const FRAME_STEPS_MS = [16, 50, 250, 1000, 4000] as const;

  /** Steps the session clock like the page does and returns the official results at the heat end. */
  function officialResultsAt(
    scenario: ReturnType<typeof createScenario>,
    stepMs: number,
  ): { results: AircraftResult[]; finishMs: number } {
    const finishMs = heatEndMs(scenario.aircraft.map((entry) => entry.race));
    let session = starterJump(startPreparation(createSession()));
    session = advanceSession(session, STARTER_JUMP_TARGET_MS, finishMs);
    while (session.phase === 'racing') {
      session = advanceSession(session, stepMs, finishMs);
    }
    expect(session.phase).toBe('finished');
    expect(session.raceMs).toBe(finishMs);
    return { results: buildResults(scenario.aircraft, finishMs, HEAT_IDENTIFICATION), finishMs };
  }

  it.each([
    ['heat', 'mixed'],
    ['heat', 'penalty-winner'],
    ['training', 'deep-recovery'],
    ['training', 'double-cut'],
  ] as const)('gives identical official results for every frame size (%s / %s)', (mode, id) => {
    const scenario = createScenario(mode, id);
    const reference = buildResults(
      scenario.aircraft,
      heatEndMs(scenario.aircraft.map((e) => e.race)),
      HEAT_IDENTIFICATION,
    );
    for (const stepMs of FRAME_STEPS_MS) {
      expect(officialResultsAt(scenario, stepMs).results).toEqual(reference);
    }
  });
});

describe('staggered heat starts', () => {
  it('holds each aircraft at its start and uses local lap and crossing times', () => {
    const { aircraft } = createScenario('heat', 'clean');
    expect(aircraft.map(({ race }) => race.startOffsetMs)).toEqual([0, 1000, 2000]);
    expect(aircraft.map(({ race }) => aircraftElapsedMs(2000, race.startOffsetMs))).toEqual([
      2000, 1000, 0,
    ]);
    for (const entry of aircraft) {
      const { race } = entry;
      const { startOffsetMs } = race;
      const waiting = aircraftElapsedMs(startOffsetMs - 1, startOffsetMs);
      expect(waiting).toBeNull();
      expect(poseAt(race, waiting)).toEqual(poseAt(race, 0));
      expect(timingAt(race, waiting)).toMatchObject({
        status: 'ready',
        elapsedMs: 0,
        lapHistory: [],
      });
      expect(signalsAt(race, waiting)).toEqual({ round: 'off', bar: false, dq: false });
      const local = aircraftElapsedMs(startOffsetMs, startOffsetMs);
      expect(timingAt(race, local)).toMatchObject({ status: 'racing', elapsedMs: 0 });
      expect(poseAt(race, aircraftElapsedMs(startOffsetMs + 1, startOffsetMs))).not.toEqual(
        poseAt(race, 0),
      );

      const [first, second] = race.lapEndsMs;
      if (first === undefined || second === undefined) throw new Error('missing lap boundaries');
      const [atFirst] = buildResults([entry], startOffsetMs + first, HEAT_IDENTIFICATION);
      const [atSecond] = buildResults([entry], startOffsetMs + second, HEAT_IDENTIFICATION);
      expect(atFirst?.lapHistory).toMatchObject([
        { timeMs: first, elapsedMs: first, p1Passage: race.p1Passages.get(1) },
      ]);
      expect(atSecond?.lapHistory[1]).toMatchObject({
        timeMs: second - first,
        elapsedMs: second,
        p1Passage: race.p1Passages.get(2),
      });
    }
  });

  it('ranks a faster later starter by individual time even when it finishes later on the heat clock', () => {
    const first = buildAircraftRace(SPEC);
    const third = buildAircraftRace({ ...SPEC, id: 'later', gridPosition: 3, speedKmh: 375 });
    const finish = heatEndMs([first, third]);
    expect(finish).toBe(third.terminalMs + 2000);
    expect(first.terminalMs).toBeLessThan(finish);
    const entries = [first, third].map((race) => ({ spec: race.spec, race, course: race.course }));
    expect(buildResults(entries, finish - 1, HEAT_IDENTIFICATION)[1]?.status).toBe('racing');
    const results = buildResults(entries, finish, HEAT_IDENTIFICATION);
    expect(results.map(({ rawRaceTimeMs }) => rawRaceTimeMs)).toEqual([
      first.terminalMs,
      third.terminalMs,
    ]);
    expect(winnerOf(results)?.id).toBe('later');
  });
});

describe('audio feedback events', () => {
  /** Drives the audio cursor through the preparation, the race and the finish, like the page does. */
  function runAudio(
    race: AircraftRace,
    countdownSounds = true,
    stepMs = 50,
    passageCues = true,
  ): AudioEvent[] {
    const feed: AudioFeed = { id: race.spec.id, race };
    const sessions: SessionState[] = [];
    for (let remainingMs = 60_000; remainingMs >= 1_000; remainingMs -= 1_000) {
      sessions.push({ phase: 'preparing', remainingMs, raceMs: null });
    }
    sessions.push({ phase: 'racing', remainingMs: 0, raceMs: 0 });
    for (let t = stepMs; t < race.terminalMs; t += stepMs) {
      sessions.push({ phase: 'racing', remainingMs: 0, raceMs: t });
    }
    sessions.push({ phase: 'finished', remainingMs: 0, raceMs: race.terminalMs });

    let cursor = initialAudioCursor();
    const events: AudioEvent[] = [];
    for (const session of sessions) {
      const advance = advanceAudio(cursor, session, feed, { countdownSounds, passageCues });
      cursor = advance.cursor;
      events.push(...advance.events);
    }
    return events;
  }

  it('emits one passage beep per valid pylon passage and no passage beep for a cut', () => {
    const race = buildAircraftRace({ ...SPEC, cuts: [{ lap: 3, pylon: 2 }] });
    const passages = runAudio(race).flatMap((e) => (e.cue === 'passage' ? [e] : []));
    expect(passages).toHaveLength(29);
    expect(passages.some((e) => e.lap === 3 && e.pylon === 2)).toBe(false);
    const keys = passages.map((e) => `${String(e.lap)}-${String(e.pylon)}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('emits a single cut warning, then a double warning and no further events after disqualification', () => {
    const race = buildAircraftRace({
      ...SPEC,
      cuts: [
        { lap: 2, pylon: 1 },
        { lap: 6, pylon: 3 },
      ],
    });
    const events = runAudio(race);
    expect(events.filter((e) => e.cue === 'cut')).toHaveLength(1);
    expect(events.filter((e) => e.cue === 'double-cut')).toHaveLength(1);
    expect(events.some((e) => e.cue === 'finish')).toBe(false);
    const lastCut = events.findIndex((e) => e.cue === 'double-cut');
    expect(events.slice(lastCut + 1).some((e) => e.cue === 'passage')).toBe(false);
  });

  it('plays the countdown, start and single finish signal exactly once', () => {
    const race = buildAircraftRace(SPEC);
    const events = runAudio(race);
    const countdown = events.flatMap((e) => (e.cue === 'countdown' ? [e.secondsLeft] : []));
    expect(countdown).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
    expect(events.filter((e) => e.cue === 'start')).toHaveLength(1);
    expect(events.filter((e) => e.cue === 'finish')).toHaveLength(1);
  });

  it('emits exactly three starts on the common schedule regardless of selected pylon audio', () => {
    const { aircraft } = createScenario('heat', 'clean');
    const options = {
      countdownSounds: true,
      startOffsetsMs: aircraft.map(({ race }) => race.startOffsetMs),
    };
    let cursor = initialAudioCursor();
    const run = (raceMs: number, feed: AudioFeed | null) => {
      const advance = advanceAudio(
        cursor,
        { phase: 'racing', remainingMs: 0, raceMs },
        feed,
        options,
      );
      cursor = advance.cursor;
      return advance.events.filter((event) => event.cue === 'start');
    };
    const third = aircraft[2]?.race;
    if (!third) throw new Error('missing third aircraft');
    const feed = { id: third.spec.id, race: third };
    expect(run(0, null)).toEqual([{ cue: 'start', heatMs: 0 }]);
    expect(run(0, feed)).toEqual([]);
    expect(run(999, feed)).toEqual([]);
    expect(run(1000, feed)).toEqual([{ cue: 'start', heatMs: 1000 }]);
    expect(run(1999, null)).toEqual([]);
    expect(run(2000, null)).toEqual([{ cue: 'start', heatMs: 2000 }]);
    expect(run(2000, feed)).toEqual([]);
    expect(run(3000, feed)).toEqual([]);

    cursor = initialAudioCursor();
    expect(run(0, null)).toEqual([{ cue: 'start', heatMs: 0 }]);
    const reset = advanceAudio(cursor, createSession(), null, options);
    expect(reset.events).toEqual([]);
    cursor = reset.cursor;
    expect(run(0, null)).toEqual([{ cue: 'start', heatMs: 0 }]);
    expect(run(999, null)).toEqual([]);
  });

  it('suppresses countdown sounds when disabled and never replays events on repeated updates', () => {
    const race = buildAircraftRace(SPEC);
    expect(runAudio(race, false).some((e) => e.cue === 'countdown')).toBe(false);

    const feed: AudioFeed = { id: race.spec.id, race };
    const finished: SessionState = { phase: 'finished', remainingMs: 0, raceMs: race.terminalMs };
    const first = advanceAudio(initialAudioCursor(), finished, feed, { countdownSounds: true });
    const repeat = advanceAudio(first.cursor, finished, feed, { countdownSounds: true });
    expect(repeat.events).toEqual([]);
  });

  it('reports the same race events for fine and coarse playback steps', () => {
    const race = buildAircraftRace({ ...SPEC, cuts: [{ lap: 4, pylon: 3 }] });
    const withoutCountdown = (events: AudioEvent[]) => events.filter((e) => e.cue !== 'countdown');
    const fine = withoutCountdown(runAudio(race, true, 50));
    const coarse = withoutCountdown(runAudio(race, true, 1000));
    expect(coarse).toEqual(fine);
    expect(fine.filter((e) => e.cue === 'passage')).toHaveLength(29);
  });

  it('plays only the 10 second countdown beep after a starter jump', () => {
    const race = buildAircraftRace(SPEC);
    const feed: AudioFeed = { id: race.spec.id, race };
    const preparing = advanceAudio(
      initialAudioCursor(),
      { phase: 'preparing', remainingMs: 60_000, raceMs: null },
      feed,
      { countdownSounds: true },
    );
    const jumped = advanceAudio(
      preparing.cursor,
      { phase: 'preparing', remainingMs: STARTER_JUMP_TARGET_MS, raceMs: null },
      feed,
      { countdownSounds: true },
    );
    expect(jumped.events).toEqual([{ cue: 'countdown', secondsLeft: 10 }]);
  });

  it('does not replay earlier race events when the followed aircraft changes', () => {
    const race = buildAircraftRace(SPEC);
    const other = buildAircraftRace({ ...SPEC, id: 'other-aircraft' });
    const finished: SessionState = { phase: 'finished', remainingMs: 0, raceMs: race.terminalMs };
    const first = advanceAudio(
      initialAudioCursor(),
      finished,
      { id: race.spec.id, race },
      {
        countdownSounds: true,
      },
    );
    const switched = advanceAudio(
      first.cursor,
      finished,
      { id: other.spec.id, race: other },
      {
        countdownSounds: true,
      },
    );
    expect(switched.events).toEqual([]);
  });
  it('omits passage confirmations when disabled but keeps cut warnings', () => {
    const race = buildAircraftRace({
      ...SPEC,
      cuts: [
        { lap: 2, pylon: 1 },
        { lap: 6, pylon: 3 },
      ],
    });
    const events = runAudio(race, true, 50, false);
    expect(events.some((e) => e.cue === 'passage')).toBe(false);
    expect(events.filter((e) => e.cue === 'cut')).toHaveLength(1);
    expect(events.filter((e) => e.cue === 'double-cut')).toHaveLength(1);
  });
});

describe('continuous training turn tone', () => {
  it('starts one far-side interval at each valid passage, covering P1, P2 and P3', () => {
    const race = buildAircraftRace(SPEC);
    const passageTimes = race.events.flatMap((e) => (e.kind === 'passage' ? [e.timeMs] : []));
    expect(race.turnIntervals.map((i) => i.startMs)).toEqual(passageTimes);
    expect(new Set(race.turnIntervals.map((i) => i.pylon))).toEqual(new Set([1, 2, 3]));
  });

  it('ends every interval after it starts and reports the tone only inside an interval', () => {
    const race = buildAircraftRace(SPEC);
    const first = race.turnIntervals[0];
    if (first === undefined) throw new Error('expected a far-side interval');
    for (const interval of race.turnIntervals) {
      expect(interval.endMs).toBeGreaterThan(interval.startMs);
    }
    expect(turnPylonAt(race, first.startMs - 1)).toBeNull();
    expect(turnPylonAt(race, first.startMs)).toBe(first.pylon);
    expect(turnPylonAt(race, first.endMs - 1)).toBe(first.pylon);
    expect(turnPylonAt(race, first.endMs)).toBeNull();
    expect(turnPylonAt(race, null)).toBeNull();
  });

  it('lasts for the trajectory far-side time, so tight and wide turns differ', () => {
    const durations = (roundingRadiusM: number) =>
      buildAircraftRace({ ...SPEC, roundingRadiusM }).turnIntervals.map((i) => i.endMs - i.startMs);
    expect(durations(12)).not.toEqual(durations(35));
  });

  it('adds no tone for a genuine cut, and caps the tone at the disqualification time', () => {
    const single = buildAircraftRace({ ...SPEC, cuts: [{ lap: 3, pylon: 2 }] });
    expect(single.turnIntervals).toHaveLength(29);

    const disqualified = buildAircraftRace({
      ...SPEC,
      cuts: [
        { lap: 2, pylon: 1 },
        { lap: 6, pylon: 3 },
      ],
    });
    expect(disqualified.dqTimeMs).not.toBeNull();
    for (const interval of disqualified.turnIntervals) {
      expect(interval.startMs).toBeLessThanOrEqual(disqualified.terminalMs);
      expect(interval.endMs).toBeLessThanOrEqual(disqualified.terminalMs);
    }
  });
});

describe('continuous turn tone player', () => {
  /** Minimal Web Audio stand-in that records oscillators, so the tone lifecycle can be checked. */
  class FakeParam {
    value = 0;
    setValueAtTime(value: number) {
      this.value = value;
    }
    linearRampToValueAtTime(value: number) {
      this.value = value;
    }
    cancelScheduledValues() {
      // Nothing scheduled to cancel in the fake.
    }
  }
  class FakeNode {
    connect() {
      // Connections are not modelled.
    }
    disconnect() {
      // Connections are not modelled.
    }
  }
  class FakeOscillator extends FakeNode {
    type = 'sine';
    readonly frequency = new FakeParam();
    started = false;
    stopped = false;
    onended: (() => void) | null = null;
    start() {
      this.started = true;
    }
    stop() {
      this.stopped = true;
    }
  }
  class FakeGain extends FakeNode {
    readonly gain = new FakeParam();
  }
  class FakeAudioContext {
    state = 'suspended';
    currentTime = 0;
    readonly destination = new FakeNode();
    readonly oscillators: FakeOscillator[] = [];
    closed = false;
    createOscillator() {
      const oscillator = new FakeOscillator();
      this.oscillators.push(oscillator);
      return oscillator;
    }
    createGain() {
      return new FakeGain();
    }
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    close() {
      this.closed = true;
      this.state = 'closed';
      return Promise.resolve();
    }
  }

  /** Installs the fake and returns the contexts created by the player, in creation order. */
  function installFakeAudio(): FakeAudioContext[] {
    const contexts: FakeAudioContext[] = [];
    vi.stubGlobal('window', {
      AudioContext: class extends FakeAudioContext {
        constructor() {
          super();
          contexts.push(this);
        }
      },
    });
    return contexts;
  }

  const flushMicrotasks = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps a single steady 740 Hz tone across repeated starts and stops it cleanly', async () => {
    const contexts = installFakeAudio();
    const player = createSoundPlayer();
    player.unlock();
    await flushMicrotasks();
    const context = contexts[0];
    if (context === undefined) throw new Error('expected an audio context');

    player.startTurn();
    player.startTurn();
    expect(context.oscillators).toHaveLength(1);
    const [tone] = context.oscillators;
    expect(tone?.frequency.value).toBe(740);
    expect(tone?.started).toBe(true);

    player.stopTurn();
    player.stopTurn();
    expect(tone?.stopped).toBe(true);
  });

  it('starts a requested tone once the context resumes, and not after it is stopped', async () => {
    const contexts = installFakeAudio();
    const player = createSoundPlayer();
    player.startTurn();
    player.unlock();
    await flushMicrotasks();
    expect(contexts[0]?.oscillators).toHaveLength(1);

    const stoppedBeforeResume = createSoundPlayer();
    stoppedBeforeResume.startTurn();
    stoppedBeforeResume.stopTurn();
    stoppedBeforeResume.unlock();
    await flushMicrotasks();
    expect(contexts[1]?.oscillators ?? []).toHaveLength(0);
  });

  it('stops the tone on close and does not start a new one afterwards', async () => {
    const contexts = installFakeAudio();
    const player = createSoundPlayer();
    player.unlock();
    await flushMicrotasks();
    player.startTurn();
    player.close();
    expect(contexts[0]?.closed).toBe(true);
    expect(contexts[0]?.oscillators[0]?.stopped).toBe(true);
    player.startTurn();
    expect(contexts[0]?.oscillators).toHaveLength(1);
  });
});

describe('preparation and countdown cues', () => {
  it('announces preparation start once and counts down without a followed aircraft', () => {
    const steps: SessionState[] = [
      { phase: 'ready', remainingMs: 60_000, raceMs: null },
      { phase: 'preparing', remainingMs: 60_000, raceMs: null },
      { phase: 'preparing', remainingMs: 59_000, raceMs: null },
      { phase: 'preparing', remainingMs: 10_000, raceMs: null },
      { phase: 'preparing', remainingMs: 9_500, raceMs: null },
      { phase: 'preparing', remainingMs: 8_900, raceMs: null },
    ];
    let cursor = initialAudioCursor();
    const events: AudioEvent[] = [];
    for (const session of steps) {
      const advance = advanceAudio(cursor, session, null, { countdownSounds: true });
      cursor = advance.cursor;
      events.push(...advance.events);
    }
    expect(events).toEqual([
      { cue: 'prep-start' },
      { cue: 'countdown', secondsLeft: 10 },
      { cue: 'countdown', secondsLeft: 9 },
    ]);
  });

  it('does not repeat preparation start after a starter jump', () => {
    const race = buildAircraftRace(SPEC);
    const feed: AudioFeed = { id: race.spec.id, race };
    const started = advanceAudio(
      initialAudioCursor(),
      { phase: 'preparing', remainingMs: 60_000, raceMs: null },
      feed,
      { countdownSounds: true },
    );
    const jumped = advanceAudio(
      started.cursor,
      { phase: 'preparing', remainingMs: STARTER_JUMP_TARGET_MS, raceMs: null },
      feed,
      { countdownSounds: true },
    );
    expect(started.events).toEqual([{ cue: 'prep-start' }]);
    expect(jumped.events).toEqual([{ cue: 'countdown', secondsLeft: 10 }]);
  });
});

describe('spoken countdown', () => {
  /** Records calls in order so cancel-before-speak can be checked. */
  function recordingEngine(voices: SpeechVoiceLike[]) {
    const log: string[] = [];
    const errorHandlers: ((error: string) => void)[] = [];
    const engine: SpeechEngine = {
      cancel: () => {
        log.push('cancel');
      },
      getVoices: () => voices,
      speak: (text, _options, onError) => {
        log.push(`speak:${text}`);
        errorHandlers.push(onError);
      },
    };
    return { engine, log, errorHandlers };
  }

  const ENGLISH: SpeechVoiceLike = { name: 'Daniel', lang: 'en-GB' };

  it('maps countdown seconds to words and rejects other values', () => {
    expect(countdownWord(10)).toBe('ten');
    expect(countdownWord(1)).toBe('one');
    expect(countdownWord(0)).toBe('zero');
    expect(countdownWord(11)).toBeNull();
  });

  it('prefers an English voice and never picks a non-English one', () => {
    const voices = [
      { name: 'Samantha', lang: 'en-US' },
      { name: 'Thomas', lang: 'fr-FR' },
      ENGLISH,
    ];
    expect(pickVoice(voices)).toEqual(ENGLISH);
    expect(pickVoice([{ name: 'Thomas', lang: 'fr-FR' }])).toBeNull();
  });

  it('cancels queued speech before each new number so stale numbers never play', () => {
    const { engine, log } = recordingEngine([ENGLISH]);
    const speaker = createSpeaker(engine);
    expect(speaker.speak('ten')).toBe(true);
    expect(speaker.speak('nine')).toBe(true);
    expect(log).toEqual(['cancel', 'speak:ten', 'cancel', 'speak:nine']);
  });

  it('falls back to tones when speech is unavailable or has no voice', () => {
    expect(createSpeaker(null).speak('ten')).toBe(false);
    expect(createSpeaker(null).status().kind).toBe('tones');
    const { engine, log } = recordingEngine([]);
    const speaker = createSpeaker(engine);
    expect(speaker.speak('ten')).toBe(false);
    expect(log).toEqual([]);
    expect(speechStatusText(speaker.status())).toContain('Tones are used instead');
  });

  it('ignores cancellations caused by its own calls but switches to tones on a real error', () => {
    const { engine, errorHandlers } = recordingEngine([ENGLISH]);
    const speaker = createSpeaker(engine);
    speaker.speak('ten');
    errorHandlers[0]?.('canceled');
    expect(speaker.speak('nine')).toBe(true);
    errorHandlers[1]?.('network');
    expect(speaker.speak('eight')).toBe(false);
    expect(speaker.status().kind).toBe('tones');
  });
});

describe('demonstration scenarios', () => {
  it('scripts the single-cut training scenario on the requested lap and pylon', () => {
    const scenario = createScenario('training', 'single-cut');
    const [aircraft] = scenario.aircraft;
    expect(aircraft?.race.events.find((e) => e.kind === 'cut')).toMatchObject({ lap: 3, pylon: 2 });
  });

  it('keeps the heat scenarios to three aircraft with distinct radii', () => {
    const scenario = createScenario('heat', 'clean');
    expect(scenario.aircraft).toHaveLength(3);
    const radii = new Set(scenario.aircraft.map((a) => a.spec.roundingRadiusM));
    expect(radii.size).toBe(3);
  });
});
