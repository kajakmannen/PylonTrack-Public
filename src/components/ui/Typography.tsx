import type { ReactNode } from 'react';

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  align?: 'left' | 'center';
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  children,
  align = 'left',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'text-center items-center' : 'items-start';
  return (
    <div className={`section-heading flex flex-col gap-3 ${alignment}`}>
      {eyebrow && <p className="telemetry-label text-signal-cyan">{eyebrow}</p>}
      <h2
        id={id}
        className="font-display text-2xl font-semibold tracking-tight text-graphite-50 sm:text-3xl"
      >
        {title}
      </h2>
      {description && <p className="max-w-2xl text-graphite-300">{description}</p>}
      {children}
    </div>
  );
}

interface InfoCardProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}

export function InfoCard({ title, icon, children }: InfoCardProps) {
  return (
    <article className="surface-panel flex flex-col gap-3 rounded-[var(--radius-panel)] border border-graphite-700 p-6 shadow-panel transition-colors duration-200 hover:border-graphite-600">
      {icon && <div className="text-signal-cyan">{icon}</div>}
      <h3 className="font-display text-lg font-semibold text-graphite-50">{title}</h3>
      <div className="text-sm leading-relaxed text-graphite-300">{children}</div>
    </article>
  );
}
