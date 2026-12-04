import { OrbitalMark } from './OrbitalMark';

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <OrbitalMark className="w-14 shrink-0 sm:w-16" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold text-graphite-50">PylonTrack</span>
        <span className="telemetry-label mt-1 hidden text-[0.55rem] tracking-[0.16em] text-graphite-400 sm:block">
          Electronic pylon judging &amp; timing
        </span>
      </span>
    </span>
  );
}
