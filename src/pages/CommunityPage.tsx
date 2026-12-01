import { PageHeader } from '../components/ui/PageHeader';
import { ExternalLink } from '../components/ui/ExternalLink';
import { ButtonLink } from '../components/ui/Button';
import { InfoCard, SectionHeading } from '../components/ui/Typography';
import { externalLinks } from '../content/links';
import { hrefFor } from '../lib/router';
import { isConfiguredLink } from '../lib/links';
import { HeartHandshake, Link2, Mail, Users, Video } from 'lucide-react';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';

export function CommunityPage() {
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Follow and get involved"
        description="Find the project's community group, videos and useful references. Links that have not yet been confirmed are shown as pending and cannot be clicked."
      />

      <section className={sectionClass} aria-labelledby="channels-heading">
        <SectionHeading eyebrow="Channels" title="Where to follow the project" />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <InfoCard title="Community group" icon={<Users className="size-5" />}>
            <p className="mb-4">The Swedish pylon flying interest group (SPI) on Facebook.</p>
            <ExternalLink link={externalLinks.facebookGroup} />
          </InfoCard>
          <InfoCard title="Videos" icon={<Video className="size-5" />}>
            <p className="mb-4">Development videos from the PylonTrack playlist on YouTube.</p>
            <ExternalLink link={externalLinks.youtubePlaylist} />
          </InfoCard>
          <InfoCard title="Support the project" icon={<HeartHandshake className="size-5" />}>
            <p className="mb-4">The current fundraising campaign and its objective.</p>
            <ButtonLink href={hrefFor('/support')} variant="secondary">
              Support page
            </ButtonLink>
          </InfoCard>
          {isConfiguredLink(externalLinks.contact) && (
            <InfoCard title="Contact" icon={<Mail className="size-5" />}>
              <p className="mb-4">Contact details will be published when they are confirmed.</p>
              <ExternalLink link={externalLinks.contact} />
            </InfoCard>
          )}
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="links-heading">
        <SectionHeading
          eyebrow="Useful links"
          title="References"
          description="These pages are provided for reference only. Their inclusion does not imply endorsement by PylonTrack or any other party."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <InfoCard title="Swedish model aircraft federation" icon={<Link2 className="size-5" />}>
            <p className="mb-4">The national federation for model aircraft in Sweden.</p>
            <ExternalLink link={externalLinks.smff} />
          </InfoCard>
          <InfoCard title="FAI CIAM General Rules" icon={<Link2 className="size-5" />}>
            <p className="mb-4">
              The FAI General Rules document for model aircraft competition. It is not the full F3D
              or F3E rulebook.
            </p>
            <ExternalLink link={externalLinks.faiCiamRules} />
          </InfoCard>
        </div>
      </section>
    </>
  );
}
