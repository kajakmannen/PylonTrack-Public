import type { Estimate, Flight } from '../../accuracy/model';
import { normalFlight } from '../../accuracy/model';
import { Arrow, Segment, Span } from './plotElements';
import { colors, usePlotWidth } from './plot';

const measures = [
  {
    kind: 'spatial',
    name: 'Crossing position',
    title: 'Spatial uncertainty',
    question: 'How precisely can we locate the crossing?',
    detail:
      'How far before or after the plane the estimated crossing could typically appear. This spread represents one standard deviation (1σ).',
    accent: 'text-signal-cyan',
  },
  {
    kind: 'timing',
    name: 'Crossing timing',
    title: 'Timing uncertainty',
    question: 'How precisely can we time the crossing?',
    detail:
      'The typical uncertainty in when the aircraft crosses. Processing delay and turn-light response time are separate.',
    accent: 'text-blue-300',
  },
  {
    kind: 'sensitivity',
    name: 'Signal sensitivity',
    title: 'TDoA sensitivity',
    question: 'How clearly can the system see the crossing?',
    detail:
      'How much the difference in arrival time at the two receivers changes per metre across the plane. The percentage compares this with normal flight.',
    accent: 'text-signal-cyan',
  },
  {
    kind: 'speed',
    name: 'Speed across plane',
    title: 'Speed across the judging plane',
    question: 'How fast is the aircraft crossing the plane?',
    detail:
      'This is the part of the aircraft’s speed that carries it from one side of the plane to the other. Climbing, diving or flying nearly parallel to the plane reduces it.',
    accent: 'text-amber-300',
  },
] as const;

type Measure = (typeof measures)[number]['kind'];

const milliseconds = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const wholeMilliseconds = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

function timing(ms: number | null): string {
  if (ms === null) return 'Unavailable';
  return `±${(ms >= 1000 ? wholeMilliseconds : milliseconds).format(ms)} ms`;
}

function acrossKmh(mps: number): string {
  return `${(Math.abs(mps) * 3.6).toFixed(0)} km/h`;
}

const formatters: Record<Measure, (result: Estimate) => string> = {
  spatial: ({ spatialM }) =>
    spatialM < 1 ? `±${(spatialM * 100).toFixed(1)} cm` : `±${spatialM.toFixed(2)} m`,
  timing: ({ timingMs }) => timing(timingMs),
  sensitivity: ({ sensitivityNsPerM }) => `${sensitivityNsPerM.toFixed(3)} ns/m`,
  speed: ({ normalSpeedMps }) => acrossKmh(normalSpeedMps),
};

function sensitivityRatio(result: Estimate, normal: Estimate): number {
  return result.sensitivityNsPerM / normal.sensitivityNsPerM;
}

function ResultDiagram({
  kind,
  result,
  normal,
  totalSpeedMps,
}: {
  kind: Measure;
  result: Estimate;
  normal: Estimate;
  totalSpeedMps: number;
}) {
  const { ref, width } = usePlotWidth();
  const mid = width / 2;
  let drawing;

  switch (kind) {
    case 'spatial': {
      const half = Math.min(width * 0.34, 12 + 19 * Math.sqrt(result.spatialM));
      drawing = (
        <>
          <rect x={mid - half} y={5} width={2 * half} height={30} fill="#254a4e" />
          <Segment start={[15, 23]} end={[width - 15, 23]} color={colors.blue} />
          <Segment start={[mid, 4]} end={[mid, 36]} color={colors.cyan} weight={1.2} dashed />
          <Span start={[mid - half, 30]} end={[mid + half, 30]} color={colors.cyan} />
          <text x={mid} y={44} textAnchor="middle">
            Typical spread around the plane
          </text>
        </>
      );
      break;
    }
    case 'timing': {
      const half =
        result.timingMs === null ? 0 : Math.min(width * 0.37, 10 + 11 * result.timingMs ** 0.35);
      drawing = (
        <>
          <Segment start={[18, 22]} end={[width - 18, 22]} color={colors.grid} weight={1.5} />
          {half > 0 && <Span start={[mid - half, 22]} end={[mid + half, 22]} color={colors.blue} />}
          <circle cx={mid} cy={22} r={4} fill={colors.blue} />
          <text x={mid} y={42} textAnchor="middle">
            Estimated crossing instant
          </text>
        </>
      );
      break;
    }
    case 'sensitivity': {
      const ratio = sensitivityRatio(result, normal);
      const scale = Math.max(1.35, ratio * 1.07);
      const bar = width - 30;
      const comparison = 15 + bar / scale;
      drawing = (
        <>
          <Segment start={[15, 15]} end={[width - 15, 15]} color={colors.grid} weight={4} />
          <Segment
            start={[15, 15]}
            end={[15 + (bar * ratio) / scale, 15]}
            color={colors.cyan}
            weight={4}
          />
          <Segment start={[comparison, 7]} end={[comparison, 23]} color={colors.ink} weight={1.5} />
          <text x={comparison} y={41} textAnchor="middle">
            Normal
          </text>
        </>
      );
      break;
    }
    case 'speed': {
      const fraction = Math.min(1, Math.abs(result.normalSpeedMps) / totalSpeedMps);
      const length = Math.min(width * 0.38, 104);
      const across = length * fraction;
      const lift = Math.min(21, length * Math.sqrt(1 - fraction ** 2));
      drawing = (
        <>
          {lift >= 1 ? (
            <>
              <Arrow start={[15, 32]} end={[15 + across, 32 - lift]} color={colors.blue} />
              <Segment
                start={[15 + across, 32 - lift]}
                end={[15 + across, 32]}
                color={colors.grid}
                dashed
              />
            </>
          ) : (
            <Arrow start={[15, 25]} end={[15 + across, 25]} color={colors.blue} />
          )}
          <Arrow
            start={[15, 32]}
            end={[15 + Math.max(across, 1), 32]}
            color={colors.amber}
            head={Math.min(7, across)}
          />
          <text x={width - 10} y={17} fill={colors.blue} textAnchor="end">
            Total
          </text>
          <text x={width - 10} y={34} fill={colors.amber} textAnchor="end">
            Across plane
          </text>
        </>
      );
      break;
    }
  }

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      width="100%"
      height={47}
      viewBox={[0, 0, width, 47].join(' ')}
      className="block rounded-md"
      fontSize={10}
      fill={colors.muted}
    >
      <rect width={width} height={47} fill={colors.background} />
      {drawing}
    </svg>
  );
}

export function CrossingResults({
  result,
  normal,
  flight,
  scenarioName,
}: {
  result: Estimate;
  normal: Estimate;
  flight: Flight;
  scenarioName: string;
}) {
  const values: Record<Measure, string> = {
    spatial: formatters.spatial(result),
    timing: formatters.timing(result),
    sensitivity: `${(sensitivityRatio(result, normal) * 100).toFixed(0)}%`,
    speed: formatters.speed(result),
  };
  const subtitles: Record<Measure, string> = {
    spatial: '1σ',
    timing:
      result.timingMs === null
        ? 'No motion across the plane'
        : `±${String(Number((result.timingMs / 1000).toPrecision(3)))} s`,
    sensitivity: `${formatters.sensitivity(result)} · share of normal sensitivity`,
    speed: `${Math.abs(result.normalSpeedMps).toFixed(1)} m/s`,
  };

  return (
    <section aria-labelledby="crossing-results">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="crossing-results" className="font-display text-xl font-bold">
          Estimated crossing results
        </h2>
        <p className="text-xs text-graphite-300">{scenarioName}</p>
      </div>
      <div className="grid gap-2.5 @md:grid-cols-2 @min-[55rem]:grid-cols-4">
        {measures.map(({ kind, title, question, detail, accent }) => (
          <article
            key={kind}
            aria-labelledby={`measure-${kind}`}
            className="min-w-0 rounded-panel border border-graphite-600 bg-graphite-850 p-3"
          >
            <h3 id={`measure-${kind}`} className="min-h-10 text-sm leading-5 font-semibold">
              {question}
            </h3>
            <p
              className={`mt-1 font-display leading-tight font-bold tabular-nums ${accent} ${values[kind].length > 10 ? 'text-2xl' : 'text-[clamp(1.375rem,4vw,1.9rem)]'}`}
            >
              {values[kind]}
            </p>
            <p className="mt-1.5 mb-2 min-h-8 text-xs leading-4 text-graphite-300">
              {title} · {subtitles[kind]}
            </p>
            <ResultDiagram
              kind={kind}
              result={result}
              normal={normal}
              totalSpeedMps={flight.speedKmh / 3.6}
            />
            <p className="mt-2 text-xs leading-relaxed text-graphite-300">{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function change(current: number | null, reference: number | null): string {
  if (current === null || reference === null) return '—';
  const percent = (current / reference - 1) * 100;
  if (Math.abs(percent) < 0.05) return 'Same';
  return `${percent < 0 ? '−' : '+'}${Math.abs(percent).toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

function explain(flight: Flight, result: Estimate, normal: Estimate): string {
  const places: string[] = [];
  const motion: string[] = [];
  if (flight.altitudeM !== normalFlight.altitudeM)
    places.push(`${String(flight.altitudeM)} m above the receivers`);
  if (flight.distanceM !== normalFlight.distanceM)
    places.push(`${String(flight.distanceM)} m along the judging plane from the pylon`);
  if (flight.pitchDeg)
    motion.push(
      `${flight.pitchDeg > 0 ? 'climbing' : 'diving'} at ${String(Math.abs(flight.pitchDeg))}°`,
    );
  if (flight.crossingDeg)
    motion.push(`crossing at ${String(flight.crossingDeg)}° from straight across`);
  if (flight.speedKmh !== normalFlight.speedKmh)
    motion.push(`flying at ${String(flight.speedKmh)} km/h`);

  if (!places.length && !motion.length) {
    return 'The aircraft flies level and straight across at 375 km/h, 10 m from the pylon and 15 m above the receivers. Its radio paths are equal at the crossing. This is the normal-flight reference for the current system settings.';
  }

  const sentences: string[] = [];
  if (places.length) {
    const ratio = (sensitivityRatio(result, normal) * 100).toFixed(0);
    sentences.push(
      `The aircraft crosses ${places.join(' and ')}. The theoretical crossing stays at the plane, with ${ratio}% of normal signal sensitivity.`,
    );
  }
  if (motion.length) {
    sentences.push(
      `The aircraft is ${motion.join(', ')} and moves across the plane at ${acrossKmh(result.normalSpeedMps)}. Direction and speed affect timing uncertainty at the same crossing location.`,
    );
  }
  if (result.timingMs !== null && normal.timingMs !== null) {
    sentences.push(
      `Estimated timing uncertainty is ${(result.timingMs / normal.timingMs).toFixed(2)}× normal.`,
    );
  } else {
    sentences.push('A timing estimate requires motion across the plane.');
  }
  return sentences.join(' ');
}

const measureKeys = {
  spatial: 'spatialM',
  timing: 'timingMs',
  sensitivity: 'sensitivityNsPerM',
  speed: 'normalSpeedMps',
} as const;

export function NormalComparison({
  result,
  normal,
  flight,
}: {
  result: Estimate;
  normal: Estimate;
  flight: Flight;
}) {
  return (
    <section
      className="min-w-0 rounded-panel border border-graphite-600 bg-graphite-850 p-3"
      aria-labelledby="accuracy-comparison"
    >
      <h3 id="accuracy-comparison" className="mb-2 text-sm font-bold">
        Compared with normal flight
      </h3>
      <table
        className="w-full text-left text-xs leading-4 tabular-nums"
        aria-labelledby="accuracy-comparison"
      >
        <thead className="text-graphite-300">
          <tr>
            {['Measure', 'Normal flight', 'Current scenario', 'Change'].map((heading) => (
              <th key={heading} scope="col" className="pr-1 pb-1.5 font-normal last:pr-0">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {measures.map(({ kind, name }) => (
            <tr key={kind}>
              <th scope="row" className="py-1 pr-1 font-medium text-graphite-300">
                {name}
              </th>
              <td className="py-1 pr-1">{formatters[kind](normal)}</td>
              <td className="py-1 pr-1">{formatters[kind](result)}</td>
              <td className="py-1 font-semibold text-signal-cyan">
                {change(result[measureKeys[kind]], normal[measureKeys[kind]])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h4 className="mt-2 border-t border-graphite-700 pt-2 text-sm font-bold">
        What changes in this flight?
      </h4>
      <p className="mt-1.5 text-xs leading-relaxed text-graphite-300">
        {explain(flight, result, normal)}
      </p>
    </section>
  );
}
