import { move, type Point } from './plot';

interface SegmentProps {
  start: Point;
  end: Point;
  color: string;
  weight?: number;
  dashed?: boolean;
}

export function Segment({ start, end, color, weight = 1, dashed }: SegmentProps) {
  return (
    <line
      x1={start[0]}
      y1={start[1]}
      x2={end[0]}
      y2={end[1]}
      stroke={color}
      strokeWidth={weight}
      strokeLinecap="round"
      strokeDasharray={dashed ? '4 3' : undefined}
    />
  );
}

export function Arrow({
  start,
  end,
  color,
  weight = 1.6,
  head = 7,
}: SegmentProps & { head?: number }) {
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
  const back = move(end, [Math.cos(angle), Math.sin(angle)], -head);
  const wing: Point = [-Math.sin(angle), Math.cos(angle)];
  return (
    <g>
      <Segment start={start} end={end} color={color} weight={weight} />
      <polygon
        points={[end, move(back, wing, head * 0.46), move(back, wing, -head * 0.46)].join(' ')}
        fill={color}
      />
    </g>
  );
}

export function Span({ start, end, color }: SegmentProps) {
  const tick: Point = start[0] === end[0] ? [4, 0] : [0, 4];
  return (
    <g>
      <Segment start={start} end={end} color={color} weight={1.1} />
      <Segment start={move(start, tick, -1)} end={move(start, tick, 1)} color={color} />
      <Segment start={move(end, tick, -1)} end={move(end, tick, 1)} color={color} />
    </g>
  );
}
