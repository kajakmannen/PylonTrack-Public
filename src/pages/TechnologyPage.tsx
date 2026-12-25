import { PageHeader } from '../components/ui/PageHeader';
import { DisclaimerPanel } from '../components/ui/Panels';
import { SectionHeading, InfoCard } from '../components/ui/Typography';
import { ButtonLink } from '../components/ui/Button';
import { hrefFor } from '../lib/router';
import { Flag, Gauge, Monitor, Radio, Timer } from 'lucide-react';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';

const flowSteps: readonly { readonly label: readonly string[] }[] = [
  { label: ['Aircraft-mounted', 'UWB transmitter'] },
  { label: ['Two receivers', 'per pylon'] },
  { label: ['Judging-plane', 'detection'] },
  { label: ['Race control:', 'lap timing,', 'indications,', 'results'] },
];

function ArchitectureFlow() {
  return (
    <svg
      viewBox="0 0 900 160"
      role="img"
      aria-labelledby="architecture-flow-title"
      className="mt-10 w-full rounded-lg border border-graphite-700 bg-graphite-950 p-4"
    >
      <title id="architecture-flow-title">
        Conceptual architecture: an aircraft-mounted UWB transmitter is detected by two receivers at
        each pylon, judging-plane detection follows, and race control receives lap timing,
        indications and results.
      </title>
      {flowSteps.map((step, index) => {
        const x = 10 + index * 225;
        const startY = 80 - (step.label.length - 1) * 10;
        return (
          <g key={step.label.join(' ')}>
            <rect
              x={x}
              y={20}
              width={190}
              height={120}
              rx={8}
              fill="#0b1220"
              stroke={index === flowSteps.length - 1 ? '#38bdf8' : '#475569'}
            />
            <text fill="#e2e8f0" fontSize="14" textAnchor="middle">
              {step.label.map((line, lineIndex) => (
                <tspan key={line} x={x + 95} y={startY + lineIndex * 20}>
                  {line}
                </tspan>
              ))}
            </text>
            {index < flowSteps.length - 1 ? (
              <>
                <line x1={x + 190} y1={80} x2={x + 215} y2={80} stroke="#dc2626" strokeWidth="2" />
                <polygon
                  points={[x + 225, 80, x + 213, 74, x + 213, 86].join(' ')}
                  fill="#dc2626"
                />
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

const statusCards = [
  {
    title: 'Established system concept',
    body: 'The architecture, judging-plane approach and public simulator concept are defined.',
  },
  {
    title: 'Virtual engineering and simulation',
    body: 'Virtual testing explores simulated radio timing and multi-aircraft behaviour. It is not physical testing.',
  },
  {
    title: 'Firmware development',
    body: 'Custom-developed firmware sent one UWB packet in a controlled indoor test. Two independent receivers received identical data.',
  },
  {
    title: 'Physical bench testing',
    body: 'The Christmas Day indoor test produced a complete verified recording. Repeated transmission, receiver clock compensation and controlled timing measurements are next.',
  },
];

export function TechnologyPage() {
  return (
    <>
      <PageHeader
        eyebrow="How it works"
        title="Judging pylon turns"
        description="PylonTrack explores whether the judging of pylon turns in model racing could be supported electronically. This page explains the judging concept the public demonstration follows."
        status="experimental"
      />

      <section className={sectionClass} aria-labelledby="concept-heading">
        <SectionHeading
          eyebrow="Judging concept"
          title="Judging planes, passages and cuts"
          description="In pylon racing a judge decides whether an aircraft has flown a turn correctly. Each pylon is associated with a judging plane. A valid passage means the aircraft crosses that plane from the near side to the far side while the race is in progress."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <InfoCard title="Judging plane" icon={<Flag className="size-5" />}>
            A reference plane for each pylon. Crossing it from the near side to the far side
            establishes the passage.
          </InfoCard>
          <InfoCard title="Passage" icon={<Timer className="size-5" />}>
            The expected sequence is P1, P2, P3 and back to P1. Each expected pylon is resolved once
            per lap.
          </InfoCard>
          <InfoCard title="Cut" icon={<Gauge className="size-5" />}>
            A cut is recorded when an expected passage is completed without the aircraft reaching
            the far side of the judging plane.
          </InfoCard>
          <InfoCard title="Timing" icon={<Monitor className="size-5" />}>
            Lap times and race order are recorded for each aircraft individually in the public
            demonstration.
          </InfoCard>
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="architecture-heading">
        <SectionHeading
          eyebrow="System architecture"
          title="The proposed electronic system"
          description="At a conceptual level, the selected architecture uses radio detection. Each aircraft carries a small UWB transmitter, and each pylon has two receivers arranged symmetrically around it."
        />
        <ArchitectureFlow />
        <ul className="mt-8 grid max-w-3xl list-disc gap-3 pl-5 text-graphite-300">
          <li>
            Receivers are fixed, centred on the pylon and aligned perpendicular to its judging
            plane.
          </li>
          <li>
            When an aircraft crosses the ideal judging plane, its distances to the two receivers are
            equal. The system examines differences in radio signal arrival times (time difference of
            arrival, TDoA) to support this detection.
          </li>
          <li>
            Each aircraft is identified independently, so several aircraft can be judged at the same
            time.
          </li>
          <li>Turn and cut indications, lap timing and race results are passed to race control.</li>
        </ul>
        <p className="mt-6 flex items-center gap-2 text-sm text-graphite-400">
          <Radio aria-hidden="true" className="size-4 text-signal-cyan" />
          Detection methods are not described in full on this website.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="simulator-heading">
        <SectionHeading
          eyebrow="Public demonstration"
          title="What the simulator shows"
          description="The Live Simulator is a conceptual demonstration. It uses known, simulated aircraft trajectories. The judging logic is written for those trajectories and is not a model of physical detection."
        />
        <ul className="mt-8 grid max-w-3xl list-disc gap-3 pl-5 text-graphite-300">
          <li>
            Training mode with selectable demonstration scenarios, including a deep-recovery turn.
          </li>
          <li>A three-aircraft full heat with a ten-lap demonstration race.</li>
          <li>
            Turn lamps, cut indications, individual timing and printable demonstration time slips.
          </li>
        </ul>
        <div className="mt-8">
          <ButtonLink href={hrefFor('/simulator')}>Open the Live Simulator</ButtonLink>
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="status-heading">
        <SectionHeading
          eyebrow="Development status"
          title="Concept, simulation and validation"
          description="The physical system is in bench testing. The initial result establishes single-packet communication under controlled indoor conditions."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {statusCards.map((card) => (
            <div
              key={card.title}
              className="surface-panel rounded-[var(--radius-panel)] border border-graphite-700 p-6"
            >
              <h3 className="font-display text-lg font-semibold text-graphite-50">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-graphite-300">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="limits-heading">
        <SectionHeading eyebrow="Scope" title="What this page does not claim" />
        <ul className="mt-8 grid max-w-3xl list-disc gap-3 pl-5 text-graphite-300">
          <li>
            The physical PylonTrack system is in development. This website does not describe its
            detection methods.
          </li>
          <li>
            Physical judging accuracy, outdoor performance and airborne operation remain subjects
            for future testing.
          </li>
          <li>
            The simulator does not constitute physical hardware validation and does not implement
            any official rule set beyond the concept described above.
          </li>
        </ul>
      </section>

      <section className={sectionClass}>
        <DisclaimerPanel title="Experimental engineering initiative">
          PylonTrack is not certified, approved or endorsed by any external organisation. Nothing on
          this page implies competition approval.
        </DisclaimerPanel>
      </section>
    </>
  );
}
