import { EmptyState } from '../components/ui/EmptyState';
import { EngineeringJourney } from '../components/ui/EngineeringJourney';
import { MilestoneCard } from '../components/ui/MilestoneCard';
import { PageHeader } from '../components/ui/PageHeader';
import { DisclaimerPanel } from '../components/ui/Panels';
import { SectionHeading } from '../components/ui/Typography';
import { ButtonLink } from '../components/ui/Button';
import { hrefFor } from '../lib/router';

import { benchTestRigUpdateId } from '../content/benchTestRig';
import { developmentPhases, milestones, nextMajorMilestone } from '../content/milestones';
import { developmentUpdates } from '../content/updates';
import { websiteUpdatesForView } from '../content/websiteUpdates';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';
const showAssembledRig = websiteUpdatesForView(import.meta.env.DEV).some(
  ({ id }) => id === benchTestRigUpdateId,
);

export function DevelopmentPage() {
  return (
    <>
      <PageHeader
        eyebrow="Development dashboard"
        title="Physical PylonTrack development"
        description="A public overview of the development of the physical PylonTrack timing and judging system. Milestones are shown with their status, not as percentages."
        status="in-progress"
        actions={
          <ButtonLink variant="secondary" href={hrefFor('/methodology')}>
            Development Methodology
          </ButtonLink>
        }
      />

      <section className={sectionClass} aria-labelledby="status-heading">
        <SectionHeading
          eyebrow="Current position"
          title="What is complete and what is not"
          description={
            showAssembledRig
              ? 'The mechanical bench test rig has been manufactured and assembled. UWB electronics integration and physical hardware validation are planned.'
              : 'Completed items so far are conceptual and software work. Physical hardware validation is planned and has not been completed.'
          }
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="surface-panel rounded-[var(--radius-panel)] border border-graphite-700 p-6">
            <p className="telemetry-label text-signal-cyan">Next major milestone</p>
            <p className="mt-3 font-display text-2xl font-semibold text-graphite-50">
              {nextMajorMilestone}
            </p>
          </div>
          <DisclaimerPanel title="Not physical validation">
            {showAssembledRig
              ? 'The public simulator demonstrates the timing and judging workflow in software. The assembled rig is a mechanical milestone. Physical UWB bench testing and flight validation are planned.'
              : 'The public simulator is a software demonstration. Nothing on this page shows that the physical system has been built, tested on the bench, or flown. No regulatory approval is claimed.'}
          </DisclaimerPanel>
        </div>
      </section>

      <EngineeringJourney />

      {developmentPhases.map((phase) => {
        const phaseMilestones = milestones.filter((milestone) => milestone.phaseId === phase.id);
        return (
          <section
            key={phase.id}
            className={`${sectionClass} border-t border-graphite-800`}
            aria-labelledby={`phase-${phase.id}`}
          >
            <SectionHeading id={`phase-${phase.id}`} eyebrow="Phase" title={phase.title} />
            <p className="mt-4 max-w-3xl text-graphite-300">{phase.description}</p>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {phaseMilestones.map((milestone) => (
                <MilestoneCard key={milestone.id} milestone={milestone} />
              ))}
            </div>
          </section>
        );
      })}

      <section
        className={`${sectionClass} border-t border-graphite-800`}
        aria-labelledby="updates-heading"
      >
        <SectionHeading eyebrow="Updates" title="Latest updates" />
        <div className="mt-10">
          {developmentUpdates.length === 0 ? (
            <EmptyState title="No updates yet" description="Project updates will appear here." />
          ) : (
            <ol className="flex flex-col gap-4">
              {developmentUpdates.map((update) => (
                <li
                  key={update.id}
                  className="surface-panel grid gap-3 rounded-[var(--radius-panel)] border border-graphite-700 p-6 sm:grid-cols-[8rem_1fr]"
                >
                  <time dateTime={update.date} className="telemetry-label text-graphite-400">
                    {update.date}
                  </time>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-lg font-semibold text-graphite-50">
                      {update.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-graphite-300">{update.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
