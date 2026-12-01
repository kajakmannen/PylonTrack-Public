interface WordmarkProps {
  className?: string;
}

/**
 * Temporary typographic wordmark. Replace with approved branding assets when available.
 */
export function Wordmark({ className = '' }: WordmarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span aria-hidden="true" className="flex w-5 -skew-x-12 flex-col gap-[3px]">
        <span className="h-[3px] w-full bg-racing-red" />
        <span className="h-[2px] w-3/5 bg-graphite-300/70" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display -skew-x-6 text-lg font-black uppercase italic tracking-[0.06em] text-graphite-50">
          Pylon<span className="text-racing-red-bright">Track</span>
        </span>
        <span className="telemetry-label mt-1 text-[0.55rem] tracking-[0.16em] text-graphite-400">
          Electronic pylon judging &amp; timing
        </span>
      </span>
    </span>
  );
}
