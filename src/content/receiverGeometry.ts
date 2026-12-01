/**
 * Fixed conceptual geometry for the Stage 5 receiver illustration. Units are illustration units,
 * not metres, and the drawing is idealised. It is not a measurement-accuracy demonstration.
 *
 * The aircraft flies from left to right. RX1 is on the approach side, so the aircraft is closer to
 * RX1 before the judging plane and closer to RX2 after it.
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

export const PYLON: Point = { x: 160, y: 100 };
export const RX1: Point = { x: 70, y: 100 };
export const RX2: Point = { x: 250, y: 100 };

/** The aircraft flies this far above the receiver line in every panel. */
const FLIGHT_LINE_Y = PYLON.y - 40;

export type DistanceRelation = 'shorter' | 'equal' | 'longer';

export interface GeometryPanel {
  readonly id: 'before' | 'at' | 'after';
  readonly title: string;
  readonly aircraft: Point;
  /** How d1 (aircraft to RX1) compares with d2 (aircraft to RX2) in this panel. */
  readonly relation: DistanceRelation;
}

export const GEOMETRY_PANELS: readonly GeometryPanel[] = [
  {
    id: 'before',
    title: 'Before the judging plane',
    aircraft: { x: 100, y: FLIGHT_LINE_Y },
    relation: 'shorter',
  },
  {
    id: 'at',
    title: 'At the judging plane',
    aircraft: { x: PYLON.x, y: FLIGHT_LINE_Y },
    relation: 'equal',
  },
  {
    id: 'after',
    title: 'After the judging plane',
    aircraft: { x: 220, y: FLIGHT_LINE_Y },
    relation: 'longer',
  },
];

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function compareDistances(panel: GeometryPanel): DistanceRelation {
  const d1 = distance(panel.aircraft, RX1);
  const d2 = distance(panel.aircraft, RX2);
  if (Math.abs(d1 - d2) < 1e-9) return 'equal';
  return d1 < d2 ? 'shorter' : 'longer';
}
