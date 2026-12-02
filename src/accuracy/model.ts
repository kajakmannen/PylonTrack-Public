export interface Flight {
  distanceM: number;
  altitudeM: number;
  speedKmh: number;
  pitchDeg: number;
  crossingDeg: number;
}

export interface Receivers {
  separationM: number;
  rmsErrorNs: number;
}

export interface Estimate {
  sensitivityNsPerM: number;
  spatialM: number;
  normalSpeedMps: number;
  timingMs: number | null;
}

const LIGHT_SPEED_M_PER_NS = 0.299792458;
const MIN_NORMAL_SPEED_MPS = 1e-9;

export const normalFlight: Flight = {
  distanceM: 10,
  altitudeM: 15,
  speedKmh: 375,
  pitchDeg: 0,
  crossingDeg: 0,
};

export const defaultReceivers: Receivers = { separationM: 10, rmsErrorNs: 0.2 };

export const flightPresets = {
  'Normal F3D flight': normalFlight,
  'Very wide flight': { ...normalFlight, distanceM: 80 },
  'Very high flight': { ...normalFlight, altitudeM: 100 },
  '45° steep dive': { ...normalFlight, pitchDeg: -45 },
  '45° steep climb': { ...normalFlight, pitchDeg: 45 },
  'Shallow crossing': { ...normalFlight, crossingDeg: 75 },
  'Extreme combined flight': { ...normalFlight, distanceM: 80, altitudeM: 100, pitchDeg: -45 },
};

export function getScenarioName(flight: Flight): string {
  const preset = Object.entries(flightPresets).find(
    ([, candidate]) =>
      candidate.distanceM === flight.distanceM &&
      candidate.altitudeM === flight.altitudeM &&
      candidate.speedKmh === flight.speedKmh &&
      candidate.pitchDeg === flight.pitchDeg &&
      candidate.crossingDeg === flight.crossingDeg,
  );
  return preset?.[0] ?? 'Custom flight';
}

export function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function estimate(flight: Flight, receivers: Receivers): Estimate {
  const rangeM = Math.hypot(flight.distanceM, flight.altitudeM, receivers.separationM / 2);
  const sensitivityNsPerM = receivers.separationM / (rangeM * LIGHT_SPEED_M_PER_NS);
  const spatialM = receivers.rmsErrorNs / sensitivityNsPerM;
  const normalSpeedMps =
    (flight.speedKmh / 3.6) *
    Math.cos(radians(flight.pitchDeg)) *
    Math.cos(radians(flight.crossingDeg));
  const speedAcrossPlane = Math.abs(normalSpeedMps);
  const timingMs =
    speedAcrossPlane > MIN_NORMAL_SPEED_MPS ? (1000 * spatialM) / speedAcrossPlane : null;

  return { sensitivityNsPerM, spatialM, normalSpeedMps, timingMs };
}

export function timeDifferenceNs(xM: number, flight: Flight, receivers: Receivers): number {
  const half = receivers.separationM / 2;
  const d1 = Math.hypot(xM + half, flight.distanceM, flight.altitudeM);
  const d2 = Math.hypot(xM - half, flight.distanceM, flight.altitudeM);

  // Rationalize the range difference to preserve precision close to the plane.
  return (2 * xM * receivers.separationM) / ((d1 + d2) * LIGHT_SPEED_M_PER_NS);
}
