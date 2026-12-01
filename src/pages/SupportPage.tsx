import { PageHeader } from '../components/ui/PageHeader';
import { ExternalLink } from '../components/ui/ExternalLink';
import { DisclaimerPanel } from '../components/ui/Panels';
import { SectionHeading } from '../components/ui/Typography';
import { externalLinks } from '../content/links';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';

export function SupportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Support"
        title="Support the project"
        description="PylonTrack is developed as an independent, experimental engineering initiative. Support helps fund the development work."
        status="experimental"
      />

      <section className={sectionClass} aria-labelledby="campaign-heading">
        <SectionHeading eyebrow="Fundraising" title="Campaign objective" />
        <div className="mt-8 flex max-w-3xl flex-col gap-6">
          <div className="surface-panel rounded-[var(--radius-panel)] border border-t-4 border-graphite-700 border-t-racing-red p-6 shadow-panel">
            <p className="telemetry-label text-graphite-400">Objective</p>
            <p className="mt-2 font-display text-4xl font-semibold text-graphite-50">SEK 30,000</p>
            <p className="mt-4 text-graphite-300">
              The campaign is run on ViBackar, a Swedish crowdfunding platform. Contributions are
              made on that platform, not on this website.
            </p>
            <div className="mt-6">
              <ExternalLink link={externalLinks.fundraising} />
            </div>
          </div>
          <p className="text-graphite-300">
            No progress figures are shown on this site. The current status is available on the
            campaign page.
          </p>
          <p className="text-graphite-300">
            If you cannot contribute financially, you can help by sharing the campaign with others
            interested in pylon racing.
          </p>
        </div>
      </section>

      <section className={sectionClass}>
        <DisclaimerPanel title="Independent project">
          The campaign is for the PylonTrack development initiative. It is not run by, and does not
          imply endorsement from, any external organisation, including the Swedish Model Aircraft
          Federation.
        </DisclaimerPanel>
      </section>
    </>
  );
}
