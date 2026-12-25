import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  formatPublicationDate,
  latestFirst,
  type WebsiteUpdate,
} from '../../content/websiteUpdates';
import { hrefFor, parseHashPath } from '../../lib/router';
import { OrbitalMark } from './OrbitalMark';
import { PhotoGallery } from './PhotoGallery';

function UpdateEntry({ update, featured = false }: { update: WebsiteUpdate; featured?: boolean }) {
  const { details } = update;
  const links = [update.link, ...(update.relatedLinks ?? [])].filter((link) => link !== undefined);

  return (
    <li
      className={
        featured
          ? 'border-l-2 border-l-racing-red bg-graphite-800/45 px-3 py-2.5 sm:px-4'
          : 'px-3 py-2.5 sm:px-4'
      }
    >
      <article id={`website-update-${update.id}`} tabIndex={-1} className="scroll-mt-24 space-y-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3
            className={`font-display font-bold text-graphite-50 ${featured ? 'text-base sm:text-lg' : 'text-sm'}`}
          >
            {update.version && `v${update.version} – `}
            {update.headline}
          </h3>
          {update.publishedAt ? (
            <time dateTime={update.publishedAt} className="text-xs tabular-nums text-graphite-300">
              {formatPublicationDate(update.publishedAt)}
            </time>
          ) : (
            <span className="text-xs font-semibold text-status-experimental">
              Unpublished preview
            </span>
          )}
        </div>
        {update.milestoneDate && (
          <p className="text-xs text-graphite-300">
            Engineering milestone ·{' '}
            <time dateTime={update.milestoneDate} className="tabular-nums">
              {formatPublicationDate(update.milestoneDate)}
            </time>
          </p>
        )}
        <p className="max-w-3xl text-sm leading-relaxed text-graphite-300">{update.description}</p>
        {details && (
          <div className="max-w-3xl space-y-2 text-sm leading-relaxed text-graphite-300">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap">
              <p>{details.introduction}</p>
              {details.showLogo && <OrbitalMark className="w-24 shrink-0" alt="PT Orbital" />}
            </div>
            {details.highlightsTitle && (
              <div>
                <h4 className="font-semibold text-graphite-100">{details.highlightsTitle}</h4>
                {details.highlights && (
                  <ul className="grid list-disc gap-x-8 gap-y-1 pl-5 sm:grid-cols-2">
                    {details.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                )}
                {details.figures && (
                  <dl className="mt-1 grid max-w-sm grid-cols-2 gap-2">
                    {details.figures.map(({ value, label }) => (
                      <div
                        key={label}
                        className="flex flex-col gap-0.5 rounded-sm border border-graphite-700 bg-navy-950/75 px-3 py-1.5"
                      >
                        <dt className="order-2 text-xs leading-tight">{label}</dt>
                        <dd className="font-display order-1 text-lg leading-tight font-bold text-signal-cyan tabular-nums">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
            {details.closingTitle && (
              <h4 className="font-semibold text-graphite-100">{details.closingTitle}</h4>
            )}
            {details.closing.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {details.validationStatus && (
              <p className="font-semibold text-graphite-100">{details.validationStatus}</p>
            )}
          </div>
        )}
        {update.photos?.length ? (
          <div className="py-1">
            <PhotoGallery photos={update.photos} />
          </div>
        ) : null}
        {links.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {links.map(({ path, section, label }) => (
              <a
                key={hrefFor(path, section)}
                href={hrefFor(path, section)}
                className="inline-flex items-center gap-1 text-sm font-medium text-signal-cyan underline-offset-4 hover:underline"
              >
                {label}
                <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
              </a>
            ))}
          </div>
        )}
      </article>
    </li>
  );
}

export function WebsiteUpdates({ updates }: { updates: readonly WebsiteUpdate[] }) {
  const section = useRef<HTMLElement>(null);
  const sorted = latestFirst(updates);
  const recent = sorted.slice(0, 3);
  const older = sorted.slice(3);

  useEffect(() => {
    const focusUpdate = () => {
      const { hash } = window.location;
      if (parseHashPath(hash) !== '/') return;
      const target = new URLSearchParams(hash.split('?')[1]).get('section');
      if (!target?.startsWith('website-update-')) return;
      const entry = document.getElementById(target);
      if (!entry || !section.current?.contains(entry)) return;
      const archive = entry.closest('details');
      if (archive) archive.open = true;
      entry.focus({ preventScroll: true });
      entry.scrollIntoView();
    };
    focusUpdate();
    window.addEventListener('hashchange', focusUpdate);
    return () => {
      window.removeEventListener('hashchange', focusUpdate);
    };
  }, []);
  return (
    <section
      ref={section}
      aria-labelledby="website-updates"
      className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7"
    >
      <div className="rounded-panel border border-graphite-700 bg-graphite-850/75">
        <h2
          id="website-updates"
          className="border-b border-graphite-700 px-3 py-2 text-sm font-bold text-graphite-100 sm:px-4"
        >
          Latest Updates
        </h2>
        <ol aria-label="Recent website updates" className="divide-y divide-graphite-700">
          {recent.map((update, index) => (
            <UpdateEntry key={update.id} update={update} featured={index === 0} />
          ))}
        </ol>
        {older.length > 0 && (
          <details className="border-t border-graphite-700">
            <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-signal-cyan sm:px-4">
              Full update history
            </summary>
            <ol
              aria-label="Earlier website updates"
              start={4}
              className="divide-y divide-graphite-700 border-t border-graphite-700"
            >
              {older.map((update) => (
                <UpdateEntry key={update.id} update={update} />
              ))}
            </ol>
          </details>
        )}
      </div>
    </section>
  );
}
