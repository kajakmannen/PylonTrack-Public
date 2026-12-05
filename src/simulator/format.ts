/**
 * Formats a duration in integer milliseconds as m:ss.mmm for timing displays.
 */
export function formatLapTime(ms: number | null): string {
  if (ms === null) return '—';
  const safe = Math.max(0, Math.round(ms));
  const minutes = Math.floor(safe / 60_000);
  const seconds = Math.floor((safe % 60_000) / 1000);
  const millis = safe % 1000;
  return `${String(minutes)}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

export function formatSeconds(ms: number | null): string {
  return ms === null ? '—' : (ms / 1000).toFixed(3);
}

/** Formats P1 reaction time in seconds, rounding to the nearest 10 milliseconds. */
export function formatP1ReactionTime(ms: number | null): string {
  return ms === null ? '—' : (Math.round(ms / 10) / 100).toFixed(2);
}

/** Formats a demonstration penalty as a signed lap time, or an em dash when there is none. */
export function formatPenalty(ms: number | null): string {
  return ms !== null && ms > 0 ? `+${formatLapTime(ms)}` : '—';
}

/** Formats the race clock as m:ss.cc (two decimals, centiseconds) for the heat clock. */
export function formatRaceClock(ms: number | null): string {
  if (ms === null) return '—';
  const safe = Math.max(0, Math.floor(ms / 10));
  const minutes = Math.floor(safe / 6000);
  const seconds = Math.floor((safe % 6000) / 100);
  const centis = safe % 100;
  return `${String(minutes)}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

/** Formats the preparation countdown as whole seconds, rounding up until zero. */
export function formatCountdown(ms: number): string {
  return String(Math.max(0, Math.ceil(ms / 1000)));
}
