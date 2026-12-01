import type { ReactNode } from 'react';
import { ExternalLink as ExternalLinkIcon, Link2Off } from 'lucide-react';
import type { ExternalLinkConfig } from '../../types/content';
import { isConfiguredLink } from '../../lib/links';

interface ExternalLinkProps {
  link: ExternalLinkConfig;
  /** Optional visible text. Defaults to the configured label. */
  children?: ReactNode;
  className?: string;
}

/**
 * Renders an active external link only when the link is configured.
 * Unconfigured links are shown as a non-clickable marker with no href.
 */
export function ExternalLink({ link, children, className = '' }: ExternalLinkProps) {
  const text = children ?? link.label;

  if (!isConfiguredLink(link)) {
    return (
      <span
        aria-disabled="true"
        data-link-state="pending"
        className={`inline-flex items-center gap-2 text-sm text-graphite-400 ${className}`}
      >
        <Link2Off aria-hidden="true" className="size-4" />
        {text} <span className="telemetry-label">(link pending)</span>
      </span>
    );
  }

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      data-link-state="active"
      className={`inline-flex min-h-6 items-center gap-2 text-sm font-semibold text-signal-cyan underline-offset-4 hover:underline ${className}`}
    >
      {text}
      <ExternalLinkIcon aria-hidden="true" className="size-4" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
