import type { ReactNode } from 'react';
import { OrbitalMark } from './OrbitalMark';
import { RacingDivider } from './RacingDivider';

interface HeroProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  /** Secondary panel shown beside the headline on wide screens. */
  aside?: ReactNode;
}

/**
 * Headline and introduction sit in a translucent panel on the left, with calls to
 * action at the bottom of the same column. The shared site background shows through.
 */
export function Hero({ eyebrow, title, description, actions, aside }: HeroProps) {
  return (
    <section className="relative">
      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pt-12 pb-14 sm:px-6 lg:min-h-[44rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:gap-10 lg:pt-16 lg:pb-12">
        <div className="flex flex-col gap-6 rounded-sm border border-graphite-700/60 bg-graphite-950/45 p-6 sm:p-8 lg:justify-between">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <OrbitalMark className="w-24 shrink-0 sm:w-28" alt="PylonTrack" />
              <p className="telemetry-label text-signal-cyan">{eyebrow}</p>
            </div>
            <h1 className="font-display max-w-3xl text-5xl leading-[0.95] font-black tracking-tight text-graphite-50 uppercase italic sm:text-6xl lg:text-[4.25rem]">
              {title}
            </h1>
            <div className="max-w-xl text-lg leading-relaxed text-graphite-300">{description}</div>
          </div>
          {actions && <div className="flex flex-wrap gap-3 pt-2">{actions}</div>}
        </div>
        {aside && <div className="lg:self-start">{aside}</div>}
      </div>
      <RacingDivider className="relative" />
    </section>
  );
}
