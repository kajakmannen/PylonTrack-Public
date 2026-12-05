/**
 * Web Audio tone generator for the conceptual demonstration. Tones are synthesised, so no audio
 * files or dependencies are needed. The browser only allows sound after a user gesture, so the
 * context is created by `unlock()`, which the UI calls from a click.
 */
import type { AudioEvent } from './audio';
interface Tone {
  readonly frequency: number;
  readonly startS: number;
  readonly durationS: number;
  readonly type: OscillatorType;
  readonly level: number;
}

/** Each cue is a distinct sound pattern. Overlapping cues are cut off by the newer cue. */
const CUE_TONES: Record<AudioEvent['cue'], readonly Tone[]> = {
  'prep-start': [
    { frequency: 523, startS: 0, durationS: 0.18, type: 'triangle', level: 0.4 },
    { frequency: 784, startS: 0.2, durationS: 0.3, type: 'triangle', level: 0.4 },
  ],
  passage: [{ frequency: 1000, startS: 0, durationS: 0.08, type: 'sine', level: 0.5 }],
  cut: [{ frequency: 330, startS: 0, durationS: 0.45, type: 'sawtooth', level: 0.35 }],
  'double-cut': [
    { frequency: 415, startS: 0, durationS: 0.2, type: 'square', level: 0.35 },
    { frequency: 415, startS: 0.3, durationS: 0.2, type: 'square', level: 0.35 },
  ],
  // Used when spoken countdown is unavailable. A soft tone, distinct from the cut and start cues.
  countdown: [{ frequency: 660, startS: 0, durationS: 0.14, type: 'triangle', level: 0.4 }],
  start: [{ frequency: 1320, startS: 0, durationS: 0.5, type: 'square', level: 0.3 }],
  finish: [
    { frequency: 660, startS: 0, durationS: 0.2, type: 'triangle', level: 0.5 },
    { frequency: 880, startS: 0.22, durationS: 0.2, type: 'triangle', level: 0.5 },
    { frequency: 1320, startS: 0.44, durationS: 0.4, type: 'triangle', level: 0.5 },
  ],
};

export const DEFAULT_VOLUME = 0.7;

/** Continuous far-side turn tone: a steady sine, distinct from the cut, start and passage cues. */
const TURN_FREQUENCY_HZ = 740;
const TURN_LEVEL = 0.22;
/** Fade time on start and stop, in seconds, so the tone neither clicks nor cuts abruptly. */
const TURN_FADE_S = 0.03;

export interface SoundPlayer {
  /** Creates the audio context. Must be called from a user gesture. */
  unlock(): void;
  setVolume(volume: number): void;
  play(event: AudioEvent): void;
  stopCues(): void;
  /** Starts the continuous turn tone. Calls while it is already sounding are ignored. */
  startTurn(): void;
  /** Fades out the continuous turn tone. Safe to call when it is not sounding. */
  stopTurn(): void;
  close(): void;
}

export function createSoundPlayer(): SoundPlayer {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let volume = DEFAULT_VOLUME;
  let active: OscillatorNode[] = [];
  const starter = new Set<OscillatorNode>();
  let turn: { oscillator: OscillatorNode; gain: GainNode } | null = null;
  // Whether the turn tone is wanted. It may be requested before the context has resumed.
  let turnWanted = false;

  const stopActive = () => {
    for (const oscillator of active) oscillator.stop();
    active = [];
  };

  const stopCues = () => {
    stopActive();
    for (const oscillator of starter) oscillator.stop();
    starter.clear();
  };

  const stopTurnNow = () => {
    if (turn === null) return;
    turn.oscillator.stop();
    turn.oscillator.disconnect();
    turn.gain.disconnect();
    turn = null;
  };

  const beginTurn = () => {
    if (!turnWanted || turn !== null) return;
    if (context === null || master === null || context.state !== 'running') return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = TURN_FREQUENCY_HZ;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(TURN_LEVEL, now + TURN_FADE_S);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(now);
    turn = { oscillator, gain };
  };

  return {
    unlock() {
      if (context === null && typeof window !== 'undefined') {
        const audioWindow: {
          AudioContext?: typeof AudioContext;
          webkitAudioContext?: typeof AudioContext;
        } = window;
        const Constructor = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
        if (Constructor === undefined) return;
        context = new Constructor();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
      }
      void context?.resume().then(beginTurn, () => undefined);
    },

    setVolume(next) {
      volume = Math.min(Math.max(next, 0), 1);
      if (master !== null) master.gain.value = volume;
    },

    play(event) {
      if (context === null || master === null || context.state !== 'running') return;
      const startCue = event.cue === 'start';
      if (!startCue) stopActive();
      const now = context.currentTime;
      for (const tone of CUE_TONES[event.cue]) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = now + tone.startS;
        const end = start + tone.durationS;
        oscillator.type = tone.type;
        oscillator.frequency.value = tone.frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(tone.level, start + 0.005);
        gain.gain.setValueAtTime(tone.level, end - 0.01);
        gain.gain.linearRampToValueAtTime(0, end);
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(start);
        oscillator.stop(end + 0.01);
        if (startCue) starter.add(oscillator);
        else active.push(oscillator);
        oscillator.onended = () => {
          starter.delete(oscillator);
          active = active.filter((candidate) => candidate !== oscillator);
        };
      }
    },

    stopCues,

    startTurn() {
      turnWanted = true;
      beginTurn();
    },

    stopTurn() {
      turnWanted = false;
      if (turn === null || context === null) {
        turn = null;
        return;
      }
      const { oscillator, gain } = turn;
      turn = null;
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + TURN_FADE_S);
      oscillator.stop(now + TURN_FADE_S + 0.01);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    },

    close() {
      turnWanted = false;
      stopCues();
      stopTurnNow();
      void context?.close();
      context = null;
      master = null;
    },
  };
}
