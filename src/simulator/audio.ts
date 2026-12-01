/**
 * Audio feedback events for the conceptual demonstration.
 *
 * Events come from the simulated race events and session state only, never from animation frames.
 * A cursor records the race time already reported, so each event is emitted exactly once even when
 * the page re-renders often, the clock is paused or resumed, or the simulation speed changes.
 */
import type { AircraftRace, SessionPhase, SessionState } from './race';

/** The countdown is announced during this many final seconds of the preparation. */
export const COUNTDOWN_ANNOUNCED_SECONDS = 10;

/** The aircraft whose passages, cuts and completion are reported as audio. */
export interface AudioFeed {
  readonly id: string;
  readonly race: AircraftRace;
}

export type AudioEvent =
  | { readonly cue: 'prep-start' }
  | { readonly cue: 'passage'; readonly pylon: 1 | 2 | 3; readonly lap: number }
  | { readonly cue: 'cut'; readonly cutNumber: 1 }
  | { readonly cue: 'double-cut'; readonly cutNumber: 2 }
  | { readonly cue: 'countdown'; readonly secondsLeft: number }
  | { readonly cue: 'start' }
  | { readonly cue: 'finish' };

export interface AudioCursor {
  readonly feedId: string | null;
  readonly phase: SessionPhase;
  /** Race time already reported. Events up to and including this time have been emitted. */
  readonly raceMs: number;
  /** Last countdown second reported during the preparation. */
  readonly countdownSecond: number | null;
}

export interface AudioOptions {
  readonly countdownSounds: boolean;
  /**
   * Whether valid passages play a short confirmation cue. Training Mode turns this off because its
   * continuous turn tone replaces the confirmation. Defaults to true.
   */
  readonly passageCues?: boolean;
}

export interface AudioAdvance {
  readonly cursor: AudioCursor;
  readonly events: readonly AudioEvent[];
}

function countdownSecondsLeft(session: SessionState): number | null {
  if (session.phase !== 'preparing') return null;
  return Math.ceil(session.remainingMs / 1000);
}

export function initialAudioCursor(): AudioCursor {
  return { feedId: null, phase: 'ready', raceMs: 0, countdownSecond: null };
}

/** Race events of the feed in the half-open window (from, to], in time order. */
function raceEventsBetween(
  feed: AudioFeed,
  from: number,
  to: number,
  passageCues: boolean,
): AudioEvent[] {
  return feed.race.events
    .filter(
      (event) =>
        event.timeMs > from && event.timeMs <= to && (passageCues || event.kind !== 'passage'),
    )
    .map((event): AudioEvent => {
      if (event.kind === 'cut') {
        return event.cutNumber === 2
          ? { cue: 'double-cut', cutNumber: 2 }
          : { cue: 'cut', cutNumber: 1 };
      }
      return { cue: 'passage', pylon: event.pylon, lap: event.lap };
    });
}

/**
 * Advances the audio cursor to the current session state and returns the events that have
 * become due since the previous call.
 *
 * Preparation, countdown and start belong to the whole heat and are reported regardless of the
 * followed aircraft. Passages, cuts and completion are reported only for the followed aircraft.
 */
export function advanceAudio(
  cursor: AudioCursor,
  session: SessionState,
  feed: AudioFeed | null,
  options: AudioOptions,
): AudioAdvance {
  const feedId = feed?.id ?? null;
  const events: AudioEvent[] = [];

  if (cursor.phase === 'ready' && session.phase === 'preparing') {
    events.push({ cue: 'prep-start' });
  }

  if (cursor.phase !== 'racing' && session.phase === 'racing') {
    events.push({ cue: 'start' });
  }

  const secondsLeft = countdownSecondsLeft(session);
  if (
    secondsLeft !== null &&
    secondsLeft >= 1 &&
    secondsLeft <= COUNTDOWN_ANNOUNCED_SECONDS &&
    secondsLeft !== cursor.countdownSecond &&
    options.countdownSounds
  ) {
    events.push({ cue: 'countdown', secondsLeft });
  }

  // Without a followed aircraft, after the followed aircraft changes, or after a reset, start from
  // the current position: earlier aircraft events must not be replayed.
  if (feed === null || feedId !== cursor.feedId || session.phase === 'ready') {
    return {
      cursor: {
        feedId,
        phase: session.phase,
        raceMs: session.raceMs ?? 0,
        countdownSecond: secondsLeft,
      },
      events,
    };
  }

  if (session.raceMs !== null) {
    events.push(
      ...raceEventsBetween(feed, cursor.raceMs, session.raceMs, options.passageCues ?? true),
    );
  }

  // Completion is signalled only for an aircraft that finished the race, not one disqualified.
  if (
    cursor.phase !== 'finished' &&
    session.phase === 'finished' &&
    feed.race.rawFinishMs !== null
  ) {
    events.push({ cue: 'finish' });
  }

  return {
    cursor: {
      feedId,
      phase: session.phase,
      raceMs: session.raceMs ?? cursor.raceMs,
      countdownSecond: secondsLeft,
    },
    events,
  };
}
