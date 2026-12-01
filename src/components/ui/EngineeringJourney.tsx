import { ArrowRight } from 'lucide-react';
import { engineeringJourney, type JourneyStage } from '../../content/journey';
import {
  GEOMETRY_PANELS,
  PYLON,
  RX1,
  RX2,
  type DistanceRelation,
  type GeometryPanel,
} from '../../content/receiverGeometry';
import { hrefFor } from '../../lib/router';
import { ButtonLink } from './Button';
import { SectionHeading } from './Typography';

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

function StageVisual({ stage }: { readonly stage: JourneyStage }) {
  if (stage.id === 'technologies') return <TechnologyComparison />;
  if (stage.id === 'uwb') return <ReceiverGeometry />;
  if (stage.id === 'simulator') {
    return (
      <div className="mt-6">
        <ButtonLink href={hrefFor('/simulator')} variant="racing">
          Launch the public simulator
          <ArrowRight aria-hidden="true" className="size-4" />
        </ButtonLink>
      </div>
    );
  }
  if (stage.id === 'judging-simulations') {
    return (
      <div className="mt-6">
        <ButtonLink href={hrefFor('/media')} variant="secondary">
          Watch development videos
        </ButtonLink>
      </div>
    );
  }
  return null;
}

/**
 * Chronological account of the engineering work. Stages are conceptual and
 * deliberately carry no historical dates or performance figures.
 */
export function EngineeringJourney() {
  return (
    <section
      className="mx-auto max-w-6xl border-t border-graphite-800 px-4 py-16 sm:px-6 sm:py-20"
      aria-labelledby="journey-heading"
    >
      <SectionHeading
        id="journey-heading"
        eyebrow="Engineering journey"
        title="The Engineering Journey"
        description="From the challenges of manual judging to a technically evaluated electronic judging system."
      />
      <ol className="mt-12 flex flex-col gap-6">
        {engineeringJourney.map((stage) => (
          <li
            key={stage.id}
            className="surface-panel grid gap-4 rounded-[var(--radius-panel)] border border-graphite-700 p-6 sm:grid-cols-[3.5rem_1fr] sm:p-8"
          >
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-full border border-signal-cyan/60 font-display text-lg font-semibold text-signal-cyan"
            >
              {stage.number}
            </span>
            <div className="flex flex-col gap-3">
              <p className="telemetry-label text-graphite-400">
                Stage {stage.number}
                {stage.status ? (
                  <span className="ml-3 rounded-sm border border-signal-cyan/50 px-2 py-0.5 text-signal-cyan">
                    Status: {stage.status}
                  </span>
                ) : null}
              </p>
              <h3 className="font-display text-xl font-semibold text-graphite-50">{stage.title}</h3>
              <p className="max-w-3xl leading-relaxed text-graphite-300">{stage.summary}</p>
              {stage.groups ? (
                <div className="grid gap-5 sm:grid-cols-2">
                  {stage.groups.map((group) => (
                    <div key={group.heading} className="flex flex-col gap-2">
                      <h4 className="font-display text-sm font-semibold text-graphite-50">
                        {group.heading}
                      </h4>
                      <ul className="grid gap-1.5 text-sm text-graphite-300">
                        {group.items.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-2 size-1.5 shrink-0 bg-signal-cyan"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}
              {stage.points ? (
                <ul className="mt-1 grid gap-2 text-sm text-graphite-300 sm:grid-cols-2">
                  {stage.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 bg-signal-cyan" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {stage.note ? (
                <p className="mt-1 border-l-2 border-racing-red pl-4 text-sm leading-relaxed text-graphite-400">
                  {stage.note}
                </p>
              ) : null}
              <StageVisual stage={stage} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
