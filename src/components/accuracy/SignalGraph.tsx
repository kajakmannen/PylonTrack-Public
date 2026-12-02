import { useState, type PointerEvent } from 'react';
import {
  normalFlight,
  timeDifferenceNs,
  type Estimate,
  type Flight,
  type Receivers,
} from '../../accuracy/model';
import { Segment } from './plotElements';
import { colors, usePlotWidth, type Point } from './plot';

const ticks = [-2, -1, 0, 1, 2];
const height = 212;
const top = 23;
const bottom = 159;
const left = 43;

function niceStep(value: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 2.5, 5, 10].find((multiple) => multiple * magnitude >= value) ?? 10) * magnitude;
}

function signed(value: number, precision?: number): string {
  const magnitude =
    precision === undefined
      ? String(Number(Math.abs(value).toPrecision(5)))
      : Math.abs(value).toFixed(precision);
  return `${value < 0 ? '−' : '+'}${magnitude}`;
}

export function SignalGraph({
  flight,
  receivers,
  result,
}: {
  flight: Flight;
  receivers: Receivers;
  result: Estimate;
}) {
  const { ref, width } = usePlotWidth();
  const [cursor, setCursor] = useState<number | null>(null);
  const right = width - 18;
  const span = right - left;
  const centerX = (left + right) / 2;
  const centerY = (top + bottom) / 2;
  const error = receivers.rmsErrorNs;
  const xStep = niceStep(Math.max(1, result.spatialM * 1.55));
  const xLimit = 2 * xStep;
  const yMax =
    Math.max(
      timeDifferenceNs(xLimit, normalFlight, receivers),
      timeDifferenceNs(xLimit, flight, receivers),
      error,
    ) * 1.03;
  const yStep = niceStep(yMax / 2);
  const yLimit = 2 * yStep;

  function point(x: number, y: number): Point {
    return [centerX + (span * x) / (2 * xLimit), centerY - ((bottom - top) * y) / (2 * yLimit)];
  }

  function curve(profile: Flight): string {
    return Array.from({ length: 161 }, (_, index) => {
      const x = -xLimit + (2 * xLimit * index) / 160;
      const [px, py] = point(x, timeDifferenceNs(x, profile, receivers));
      return `${px.toFixed(2)},${py.toFixed(2)}`;
    }).join(' ');
  }

  function readPointer(event: PointerEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) * width) / bounds.width;
    const y = event.clientY - bounds.top;
    setCursor(
      x >= left && x <= right && y >= top && y <= bottom ? (x - centerX) / (span / 2) : null,
    );
  }

  const x = cursor === null ? null : cursor * xLimit;
  const y = x === null ? null : timeDifferenceNs(x, flight, receivers);
  const marker = x === null || y === null ? null : point(x, y);
  const spreadLeft = point(-result.spatialM, 0)[0];
  const spreadRight = point(result.spatialM, 0)[0];
  const upperError = point(0, error)[1];
  const lowerError = point(0, -error)[1];

  return (
    <figure className="min-w-0 rounded-panel border border-graphite-600 bg-graphite-850 p-3">
      <h3 className="mb-1.5 text-sm font-bold">Radio signal at the crossing</h3>
      <svg
        ref={ref}
        role="img"
        width="100%"
        height={height}
        viewBox={[0, 0, width, height].join(' ')}
        className="block touch-pan-y rounded-md"
        fontSize={11}
        fill={colors.muted}
        aria-label="Graph of radio signal timing difference before and after the plane"
        aria-describedby="accuracy-graph-instructions accuracy-graph-reading"
        tabIndex={0}
        onPointerMove={readPointer}
        onPointerDown={readPointer}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setCursor(null);
        }}
        onBlur={() => {
          setCursor(null);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setCursor(null);
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          const direction = event.key === 'ArrowLeft' ? -1 : 1;
          setCursor((current) => Math.min(1, Math.max(-1, (current ?? 0) + direction * 0.05)));
        }}
      >
        <rect width={width} height={height - 20} fill={colors.background} />
        {ticks.map((tick) => {
          const x = tick * xStep;
          const y = tick * yStep;
          const [px, py] = point(x, y);
          return (
            <g key={tick}>
              <Segment start={[px, top]} end={[px, bottom]} color={colors.grid} />
              <Segment start={[left, py]} end={[right, py]} color={colors.grid} />
              <text x={left - 7} y={py + 4} textAnchor="end">
                {Number(y.toPrecision(5))}
              </text>
              <text x={Math.min(width - 22, px)} y={bottom + 15} textAnchor="middle">
                {tick ? signed(x) : '0'}
              </text>
            </g>
          );
        })}
        <rect
          x={left}
          y={upperError}
          width={span}
          height={lowerError - upperError}
          fill="#2b493a"
        />
        <rect
          x={spreadLeft}
          y={top}
          width={spreadRight - spreadLeft}
          height={bottom - top}
          fill={colors.cyan}
          opacity={0.14}
        />
        <Segment start={[left, centerY]} end={[right, centerY]} color={colors.muted} />
        <Segment
          start={[centerX, top]}
          end={[centerX, bottom]}
          color={colors.amber}
          weight={1.2}
          dashed
        />
        <polyline points={curve(flight)} stroke={colors.cyan} strokeWidth={2} fill="none" />
        <polyline
          points={curve(normalFlight)}
          stroke={colors.blue}
          strokeWidth={2}
          strokeDasharray="5 4"
          fill="none"
        />
        <circle
          cx={centerX}
          cy={centerY}
          r={3.8}
          fill={colors.background}
          stroke={colors.cyan}
          strokeWidth={1.5}
        />
        <text x={left} y={15}>
          Radio signal timing difference (ns)
        </text>
        <text x={centerX + 6} y={top + 12} fill={colors.amber} fontSize={10}>
          Actual judging plane
        </text>
        <text x={width / 2} y={bottom + 29} textAnchor="middle">
          Distance before or after judging plane (m)
        </text>
        {marker && (
          <g>
            <Segment
              start={[marker[0], top]}
              end={[marker[0], bottom]}
              color={colors.muted}
              dashed
            />
            <circle cx={marker[0]} cy={marker[1]} r={3.5} fill={colors.cyan} />
          </g>
        )}
        <text
          id="accuracy-graph-reading"
          x={right}
          y={height - 5}
          fill={colors.cyan}
          textAnchor="end"
        >
          {x === null || y === null ? '' : `Current at ${signed(x, 2)} m · ${signed(y, 2)} ns`}
        </text>
      </svg>
      <p id="accuracy-graph-instructions" className="sr-only">
        Hover, tap or use the arrow keys to read the current curve.
      </p>
      <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-graphite-300">
        <span>
          <span className="mr-1 font-bold text-signal-cyan" aria-hidden="true">
            ━
          </span>
          Current scenario
        </span>
        <span>
          <span className="mr-1 font-bold text-blue-300" aria-hidden="true">
            ┄
          </span>
          Normal reference
        </span>
        <span>
          <span className="mr-1 text-green-300" aria-hidden="true">
            ■
          </span>
          Measurement uncertainty
        </span>
        <span>
          <span className="mr-1 text-signal-cyan" aria-hidden="true">
            ▥
          </span>
          Spatial uncertainty
        </span>
      </div>
      <figcaption className="mt-2 text-xs leading-relaxed text-graphite-300">
        A steep signal curve makes the crossing easier to locate. A flatter curve makes the crossing
        more difficult to distinguish from measurement uncertainty.
      </figcaption>
    </figure>
  );
}
