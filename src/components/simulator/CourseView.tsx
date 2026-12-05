import { PYLON_IDS, type Course, type PathPose } from '../../simulator/geometry';

export interface CourseAircraftMarker {
  readonly id: string;
  readonly label: string;
  readonly pose: PathPose;
  readonly colour: string;
}

export interface CourseTrail {
  readonly id: string;
  readonly colour: string;
  /** Earlier positions, most recent first. */
  readonly poses: readonly PathPose[];
}

export interface CourseFlightPath {
  readonly id: string;
  readonly colour: string;
  /** The aircraft's own course, which can differ in its turn offsets for early turns. */
  readonly course: Course;
}

export interface CourseDisplayOptions {
  /** Multiplier on the aircraft icon size. Does not change the simulation. */
  readonly iconScale?: number;
  readonly showJudgingPlane?: boolean;
  readonly trails?: readonly CourseTrail[];
}

interface CourseViewProps extends CourseDisplayOptions {
  course: Course;
  flightPaths?: readonly CourseFlightPath[];
  aircraft?: readonly CourseAircraftMarker[];
  ariaLabel?: string;
  className?: string;
}

const PATH_SAMPLES = 720;
const PLANE_HALF_LENGTH_M = 30;

/** Converts a course point (y up) to SVG coordinates (y down). */
function toSvg(x: number, y: number): string {
  return `${x.toFixed(2)} ${(-y).toFixed(2)}`;
}

function buildFlightPath(course: Course): string {
  const points: string[] = [];
  for (let i = 0; i <= PATH_SAMPLES; i += 1) {
    const pose = course.pointAt((course.pathLengthS * i) / PATH_SAMPLES);
    points.push(`${i === 0 ? 'M' : 'L'}${toSvg(pose.x, pose.y)}`);
  }
  return points.join(' ');
}

/**
 * Top-down course drawing with equal scaling on both axes. Aircraft icons point along their
 * direction of travel. The course is a conceptual schematic, not an official drawing.
 */
export function CourseView({
  course,
  flightPaths = [],
  aircraft = [],
  trails = [],
  iconScale = 1,
  showJudgingPlane = true,
  ariaLabel,
  className = '',
}: CourseViewProps) {
  const { bounds, pylons, judgingPlanes } = course;
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;
  const start = course.pointAt(0);
  const iconSize = Math.max(width, height) * 0.035 * iconScale;

  const viewBox = [bounds.minX, -bounds.maxY, width, height].join(' ');
  const dash = (width * 0.01).toFixed(2);
  const iconPath = [
    `M${iconSize.toFixed(2)} 0`,
    `L${(-iconSize * 0.7).toFixed(2)} ${(iconSize * 0.6).toFixed(2)}`,
    `L${(-iconSize * 0.35).toFixed(2)} 0`,
    `L${(-iconSize * 0.7).toFixed(2)} ${(-iconSize * 0.6).toFixed(2)} Z`,
  ].join(' ');
  const startHalf = width * 0.02;

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={ariaLabel ?? 'Triangular pylon course with Pylons 1, 2 and 3'}
      className={`h-auto w-full ${className}`}
    >
      {showJudgingPlane
        ? PYLON_IDS.map((key) => {
            const plane = judgingPlanes[key];
            const dx = -plane.farNormal.y * PLANE_HALF_LENGTH_M;
            const dy = plane.farNormal.x * PLANE_HALF_LENGTH_M;
            return (
              <line
                key={`plane-${String(key)}`}
                data-judging-plane={key}
                x1={(plane.point.x - dx).toFixed(2)}
                y1={(-(plane.point.y - dy)).toFixed(2)}
                x2={(plane.point.x + dx).toFixed(2)}
                y2={(-(plane.point.y + dy)).toFixed(2)}
                stroke="#5b6675"
                strokeWidth={width * 0.002}
                strokeDasharray={`${dash} ${dash}`}
              />
            );
          })
        : null}
      {flightPaths.length === 0 ? (
        <path
          d={buildFlightPath(course)}
          fill="none"
          stroke="#22d3ee"
          strokeWidth={width * 0.004}
          strokeLinejoin="round"
          opacity="0.85"
        />
      ) : (
        flightPaths.map((flight) => (
          <path
            key={flight.id}
            d={buildFlightPath(flight.course)}
            fill="none"
            stroke={flight.colour}
            strokeWidth={width * 0.003}
            strokeLinejoin="round"
            opacity="0.55"
          />
        ))
      )}
      <line
        data-start-finish="true"
        x1={(start.x - Math.sin(start.headingRad) * startHalf).toFixed(2)}
        y1={(-(start.y + Math.cos(start.headingRad) * startHalf)).toFixed(2)}
        x2={(start.x + Math.sin(start.headingRad) * startHalf).toFixed(2)}
        y2={(-(start.y - Math.cos(start.headingRad) * startHalf)).toFixed(2)}
        stroke="#e6ebf1"
        strokeWidth={width * 0.004}
      />
      {PYLON_IDS.map((key) => {
        const pylon = pylons[key];
        return (
          <g key={key}>
            <circle
              cx={pylon.x}
              cy={-pylon.y}
              r={width * 0.012}
              fill="#07090b"
              stroke="#22d3ee"
              strokeWidth={width * 0.004}
            />
            <text
              x={pylon.x + width * 0.02}
              y={-pylon.y - width * 0.02}
              fill="#e6ebf1"
              fontSize={width * 0.04}
              fontFamily="monospace"
            >
              P{key}
            </text>
          </g>
        );
      })}
      {trails.map((trail) =>
        trail.poses.map((pose, index) => (
          <circle
            key={`${trail.id}-${String(index)}`}
            cx={pose.x.toFixed(2)}
            cy={(-pose.y).toFixed(2)}
            r={width * 0.0045}
            fill={trail.colour}
            opacity={(0.5 * (1 - index / trail.poses.length)).toFixed(3)}
          />
        )),
      )}
      {aircraft.map((marker) => (
        <g
          key={marker.id}
          data-aircraft-marker={marker.id}
          transform={`translate(${marker.pose.x.toFixed(2)} ${(-marker.pose.y).toFixed(2)}) rotate(${(
            -(marker.pose.headingRad * 180) / Math.PI
          ).toFixed(2)})`}
        >
          <title>{marker.label}</title>
          <path d={iconPath} fill={marker.colour} stroke="#07090b" strokeWidth={width * 0.002} />
        </g>
      ))}
    </svg>
  );
}
