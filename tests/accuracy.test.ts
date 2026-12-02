import { describe, expect, it } from 'vitest';
import {
  defaultReceivers,
  estimate,
  flightPresets,
  normalFlight,
  timeDifferenceNs,
} from '../src/accuracy/model';

describe('accuracy explorer analytical model', () => {
  // Expected values are from the standalone Python model at full precision.
  it.each([
    {
      name: 'normal flight',
      flight: normalFlight,
      receivers: defaultReceivers,
      expected: [0.11217206649748167, 1.7829750868010454, 1.076851838375824, 104.16666666666666],
    },
    {
      name: 'extreme combined preset',
      flight: flightPresets['Extreme combined flight'],
      receivers: defaultReceivers,
      expected: [0.7684283651909846, 0.2602714957695402, 10.432529431346648, 73.6569563735987],
    },
    {
      name: 'combined limits with advanced settings',
      flight: { distanceM: 150, altitudeM: 150, speedKmh: 100, pitchDeg: -85, crossingDeg: 85 },
      receivers: { separationM: 2, rmsErrorNs: 2 },
      expected: [63.59629061378936, 0.03144837506554741, 301399.3208425547, 0.211003430385999],
    },
  ] as const)('matches all four Windows results for $name', ({ flight, receivers, expected }) => {
    const result = estimate(flight, receivers);
    expect(result.spatialM).toBeCloseTo(expected[0], 10);
    expect(result.sensitivityNsPerM).toBeCloseTo(expected[1], 10);
    expect(result.timingMs).toBeCloseTo(expected[2], 8);
    expect(result.normalSpeedMps).toBeCloseTo(expected[3], 10);
  });

  it('uses the exact signed signal difference and agrees with the local sensitivity', () => {
    const flight = flightPresets['Very wide flight'];
    const half = defaultReceivers.separationM / 2;
    const range = (x: number) => Math.hypot(x, flight.distanceM, flight.altitudeM);
    expect(timeDifferenceNs(0, flight, defaultReceivers)).toBe(0);
    expect(timeDifferenceNs(100, flight, defaultReceivers)).toBeCloseTo(
      (range(100 + half) - range(100 - half)) / 0.299792458,
      12,
    );
    expect(timeDifferenceNs(-100, flight, defaultReceivers)).toBe(
      -timeDifferenceNs(100, flight, defaultReceivers),
    );
    expect(timeDifferenceNs(0.000001, flight, defaultReceivers) / 0.000001).toBeCloseTo(
      estimate(flight, defaultReceivers).sensitivityNsPerM,
      12,
    );
  });

  it('reports no timing uncertainty when there is no motion across the plane', () => {
    expect(estimate({ ...normalFlight, crossingDeg: 90 }, defaultReceivers).timingMs).toBeNull();
  });
});
