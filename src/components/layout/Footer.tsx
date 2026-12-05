import { externalLinks } from '../../content/links';
import { siteConfig } from '../../content/site';
import { hrefFor } from '../../lib/router';
import { isConfiguredLink } from '../../lib/links';
import { ExternalLink } from '../ui/ExternalLink';
import { Wordmark } from '../ui/Wordmark';
import { VisitorStatistics } from '../ui/VisitorStatistics';

const footerLinkClass = 'inline-flex min-h-6 items-center text-graphite-300 hover:text-signal-cyan';

export function Footer() {
  return (
    <footer className="surface-footer border-t border-graphite-700">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Wordmark />
          <p className="max-w-xs text-sm text-graphite-400">{siteConfig.tagline}</p>
          <p className="telemetry-label text-status-experimental">{siteConfig.developmentState}</p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <p className="telemetry-label mb-2 text-graphite-400">Explore</p>
          <a className={footerLinkClass} href={hrefFor('/technology')}>
            How it works
          </a>
          <a className={footerLinkClass} href={hrefFor('/simulator')}>
            Live Simulator
          </a>
          <a className={footerLinkClass} href={hrefFor('/development')}>
            Development
          </a>
          <a className={footerLinkClass} href={hrefFor('/media')}>
            Videos
          </a>
          <a className={footerLinkClass} href={hrefFor('/about')}>
            About this project
          </a>
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <p className="telemetry-label mb-2 text-graphite-400">Follow and support</p>
          <ExternalLink link={externalLinks.facebookGroup} />
          <ExternalLink link={externalLinks.youtubePlaylist} />
          <a className={footerLinkClass} href={hrefFor('/support')}>
            Support the project
          </a>
          {isConfiguredLink(externalLinks.contact) && <ExternalLink link={externalLinks.contact} />}
          <p className="telemetry-label mb-2 mt-4 text-graphite-400">References</p>
          <ExternalLink link={externalLinks.smff} />
          <ExternalLink link={externalLinks.faiCiamRules} />
        </div>
      </div>
      <VisitorStatistics />
      <div className="border-t border-graphite-800">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-graphite-500 sm:px-6">
          PylonTrack is an experimental engineering initiative. It is not certified, approved or
          endorsed by any external organisation.
        </p>
      </div>
    </footer>
  );
}
