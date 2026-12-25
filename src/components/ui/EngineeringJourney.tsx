import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import {
  currentStageId,
  developmentSnapshot,
  engineeringJourney,
  journeyAchievements,
  type JourneyStageId,
} from '../../content/journey';
import {
  GEOMETRY_PANELS,
  PYLON,
  RX1,
  RX2,
  type DistanceRelation,
  type GeometryPanel,
} from '../../content/receiverGeometry';
import { formatPublicationDate, websiteUpdatesForView } from '../../content/websiteUpdates';
import { hrefFor } from '../../lib/router';
import { SectionHeading } from './Typography';
import { PhotoGallery } from './PhotoGallery';

const visibleUpdates = websiteUpdatesForView(import.meta.env.DEV);
const visibleAchievements = journeyAchievements.filter(
  ({ updateId }) => !updateId || visibleUpdates.some(({ id }) => id === updateId),
);

/** Top-down F3D-style silhouette, nose towards +x, centred on the origin. */
const AIRCRAFT_PATH =
  'M20 0 L10 -2.5 L3 -17 L-1 -17 L-5 -2.5 L-13 -2.5 L-16 -10 L-18 -10 L-18 10 L-16 10 L-13 2.5 L-5 2.5 L-1 17 L3 17 L10 2.5 Z';

const RELATION_TEXT: Record<DistanceRelation, string> = {
  shorter: 'd1 is shorter than d2',
  equal: 'd1 equals d2',
  longer: 'd1 is longer than d2',
};

function GeometryPanelSvg({ panel }: { readonly panel: GeometryPanel }) {
  const { aircraft } = panel;
  const midToRx1 = { x: (aircraft.x + RX1.x) / 2, y: (aircraft.y + RX1.y) / 2 };
  const midToRx2 = { x: (aircraft.x + RX2.x) / 2, y: (aircraft.y + RX2.y) / 2 };

  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={`${panel.title}: ${RELATION_TEXT[panel.relation]}.`}
      focusable="false"
      className="w-full rounded-lg border border-graphite-700 bg-graphite-950"
    >
      <text x="12" y="20" fill="#e2e8f0" fontSize="12" fontWeight="600">
        {panel.title}
      </text>

      <line
        x1={PYLON.x}
        y1="28"
        x2={PYLON.x}
        y2="168"
        stroke="#38bdf8"
        strokeDasharray="4 4"
        opacity="0.7"
      />
      <text x={PYLON.x} y="180" textAnchor="middle" fill="#38bdf8" fontSize="10">
        Judging plane
      </text>

      <line x1={RX1.x} y1={RX1.y} x2={RX2.x} y2={RX2.y} stroke="#64748b" strokeWidth="2" />

      <line
        x1={aircraft.x}
        y1={aircraft.y}
        x2={RX1.x}
        y2={RX1.y}
        stroke="#38bdf8"
        strokeDasharray="3 3"
        opacity="0.8"
      />
      <line
        x1={aircraft.x}
        y1={aircraft.y}
        x2={RX2.x}
        y2={RX2.y}
        stroke="#38bdf8"
        strokeDasharray="3 3"
        opacity="0.8"
      />
      <text
        x={midToRx1.x - 4}
        y={midToRx1.y - 5}
        textAnchor="end"
        fill="#38bdf8"
        fontSize="11"
        fontWeight="600"
      >
        d1
      </text>
      <text
        x={midToRx2.x + 4}
        y={midToRx2.y - 5}
        textAnchor="start"
        fill="#38bdf8"
        fontSize="11"
        fontWeight="600"
      >
        d2
      </text>

      <g transform={`translate(${String(aircraft.x)} ${String(aircraft.y)})`}>
        <path d={AIRCRAFT_PATH} fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
      </g>
      <line
        x1={aircraft.x + 26}
        y1={aircraft.y}
        x2={aircraft.x + 50}
        y2={aircraft.y}
        stroke="#e2e8f0"
        strokeWidth="1.5"
      />
      <polygon
        points={[
          `${String(aircraft.x + 52)},${String(aircraft.y)}`,
          `${String(aircraft.x + 46)},${String(aircraft.y - 3)}`,
          `${String(aircraft.x + 46)},${String(aircraft.y + 3)}`,
        ].join(' ')}
        fill="#e2e8f0"
      />

      <circle cx={RX1.x} cy={RX1.y} r="6" fill="#38bdf8" />
      <circle cx={RX2.x} cy={RX2.y} r="6" fill="#38bdf8" />
      <text x={RX1.x} y={RX1.y + 22} textAnchor="middle" fill="#cbd5e1" fontSize="11">
        RX1
      </text>
      <text x={RX2.x} y={RX2.y + 22} textAnchor="middle" fill="#cbd5e1" fontSize="11">
        RX2
      </text>
      <circle cx={PYLON.x} cy={PYLON.y} r="5" fill="#dc2626" />
      <text x={PYLON.x} y={PYLON.y + 22} textAnchor="middle" fill="#fca5a5" fontSize="11">
        Pylon
      </text>

      <text x="12" y="194" fill="#94a3b8" fontSize="11">
        {RELATION_TEXT[panel.relation]}
      </text>
    </svg>
  );
}

function ReceiverGeometry() {
  return (
    <figure className="mt-6">
      <div className="grid gap-4 lg:grid-cols-3">
        {GEOMETRY_PANELS.map((panel) => (
          <GeometryPanelSvg key={panel.id} panel={panel} />
        ))}
      </div>
      <figcaption className="mt-4 max-w-3xl space-y-2 text-sm leading-relaxed text-graphite-300">
        <p>
          RX1 and RX2 are fixed receivers, equally spaced either side of the pylon. The judging
          plane passes through the pylon at right angles to the receiver line. RX1 is on the
          approach side in this illustration. As the aircraft flies from left to right, its
          distances d1 and d2 to the receivers change, so the radio signal arrival times change with
          them. The system investigates these differences.
        </p>
        <p className="text-graphite-400">
          This is an idealised conceptual illustration. It is not a demonstration of validated
          physical measurement accuracy.
        </p>
      </figcaption>
    </figure>
  );
}

function TechnologyComparison() {
  const options = [
    {
      title: 'Drone-based overhead optical tracking',
      body: 'Overhead camera tracking with image analysis.',
      selected: false,
    },
    {
      title: 'UWB-based radio detection',
      body: 'A transmitter on each aircraft and receivers at each pylon. Selected as the preferred development direction.',
      selected: true,
    },
  ];

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {options.map((option) => (
        <div
          key={option.title}
          className={`rounded-lg border p-5 ${
            option.selected
              ? 'border-signal-cyan/60 bg-graphite-900'
              : 'border-graphite-700 bg-graphite-950'
          }`}
        >
          <h4 className="font-display text-base font-semibold text-graphite-50">{option.title}</h4>
          <p className="mt-2 text-sm leading-relaxed text-graphite-300">{option.body}</p>
        </div>
      ))}
    </div>
  );
}

function CurrentAircraft() {
  return (
    <svg
      aria-hidden="true"
      viewBox="-22 -28 44 54"
      className="relative z-10 size-9 overflow-visible text-signal-cyan drop-shadow-[0_0_6px_#22d3ee80] sm:size-12"
    >
      <path d="M-5 -24v-7M0 -26v-9M5 -24v-7" stroke="currentColor" opacity=".55" />
      <path
        d="M24 0 Q23 -1.6 18 -1.7 L8 -2.2 L0 -18.5 Q-.6 -20 -3 -19 L-4 -3.2 L-15 -1.5 L-20 -7.5 L-23 -7.5 L-22 -1.2 L-25 0 L-22 1.2 L-23 7.5 L-20 7.5 L-15 1.5 L-4 3.2 L-3 19 Q-.6 20 0 18.5 L8 2.2 L18 1.7 Q23 1.6 24 0Z"
        transform="rotate(90)"
        fill="currentColor"
      />
    </svg>
  );
}

export function JourneyTimeline({ currentId }: { currentId: JourneyStageId }) {
  const currentIndex = engineeringJourney.findIndex(({ id }) => id === currentId);

  return (
    <ol aria-label="Engineering stages" className="mt-8">
      {engineeringJourney.map((stage, index) => {
        const current = stage.id === currentId;
        const passed = index < currentIndex;
        const achievement = stage.achievement;
        const showAchievement =
          achievement && visibleUpdates.some(({ id }) => id === achievement.updateId);
        const travelled = 'border-l-2 border-racing-red';
        const ahead = 'border-l-2 border-dashed border-graphite-600';

        return (
          <li
            key={stage.id}
            aria-current={current ? 'step' : undefined}
            tabIndex={current ? -1 : undefined}
            className="grid scroll-mt-20 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 pb-4 last:pb-0 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-x-5"
          >
            <div aria-hidden="true" className="relative flex justify-center">
              {index > 0 && (
                <span
                  className={`absolute top-0 left-1/2 h-8 -translate-x-1/2 ${passed || current ? travelled : ahead}`}
                />
              )}
              {index < engineeringJourney.length - 1 && (
                <span
                  className={`absolute top-8 -bottom-4 left-1/2 -translate-x-1/2 ${passed ? travelled : ahead}`}
                />
              )}
              <div className="relative mt-3 flex size-10 items-center justify-center">
                {current ? (
                  <span className="flex size-full items-center justify-center rounded-full bg-navy-950">
                    <CurrentAircraft />
                  </span>
                ) : (
                  <span
                    className={`flex size-7 items-center justify-center rounded-full border bg-graphite-950 font-mono text-xs ${passed ? 'border-racing-red text-graphite-100' : 'border-graphite-600 text-graphite-300'}`}
                  >
                    {stage.number}
                  </span>
                )}
              </div>
            </div>

            <div
              className={`rounded-panel border px-3 py-4 sm:px-5 ${current ? 'border-racing-red/70 bg-navy-950/85' : 'surface-panel border-graphite-700'}`}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {current && (
                  <p className="telemetry-label font-bold text-signal-cyan">CURRENT STAGE</p>
                )}
                <p className="rounded-sm border border-graphite-600 px-2 py-0.5 text-xs text-graphite-100">
                  {stage.status}
                </p>
              </div>
              <h3 className="font-display mt-2 text-lg font-semibold text-graphite-50 sm:text-xl">
                {stage.title}
              </h3>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-graphite-300">
                {stage.summary}
              </p>
              {stage.points && (
                <ul className="mt-2 max-w-3xl list-disc space-y-1 pl-4 text-sm text-graphite-300">
                  {stage.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {showAchievement && (
                <div className="mt-4 flex flex-col items-start gap-2 border-t border-graphite-700 pt-4 sm:flex-row sm:gap-4">
                  <div className="min-w-0 max-w-xl">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs">
                      <span className="font-medium text-signal-cyan">Completed</span>
                      <time dateTime={achievement.completedOn} className="text-graphite-300">
                        {formatPublicationDate(achievement.completedOn)}
                      </time>
                    </div>
                    <h4 className="font-display mt-1 font-semibold text-graphite-50">
                      {achievement.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-graphite-300">
                      {achievement.summary}
                    </p>
                    <a
                      href={hrefFor('/', `website-update-${achievement.updateId}`)}
                      className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-signal-cyan hover:underline"
                    >
                      Read the bench-test rig announcement
                    </a>
                  </div>
                  {achievement.photo && <PhotoGallery photos={[achievement.photo]} />}
                </div>
              )}
              {stage.id === 'system-concept' && (
                <details className="mt-3 border-t border-graphite-700 pt-3">
                  <summary className="cursor-pointer text-sm font-medium text-signal-cyan">
                    Explore the technology and receiver geometry
                  </summary>
                  <TechnologyComparison />
                  <ReceiverGeometry />
                </details>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function EngineeringJourney() {
  const journey = useRef<HTMLElement>(null);

  useEffect(() => {
    const scrollToSection = () => {
      const section = new URLSearchParams(window.location.hash.split('?')[1]).get('section');
      const target =
        section === 'engineering-journey'
          ? journey.current
          : section === 'current-stage'
            ? journey.current?.querySelector<HTMLElement>('[aria-current="step"]')
            : null;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView();
    };
    scrollToSection();
    window.addEventListener('hashchange', scrollToSection);
    return () => {
      window.removeEventListener('hashchange', scrollToSection);
    };
  }, []);

  return (
    <section
      ref={journey}
      tabIndex={-1}
      className="mx-auto max-w-6xl scroll-mt-16 border-t border-graphite-800 px-4 py-10 focus-visible:outline-none sm:px-6 sm:py-12"
      aria-labelledby="journey-heading"
    >
      <SectionHeading
        id="journey-heading"
        title="The Engineering Journey"
        description="PylonTrack has progressed from modelling, software development and virtual verification to its first verified physical UWB communication. Controlled bench measurements are the next step towards validating timing and judging performance."
      >
        <p className="max-w-2xl text-graphite-300">
          The Engineering Journey illustrates the overall progression of PylonTrack. Several
          engineering workstreams remain active in parallel as the project advances. The aircraft
          indicates the current primary development phase, while individual stage statuses reflect
          the maturity and ongoing activities within each engineering area.
        </p>
      </SectionHeading>
      <a
        className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-signal-cyan hover:underline"
        href={hrefFor('/development', 'current-stage')}
      >
        Jump to the current stage
        <ArrowDown aria-hidden="true" className="size-4" />
      </a>

      <section
        aria-labelledby="journey-snapshot"
        className="mt-4 rounded-panel border border-graphite-700 border-l-2 border-l-racing-red bg-navy-950/80 p-4 sm:p-5"
      >
        <h3 id="journey-snapshot" className="font-display font-semibold text-graphite-100">
          Development snapshot – 4 December 2026
        </h3>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-6">
          {developmentSnapshot.map(({ value, label, description }) => (
            <div key={label} className="flex flex-col">
              <dt className="order-2 text-sm font-medium text-graphite-100">{label}</dt>
              <dd className="font-display order-1 text-2xl font-bold text-signal-cyan tabular-nums">
                {value}
              </dd>
              <dd className="order-3 mt-1 text-sm text-graphite-300">{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <JourneyTimeline currentId={currentStageId} />

      <section className="mt-10" aria-labelledby="journey-achievements">
        <h3
          id="journey-achievements"
          className="font-display text-xl font-semibold text-graphite-50"
        >
          Supporting achievements
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {visibleAchievements.map(({ title, status, summary, completedOn, points, link }) => (
            <article
              key={title}
              className="surface-panel rounded-panel border border-graphite-700 p-4"
            >
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs">
                <span className="font-medium text-signal-cyan">{status}</span>
                {completedOn && (
                  <time dateTime={completedOn} className="text-graphite-300">
                    {formatPublicationDate(completedOn)}
                  </time>
                )}
              </p>
              <h4 className="font-display mt-1 text-base font-semibold text-graphite-50">
                {title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-graphite-300">{summary}</p>
              {points && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-graphite-300">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {link && (
                <a
                  href={hrefFor(link.path, link.section)}
                  className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-signal-cyan hover:underline"
                >
                  {link.label}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
