import type { RaceStatus } from '../../types/content';

const statusStyles: Record<RaceStatus, { label: string; classes: string }> = {
  complete: {
    label: 'Completed',
    classes: 'border-status-complete/40 text-status-complete',
  },
  established: {
    label: 'Established',
    classes: 'border-status-complete/40 text-status-complete',
  },
  'in-progress': {
    label: 'In progress',
    classes: 'border-status-progress/40 text-status-progress',
  },
  preparation: {
    label: 'Preparation ongoing',
    classes: 'border-status-progress/40 text-status-progress',
  },
  planned: {
    label: 'Planned',
    classes: 'border-status-planned/40 text-status-planned',
  },
  experimental: {
    label: 'Experimental',
    classes: 'border-status-experimental/50 text-status-experimental',
  },
  pending: {
    label: 'Pending',
    classes: 'border-status-pending/40 text-status-pending',
  },
  blocked: {
    label: 'Blocked',
    classes: 'border-status-blocked/40 text-status-blocked',
  },
};

interface StatusBadgeProps {
  status: RaceStatus;
  /** Overrides the default label for the status. */
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const style = statusStyles[status];
  return (
    <span
      data-status={status}
      className={`telemetry-label inline-flex items-center gap-2 self-start rounded-full border bg-graphite-900/60 px-3 py-1 ${style.classes}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label ?? style.label}
    </span>
  );
}
