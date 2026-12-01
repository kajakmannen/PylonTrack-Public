import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'racing';

const variantClasses: Record<Variant, string> = {
  primary: 'bg-signal-cyan text-graphite-950 hover:bg-graphite-50 shadow-glow',
  secondary:
    'border border-graphite-600 bg-graphite-800 text-graphite-100 hover:border-signal-cyan hover:text-signal-cyan',
  ghost: 'text-graphite-300 hover:text-signal-cyan',
  racing:
    'bg-racing-red text-white shadow-[0_0_28px_-6px_rgb(225_29_42/0.7)] hover:bg-racing-red-bright',
};

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold tracking-wide transition-colors duration-200 ease-telemetry';

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  children: ReactNode;
}

/** Link-styled button for internal hash routes. */
export function ButtonLink({ href, variant = 'primary', children }: ButtonLinkProps) {
  return (
    <a href={href} className={`${baseClasses} ${variantClasses[variant]}`}>
      {children}
    </a>
  );
}

interface ButtonProps {
  type?: 'button' | 'submit';
  variant?: Variant;
  onClick?: () => void;
  ariaExpanded?: boolean;
  ariaControls?: string;
  ariaLabel?: string;
  disabled?: boolean;
  children: ReactNode;
}

export function Button({
  type = 'button',
  variant = 'secondary',
  onClick,
  ariaExpanded,
  ariaControls,
  ariaLabel,
  disabled = false,
  children,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      aria-label={ariaLabel}
      className={`${baseClasses} ${variantClasses[variant]} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-graphite-800 disabled:hover:text-graphite-100`}
    >
      {children}
    </button>
  );
}
