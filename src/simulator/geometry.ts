/**
 * Conceptual F3D-style triangular course geometry.
 *
 * Coordinates are in metres, y-up. Aircraft fly counterclockwise (P1 → P2 → P3 → P1) and turn
 * left only, keeping each pylon on their left. Each corner is a constant-radius left turn whose
 * centre sits on its pylon, moved by a nominal shift for Pylon 2 and 3 corners and optionally
 * displaced along that pylon's far-side normal; scripted cuts displace the centre towards the
 * course interior.
 * This is a conceptual demonstration geometry, not an official course drawing.
 */

export type PylonId = 1 | 2 | 3;

export const PYLON_IDS: readonly PylonId[] = [1, 2, 3];

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface PathPose extends Point {
  /** Direction of travel in radians, measured counterclockwise from the +x axis. */
  readonly headingRad: number;
}

export interface CourseSides {
  readonly pylon1ToPylon2M: number;
  readonly pylon1ToPylon3M: number;
  readonly pylon2ToPylon3M: number;
}

export interface CourseOptions {
  readonly sides: CourseSides;
  /** Default rounding radius of every pylon turn. */
  readonly roundingRadiusM: number;
  /** Distance along the Pylon 3 to Pylon 1 leg from its start to the start/finish line. */
  readonly startLineOffsetM: number;
  /** Laps in the race. The flight path extends two laps further so a disqualified aircraft can keep flying. */
  readonly raceLaps: number;
  /**
   * Displacement of a corner's turn centre along its pylon's far-side normal, keyed by corner
   * index (see cornerIndex). Negative values move the turn towards the course interior.
   */
  readonly cornerOffsetsM?: Readonly<Record<number, number>>;
  /**
   * Free two-dimensional displacement of a corner's turn centre, keyed by corner index, applied
   * in addition to cornerOffsetsM. Used for the scripted deep-recovery demonstration. Centres
   * move freely, but every edge stays tangent to its neighbouring turns and turns stay left-handed.
   */
  readonly cornerShiftsM?: Readonly<Record<number, Point>>;
}

/** A pylon's passage window: the flight path from the end of the previous turn to the end of this turn. */
export interface PassageWindow {
  /** Corner index (see cornerIndex). */
  readonly corner: number;
  /** One-based lap in which the passage is judged. */
  readonly lap: number;
  readonly pylon: PylonId;
  /** Start of the window along the flight path from the start/finish line, in metres. */
  readonly startS: number;
  /** End of the window along the flight path from the start/finish line, in metres. */
  readonly endS: number;
}

export interface CourseBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

export interface JudgingPlane {
  readonly pylon: PylonId;
  readonly point: Point;
  /** Unit normal pointing towards the far side of the plane. */
  readonly farNormal: Point;
}

export interface Course {
  readonly sides: CourseSides;
  readonly pylons: Readonly<Record<PylonId, Point>>;
  /** Distance from Pylon 1 perpendicular to the Pylon 2 to 3 side. */
  readonly perpendicularM: number;
  readonly roundingRadiusM: number;
  readonly raceLaps: number;
  /** Nominal lap distance: the sum of the three course sides, excluding pylon rounding. */
  readonly nominalLapM: number;
  /** Judging planes for each pylon. Positive signed distance means the far side. */
  readonly judgingPlanes: Readonly<Record<PylonId, JudgingPlane>>;
  /** Start of each lap along the flight path, measured from the start/finish line. Index 0 is lap 1. */
  readonly lapStartS: readonly number[];
  /** Flight-path distance at which the race finishes. */
  readonly raceFinishS: number;
  /** Judging window of every raced corner, in order. Windows are consecutive and do not overlap. */
  readonly passageWindows: readonly PassageWindow[];
  /** Flight-path distance available to aircraft, measured from the start/finish line. */
  readonly pathLengthS: number;
  readonly bounds: CourseBounds;
  signedDistance(pylon: PylonId, point: Point): number;
  /** Pose at a distance from the start/finish line. Clamped to the available path. */
  pointAt(distanceM: number): PathPose;
}

type Segment =
  | {
      readonly kind: 'line';
      readonly start: Point;
      readonly headingRad: number;
      readonly sStart: number;
      readonly length: number;
    }
  | {
      readonly kind: 'arc';
      readonly center: Point;
      readonly radius: number;
      readonly startAngle: number;
      readonly sStart: number;
      readonly length: number;
    };

/** Sides of the F3D-style course from the FAI F3 2026 dimensions (section 5.2.16). */
export const PROPOSED_F3D_SIDES: CourseSides = {
  pylon1ToPylon2M: 180,
  pylon1ToPylon3M: 180,
  pylon2ToPylon3M: 40,
};

/** Demonstration defaults. The 20 m radius and 30 m start-line offset are simulation assumptions. */
export const DEFAULT_COURSE_OPTIONS: Omit<CourseOptions, 'raceLaps'> = {
  sides: PROPOSED_F3D_SIDES,
  roundingRadiusM: 20,
  startLineOffsetM: 30,
};

const TWO_PI = 2 * Math.PI;
const SQRT_HALF = Math.SQRT1_2;

/**
 * Nominal displacement of every Pylon 2 and Pylon 3 turn centre. It moves the Pylon 2 to 3 leg
 * to x = -10 m, so the leg no longer runs through the judging-plane intersection at the origin.
 * The aircraft is then on the near side of both planes for a short interval between the P2 and
 * P3 passages, which keeps the two training turn tones separate.
 */
export const NOMINAL_P2_P3_CENTRE_SHIFT_M: Point = { x: 10, y: 0 };

/** Far-side normals. Each points outside the course, away from the interior and the other pylons. */
const FAR_NORMALS: Readonly<Record<PylonId, Point>> = {
  1: { x: 1, y: 0 },
  2: { x: -SQRT_HALF, y: SQRT_HALF },
  3: { x: -SQRT_HALF, y: -SQRT_HALF },
};

function normaliseAngle(angle: number): number {
  return ((angle % TWO_PI) + TWO_PI) % TWO_PI;
}

function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new RangeError(`Index ${String(index)} is out of range.`);
  return item;
}

function isPositive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function assertValidSides(sides: CourseSides): void {
  const { pylon1ToPylon2M: a, pylon1ToPylon3M: b, pylon2ToPylon3M: c } = sides;
  if (![a, b, c].every(isPositive)) {
    throw new RangeError('Course side lengths must be positive finite numbers.');
  }
  if (a + b <= c || a + c <= b || b + c <= a) {
    throw new RangeError('Course side lengths do not form a triangle.');
  }
}

/**
 * Places the pylons with Pylon 1 on the right (+x) and Pylon 2 above Pylon 3.
 * Flying P1 → P2 → P3 is counterclockwise in this frame.
 */
function placePylons(sides: CourseSides): Record<PylonId, Point> {
  const a = sides.pylon1ToPylon2M;
  const b = sides.pylon1ToPylon3M;
  const c = sides.pylon2ToPylon3M;
  // Local frame: Pylon 3 at the origin, Pylon 2 at (c, 0), Pylon 1 at (along, height).
  const along = (b * b + c * c - a * a) / (2 * c);
  const height = Math.sqrt(b * b - along * along);
  return {
    1: { x: height, y: along - c / 2 },
    2: { x: 0, y: c / 2 },
    3: { x: 0, y: -c / 2 },
  };
}

function sub(a: Point, b: Point): Point {
  return { x: a.x - b.x, y: a.y - b.y };
}

function add(a: Point, b: Point): Point {
  return { x: a.x + b.x, y: a.y + b.y };
}

function scale(v: Point, k: number): Point {
  return { x: v.x * k, y: v.y * k };
}

/**
 * Corner index of a pylon rounding in a lap. Corner 0 is the Pylon 3 rounding before the
 * first lap; lap k uses corners 3(k-1)+1 (P1), 3(k-1)+2 (P2) and 3(k-1)+3 (P3).
 */
export function cornerIndex(lap: number, pylon: PylonId): number {
  return 3 * (lap - 1) + pylon;
}

/** Pylon rounded at a corner index. */
function pylonOfCorner(corner: number): PylonId {
  if (corner % 3 === 1) return 1;
  if (corner % 3 === 2) return 2;
  return 3;
}

/** Builds the course and its flight path. Throws on invalid dimensions. */
export function createCourse(options: CourseOptions): Course {
  const {
    sides,
    roundingRadiusM,
    startLineOffsetM,
    raceLaps,
    cornerOffsetsM = {},
    cornerShiftsM = {},
  } = options;
  assertValidSides(sides);
  if (!isPositive(roundingRadiusM)) {
    throw new RangeError('Rounding radius must be a positive finite number.');
  }
  if (!Number.isInteger(raceLaps) || raceLaps < 1) {
    throw new RangeError('Race laps must be a positive integer.');
  }
  const pylons = placePylons(sides);
  const edgeCount = 3 * (raceLaps + 2);

  // Each corner's turn centre sits on its pylon, displaced along that pylon's far normal by the corner offset.
  const centres = Array.from({ length: edgeCount + 1 }, (_, c) => {
    const pylon = pylonOfCorner(c);
    const nominal = pylon === 1 ? { x: 0, y: 0 } : NOMINAL_P2_P3_CENTRE_SHIFT_M;
    const shift = cornerShiftsM[c] ?? { x: 0, y: 0 };
    return add(
      add(add(pylons[pylon], scale(FAR_NORMALS[pylon], cornerOffsetsM[c] ?? 0)), nominal),
      shift,
    );
  });

  // Each edge is the common external tangent of two equal-radius turns, so it is parallel to the centre-to-centre line.
  const edges = Array.from({ length: edgeCount }, (_, c) => {
    const delta = sub(at(centres, c + 1), at(centres, c));
    const length = Math.hypot(delta.x, delta.y);
    const direction = scale(delta, 1 / length);
    return {
      normal: { x: direction.y, y: -direction.x },
      length,
      headingRad: Math.atan2(direction.y, direction.x),
    };
  });

  const segments: Segment[] = [];
  const edgeStartS: number[] = [];
  let s = 0;
  for (let c = 0; c < edgeCount; c += 1) {
    if (c > 0) {
      const incoming = at(edges, c - 1).normal;
      const outgoing = at(edges, c).normal;
      const startAngle = Math.atan2(incoming.y, incoming.x);
      const sweep = normaliseAngle(Math.atan2(outgoing.y, outgoing.x) - startAngle);
      const radius = roundingRadiusM;
      const length = radius * sweep;
      segments.push({
        kind: 'arc',
        center: at(centres, c),
        radius,
        startAngle,
        sStart: s,
        length,
      });
      s += length;
    }
    const edge = at(edges, c);
    edgeStartS.push(s);
    segments.push({
      kind: 'line',
      start: add(at(centres, c), scale(edge.normal, roundingRadiusM)),
      headingRad: edge.headingRad,
      sStart: s,
      length: edge.length,
    });
    s += edge.length;
  }

  const totalS = s;
  if (!(startLineOffsetM > 0) || startLineOffsetM >= at(edges, 0).length) {
    throw new RangeError('Start line offset must lie on the Pylon 3 to Pylon 1 leg.');
  }

  // Distances are measured from the start/finish line. Absolute path distance = relative + offset.
  const lapStartS = Array.from({ length: raceLaps + 2 }, (_, k) => at(edgeStartS, 3 * k));

  // Each pylon's passage window runs from the start of the preceding leg to the end of its turn.
  // Windows are consecutive, so every corner is judged in exactly one window.
  const passageWindows: PassageWindow[] = Array.from({ length: 3 * raceLaps }, (_, i) => {
    const corner = i + 1;
    return {
      corner,
      lap: Math.ceil(corner / 3),
      pylon: pylonOfCorner(corner),
      startS: at(edgeStartS, corner - 1) - startLineOffsetM,
      endS: at(edgeStartS, corner) - startLineOffsetM,
    };
  });

  const pointAt = (distanceM: number): PathPose => {
    const absolute = Math.min(Math.max(distanceM + startLineOffsetM, 0), totalS);
    const segment =
      segments.find((candidate) => absolute <= candidate.sStart + candidate.length) ??
      at(segments, segments.length - 1);
    const t = Math.max(0, absolute - segment.sStart);
    if (segment.kind === 'line') {
      const direction = { x: Math.cos(segment.headingRad), y: Math.sin(segment.headingRad) };
      return { ...add(segment.start, scale(direction, t)), headingRad: segment.headingRad };
    }
    const angle = segment.startAngle + t / segment.radius;
    return {
      x: segment.center.x + segment.radius * Math.cos(angle),
      y: segment.center.y + segment.radius * Math.sin(angle),
      headingRad: angle + Math.PI / 2,
    };
  };

  const judgingPlanes: Record<PylonId, JudgingPlane> = {
    1: { pylon: 1, point: pylons[1], farNormal: { ...FAR_NORMALS[1] } },
    2: { pylon: 2, point: pylons[2], farNormal: { ...FAR_NORMALS[2] } },
    3: { pylon: 3, point: pylons[3], farNormal: { ...FAR_NORMALS[3] } },
  };

  const xs = PYLON_IDS.map((id) => pylons[id].x);
  const ys = PYLON_IDS.map((id) => pylons[id].y);
  const pad = roundingRadiusM;

  return {
    sides,
    pylons,
    perpendicularM: pylons[1].x,
    roundingRadiusM,
    raceLaps,
    nominalLapM: sides.pylon1ToPylon2M + sides.pylon1ToPylon3M + sides.pylon2ToPylon3M,
    judgingPlanes,
    lapStartS,
    raceFinishS: at(lapStartS, raceLaps),
    passageWindows,
    pathLengthS: totalS - startLineOffsetM,
    bounds: {
      minX: Math.min(...xs) - pad,
      maxX: Math.max(...xs) + pad,
      minY: Math.min(...ys) - pad,
      maxY: Math.max(...ys) + pad,
    },
    signedDistance(pylon, point) {
      const plane = judgingPlanes[pylon];
      return (
        plane.farNormal.x * (point.x - plane.point.x) +
        plane.farNormal.y * (point.y - plane.point.y)
      );
    },
    pointAt,
  };
}
