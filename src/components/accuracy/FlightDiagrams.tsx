import { useId } from 'react';
import { radians, type Flight, type Receivers } from '../../accuracy/model';
import { Arrow, Segment, Span } from './plotElements';
import { colors, move, usePlotWidth, type Point } from './plot';

const height = 178;

function Aircraft({ at, angle }: { at: Point; angle: number }) {
  return (
    <path
      d="M16 0 6-2.5-1-3-9-12h-4l4 9-5 1-4-4h-3l2 6-2 6h3l4-4 5 1-4 9h4l8-9 7-.5Z"
      fill={colors.ink}
      transform={`translate(${at.join(' ')}) rotate(${String(angle)})`}
    />
  );
}

function Pylon({ at }: { at: Point }) {
  return (
    <g transform={`translate(${at.join(' ')})`}>
      <path d="M0-8 6 5H-6Z" fill={colors.amber} />
      <Segment start={[-3, 0]} end={[3, 0]} color={colors.background} weight={1.4} />
    </g>
  );
}

function Receiver({ at, name }: { at: Point; name: string }) {
  return (
    <g transform={`translate(${at.join(' ')})`}>
      <circle r={5} fill="#213d60" stroke={colors.blue} strokeWidth={1.5} />
      <path d="M-2 0H2M0-2V2" stroke={colors.ink} />
      <text y={18} textAnchor="middle" fill={colors.blue} fontWeight={600}>
        {name}
      </text>
    </g>
  );
}

function TopView({
  flight,
  receivers,
  width,
}: {
  flight: Flight;
  receivers: Receivers;
  width: number;
}) {
  const { distanceM, crossingDeg } = flight;
  const center = width * 0.46;
  const ground = height - 46;
  const crossingY = ground - (ground - 37) * (distanceM / 150) ** 0.43;
  const crossing: Point = [center, crossingY];
  const half = width * (0.075 + (0.235 * (receivers.separationM - 2)) / 28);
  const rx1: Point = [center - half, ground];
  const rx2: Point = [center + half, ground];
  const theta = radians(crossingDeg);
  const cos = Math.max(Math.cos(theta), 0.01);
  const sin = Math.max(Math.sin(theta), 0.01);
  const heading: Point = [Math.cos(theta), -Math.sin(theta)];
  const before = Math.min((width * 0.34) / cos, (height - 25 - crossingY) / sin);
  const after = Math.min((width * 0.33) / cos, (crossingY - 13) / sin);
  const end = move(crossing, heading, after);
  const dimension = Math.min(width - 62, Math.max(rx2[0] + 26, center + 65));

  return (
    <g>
      <Segment
        start={[center, 20]}
        end={[center, height - 14]}
        color={colors.cyan}
        weight={1.25}
        dashed
      />
      <Segment start={rx1} end={rx2} color={colors.blue} dashed />
      <Segment start={crossing} end={rx1} color={colors.blue} weight={1.4} />
      <Segment start={crossing} end={rx2} color={colors.blue} weight={1.4} />
      <Receiver at={rx1} name="RX1" />
      <Receiver at={rx2} name="RX2" />
      <Segment
        start={move(crossing, heading, -before)}
        end={end}
        color={colors.cyan}
        weight={1.65}
      />
      {after >= 18 && (
        <Arrow start={move(end, heading, -Math.min(after, 31))} end={end} color={colors.cyan} />
      )}
      <Pylon at={[center, ground]} />
      <Aircraft at={move(crossing, heading, -Math.min(before * 0.69, 54))} angle={-crossingDeg} />
      {distanceM > 0 && (
        <>
          <circle cx={center} cy={crossingY} r={4} fill={colors.cyan} />
          <text
            x={center + 9}
            y={crossingY + (ground - crossingY < 20 ? -7 : 15)}
            fill={colors.ink}
          >
            Crossing
          </text>
          <Span start={[dimension, crossingY]} end={[dimension, ground]} color={colors.amber} />
        </>
      )}
      <text x={dimension + 7} y={(ground + crossingY) / 2 + 4} fill={colors.amber} fontWeight={600}>
        {distanceM} m
      </text>
      <text x={center + 7} y={15} fill={colors.cyan}>
        Judging line
      </text>
      <text x={width - 10} y={15} textAnchor="end">
        {crossingDeg}° heading
      </text>
      <text x={center} y={ground + (distanceM ? 22 : 36)} fill={colors.amber} textAnchor="middle">
        {distanceM ? 'Pylon' : 'Pylon / crossing'}
      </text>
      <text x={14} y={height - 10}>
        Near side
      </text>
      <text x={width - 14} y={height - 10} textAnchor="end">
        Far side
      </text>
    </g>
  );
}

function SideView({ flight, width }: { flight: Flight; width: number }) {
  const { pitchDeg, altitudeM } = flight;
  const center = width * 0.49;
  const ground = height - 26;
  const altitude = (ground - 47) * (altitudeM / 150) ** 0.47;
  const crossing: Point = [center, ground - altitude];
  const angle = radians(pitchDeg);
  const dx = Math.cos(angle);
  const dy = -Math.sin(angle);
  const heading: Point = [dx, dy];
  let before = (center - 18) / Math.max(dx, 0.01);
  let after = (width - 18 - center) / Math.max(dx, 0.01);
  if (dy > 0) {
    before = Math.min(before, (crossing[1] - 15) / dy);
    after = Math.min(after, altitude / dy);
  } else if (dy < 0) {
    before = Math.min(before, altitude / -dy);
    after = Math.min(after, (crossing[1] - 15) / -dy);
  }
  const end = move(crossing, heading, after);
  const dimension = width - 63;
  const pitch =
    pitchDeg === 0
      ? '0° level'
      : `${String(Math.abs(pitchDeg))}° ${pitchDeg > 0 ? 'climb' : 'dive'}`;

  return (
    <g>
      <rect x={0} y={ground} width={width} height={height - ground} fill={colors.ground} />
      <Segment start={[0, ground]} end={[width, ground]} color={colors.grid} weight={1.4} />
      <Segment
        start={[center, 19]}
        end={[center, ground]}
        color={colors.cyan}
        weight={1.25}
        dashed
      />
      <Segment
        start={move(crossing, heading, -before)}
        end={end}
        color={colors.cyan}
        weight={1.7}
      />
      <Arrow start={move(end, heading, -Math.min(after, 32))} end={end} color={colors.cyan} />
      <Aircraft at={move(crossing, heading, -Math.min(before * 0.62, 54))} angle={-pitchDeg} />
      <circle
        cx={center}
        cy={crossing[1]}
        r={4.5}
        fill={colors.background}
        stroke={colors.cyan}
        strokeWidth={1.5}
      />
      <Pylon at={[center, ground]} />
      <Span start={[dimension, crossing[1]]} end={[dimension, ground]} color={colors.amber} />
      <text x={dimension + 8} y={ground - altitude / 2 + 4} fill={colors.amber} fontWeight={600}>
        {altitudeM} m
      </text>
      <text x={center + 8} y={15} fill={colors.cyan}>
        Vertical judging plane
      </text>
      <text x={center + 10} y={crossing[1] + (pitchDeg <= 0 ? -8 : 16)} fill={colors.ink}>
        Crossing
      </text>
      <text x={14} y={height - 8}>
        Ground / receiver level
      </text>
      <text x={width - 14} y={height - 8} textAnchor="end" fill={colors.cyan} fontWeight={600}>
        {pitch}
      </text>
    </g>
  );
}

export function FlightDiagram({
  view,
  flight,
  receivers,
}: {
  view: 'top' | 'side';
  flight: Flight;
  receivers: Receivers;
}) {
  const { ref, width } = usePlotWidth();
  const grid = useId();
  const isTop = view === 'top';
  const title = isTop ? 'Top view' : 'Side view';
  const description = isTop
    ? `Crossing ${String(flight.distanceM)} m along the judging plane at ${String(flight.crossingDeg)}° with receivers ${String(receivers.separationM)} m apart.`
    : `Crossing ${String(flight.altitudeM)} m above the receivers with a climb or dive angle of ${String(flight.pitchDeg)}°.`;

  return (
    <figure className="min-w-0 rounded-panel border border-graphite-600 bg-graphite-850 p-3">
      <h3 className="mb-1.5 text-sm font-bold">{title}</h3>
      <svg
        ref={ref}
        role="img"
        aria-label={`${title} flight diagram, schematic: ${description}`}
        width="100%"
        height={height}
        viewBox={[0, 0, width, height].join(' ')}
        className="block rounded-md"
        fontSize={11}
        fill={colors.muted}
      >
        <defs>
          <pattern id={grid} width={24} height={24} patternUnits="userSpaceOnUse" x={17} y={10}>
            <path d="M0 24V0H24" fill="none" stroke={colors.grid} strokeWidth={1.3} />
          </pattern>
        </defs>
        <rect width={width} height={height} fill={colors.background} />
        <rect width={width} height={height} fill={`url(#${grid})`} />
        {isTop ? (
          <TopView flight={flight} receivers={receivers} width={width} />
        ) : (
          <SideView flight={flight} width={width} />
        )}
      </svg>
      <figcaption className="mt-1.5 text-xs text-graphite-300">
        {isTop
          ? 'Blue lines show equal radio paths at the crossing.'
          : 'Vertical section along the aircraft’s heading.'}
      </figcaption>
    </figure>
  );
}
