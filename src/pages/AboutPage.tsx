import { PageHeader } from '../components/ui/PageHeader';
import { DisclaimerPanel } from '../components/ui/Panels';
import { SectionHeading } from '../components/ui/Typography';
import { projectInfo, siteConfig } from '../content/site';
import { ButtonLink } from '../components/ui/Button';
import { hrefFor } from '../lib/router';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';

export function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="About the project"
        description={siteConfig.tagline}
        status="experimental"
      />

      <section className={sectionClass} aria-labelledby="overview-heading">
        <SectionHeading eyebrow="Overview" title="What PylonTrack is" />
        <div className="surface-panel mt-8 flex max-w-3xl flex-col gap-4 rounded-[var(--radius-panel)] border border-graphite-700 p-6 text-lg leading-relaxed text-graphite-300 sm:p-8">
          {projectInfo.overview.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-5">
          <ButtonLink variant="secondary" href={hrefFor('/methodology')}>
            Development Methodology
          </ButtonLink>
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="status-heading">
        <SectionHeading eyebrow="Status" title="Development state" />
        <dl className="mt-8 grid max-w-3xl gap-4 text-sm sm:grid-cols-2">
          <div className="surface-panel rounded-[var(--radius-panel)] border border-graphite-700 p-5">
            <dt className="telemetry-label text-graphite-400">Stage</dt>
            <dd className="mt-2 text-graphite-100">{siteConfig.developmentState}</dd>
          </div>
          <div className="surface-panel rounded-[var(--radius-panel)] border border-graphite-700 p-5">
            <dt className="telemetry-label text-graphite-400">Information</dt>
            <dd className="mt-2 text-graphite-100">
              Public information only. Engineering details that are not yet public are not published
              here.
            </dd>
          </div>
        </dl>
      </section>

      <section className={sectionClass}>
        <DisclaimerPanel>
          The project is not certified, approved or endorsed by any external organisation. Licensing
          terms for project materials have not been decided and no open-source licence is granted by
          this site.
        </DisclaimerPanel>
      </section>
    </>
  );
}
