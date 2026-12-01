import type { ReactNode } from 'react';
import { StatusBadge } from './StatusBadge';
import type { RaceStatus } from '../../types/content';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  status?: RaceStatus;
  actions?: ReactNode;
  compact?: boolean;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  status,
  actions,
  compact = false,
}: PageHeaderProps) {
  return (
    <header className="technical-grid page-header relative overflow-hidden border-b border-graphite-700">
      <div
        className={`mx-auto flex max-w-6xl flex-col px-4 sm:px-6 ${
          compact ? 'gap-4 py-8 sm:py-10' : 'gap-6 py-14 sm:py-20'
        }`}
      >
        {status && <StatusBadge status={status} />}
        <div className="flex flex-col gap-4">
          <p className="telemetry-label text-signal-cyan">{eyebrow}</p>
          <h1
            className={`font-display font-bold tracking-tight text-graphite-50 ${
              compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl'
            }`}
          >
            {title}
          </h1>
          <p className="max-w-2xl text-lg text-graphite-300">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </header>
  );
}
