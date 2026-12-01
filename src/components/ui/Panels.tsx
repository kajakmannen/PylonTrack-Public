import type { ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';

interface TechnicalPanelProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** Panel with a telemetry-style header bar and a subtle technical grid. */
export function TechnicalPanel({ label, children, className = '' }: TechnicalPanelProps) {
  return (
    <section
      className={`surface-panel relative overflow-hidden rounded-[var(--radius-panel)] border border-graphite-700 shadow-panel ${className}`}
    >
      <div className="flex items-center justify-between border-b border-graphite-700 bg-graphite-800/70 px-5 py-2.5">
        <span className="telemetry-label text-signal-cyan">{label}</span>
        <span aria-hidden="true" className="flex gap-1">
          <span className="size-1.5 rounded-full bg-graphite-600" />
          <span className="size-1.5 rounded-full bg-graphite-600" />
          <span className="size-1.5 rounded-full bg-signal-cyan" />
        </span>
      </div>
      <div className="technical-grid p-6">{children}</div>
    </section>
  );
}

interface DisclaimerPanelProps {
  title?: string;
  children: ReactNode;
}

export function DisclaimerPanel({
  title = 'Experimental, not certified',
  children,
}: DisclaimerPanelProps) {
  return (
    <aside
      aria-label="Disclaimer"
      className="flex gap-4 rounded-[var(--radius-panel)] border border-status-experimental/30 bg-status-experimental/5 p-5"
    >
      <TriangleAlert
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-status-experimental"
      />
      <div className="flex flex-col gap-1 text-sm text-graphite-300">
        <p className="font-semibold text-graphite-100">{title}</p>
        <div>{children}</div>
      </div>
    </aside>
  );
}
