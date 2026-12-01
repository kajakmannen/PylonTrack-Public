import { PageHeader } from '../components/ui/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { DisclaimerPanel } from '../components/ui/Panels';
import { LiveSimulator } from '../components/simulator/LiveSimulator';
import { hrefFor } from '../lib/router';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';

export function SimulatorPage() {
  return (
    <>
      <PageHeader
        compact
        eyebrow="Live Simulator"
        title="Conceptual race demonstration"
        description="A public conceptual demonstration of counterclockwise pylon flight, simulated turn and cut indications, and live timing. It is not a live timing system and does not implement official penalty rules."
        status="experimental"
        actions={
          <ButtonLink href={hrefFor('/development')} variant="secondary">
            Follow development
          </ButtonLink>
        }
      />

      <section
        className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8"
        aria-label="Conceptual race simulator"
      >
        <LiveSimulator />
      </section>

      <section className={sectionClass}>
        <DisclaimerPanel title="Public conceptual demonstration">
          The simulator is a public conceptual demonstration. It contains no proprietary PylonTrack
          detection algorithms. Cuts and signal lights are simulated indications and are not
          official race penalty logic.
        </DisclaimerPanel>
      </section>
    </>
  );
}
