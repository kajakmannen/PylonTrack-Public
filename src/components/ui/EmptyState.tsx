import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="technical-grid flex flex-col items-center gap-3 rounded-[var(--radius-panel)] border border-dashed border-graphite-600 bg-graphite-850/60 px-6 py-12 text-center">
      <div className="text-graphite-400">
        {icon ?? <Inbox aria-hidden="true" className="size-8" />}
      </div>
      <h3 className="font-display text-lg font-semibold text-graphite-100">{title}</h3>
      <p className="max-w-md text-sm text-graphite-400">{description}</p>
    </div>
  );
}
