import { Flag } from 'lucide-react';
import type { Milestone } from '../../types/content';
import { StatusBadge } from './StatusBadge';

export function MilestoneCard({ milestone }: { milestone: Milestone }) {
  return (
    <article
      data-testid="milestone-card"
      className="surface-panel flex flex-col gap-4 rounded-[var(--radius-panel)] border border-graphite-700 p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <Flag aria-hidden="true" className="size-5 text-graphite-400" />
        <StatusBadge status={milestone.status} />
      </div>
      <h3 className="font-display text-lg font-semibold text-graphite-50">{milestone.title}</h3>
      <p className="text-sm leading-relaxed text-graphite-300">{milestone.summary}</p>
    </article>
  );
}
