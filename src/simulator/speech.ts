/**
 * Spoken countdown for the conceptual demonstration, using the browser's speech synthesis.
 *
 * Speech is optional. When it is unavailable, or fails, the caller plays a tone instead, and the
 * status reports the reason. Speech never drives the race clock.
 */

export interface SpeechVoiceLike {
  readonly name: string;
  readonly lang: string;
}

export interface SpeechOptions {
  readonly voice: SpeechVoiceLike | null;
  readonly volume: number;
}

/** Minimal speech port, implemented by the browser adapter and by test doubles. */
export interface SpeechEngine {
  cancel(): void;
  getVoices(): readonly SpeechVoiceLike[];
  speak(text: string, options: SpeechOptions, onError: (error: string) => void): void;
}

export type SpeechStatus =
  | { readonly kind: 'speech'; readonly voice: string }
  | { readonly kind: 'tones'; readonly reason: string };

const COUNTDOWN_WORDS: Readonly<Record<number, string>> = {
  10: 'ten',
  9: 'nine',
  8: 'eight',
  7: 'seven',
  6: 'six',
  5: 'five',
  4: 'four',
  3: 'three',
  2: 'two',
  1: 'one',
  0: 'zero',
};

export function countdownWord(secondsLeft: number): string | null {
  return COUNTDOWN_WORDS[secondsLeft] ?? null;
}

export function speechStatusText(status: SpeechStatus): string {
  return status.kind === 'speech'
    ? `Spoken countdown: ${status.voice}.`
    : `Spoken countdown unavailable: ${status.reason} Tones are used instead.`;
}

const PREFERRED_VOICE = /male|daniel|david|guy|mark|james|george|alex/i;
const EXCLUDED_VOICE = /female|samantha|victoria|karen|zira|hazel|susan|fiona/i;

/** Chooses an English voice, preferring a lower-pitched, announcer-like one when available. */
export function pickVoice(voices: readonly SpeechVoiceLike[]): SpeechVoiceLike | null {
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
  if (english.length === 0) return null;
  const preferred = english.find(
    (voice) => PREFERRED_VOICE.test(voice.name) && !EXCLUDED_VOICE.test(voice.name),
  );
  return preferred ?? english[0] ?? null;
}

/** Errors caused by our own cancel() calls are expected and do not disable speech. */
const EXPECTED_ERRORS = new Set(['canceled', 'interrupted']);

export interface Speaker {
  setVolume(volume: number): void;
  /** Speaks the text. Returns false when the caller should use the tone fallback instead. */
  speak(text: string): boolean;
  cancel(): void;
  status(): SpeechStatus;
}

export function createSpeaker(engine: SpeechEngine | null): Speaker {
  let volume = 1;
  let failure: string | null = null;

  const unavailableReason = (): string | null => {
    if (engine === null) return 'Speech synthesis is not available in this browser.';
    if (failure !== null) return failure;
    if (engine.getVoices().length === 0) return 'No English speech voice is installed.';
    return null;
  };

  return {
    setVolume(next) {
      volume = Math.min(Math.max(next, 0), 1);
    },

    speak(text) {
      if (engine === null || failure !== null) return false;
      const voices = engine.getVoices();
      if (voices.length === 0) return false;
      // Cancel first so a stale number never queues behind the current one.
      engine.cancel();
      engine.speak(text, { voice: pickVoice(voices), volume }, (error) => {
        if (EXPECTED_ERRORS.has(error)) return;
        failure = `Speech failed (${error}); countdown uses tones.`;
      });
      return true;
    },

    cancel() {
      engine?.cancel();
    },

    status() {
      const reason = unavailableReason();
      if (reason !== null) return { kind: 'tones', reason };
      const voice = pickVoice(engine?.getVoices() ?? []);
      return { kind: 'speech', voice: voice?.name ?? 'default voice' };
    },
  };
}

/** Browser adapter. Returns null where speech synthesis is not supported. */
export function createBrowserSpeechEngine(): SpeechEngine | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (typeof SpeechSynthesisUtterance === 'undefined') return null;
  const synth = window.speechSynthesis;

  return {
    cancel() {
      synth.cancel();
    },

    getVoices() {
      return synth.getVoices().map((voice) => ({ name: voice.name, lang: voice.lang }));
    },

    speak(text, options, onError) {
      const utterance = new SpeechSynthesisUtterance(text);
      const native = options.voice
        ? synth.getVoices().find((voice) => voice.name === options.voice?.name)
        : undefined;
      if (native !== undefined) utterance.voice = native;
      utterance.lang = native?.lang ?? 'en-GB';
      utterance.rate = 1.1;
      utterance.pitch = 1;
      utterance.volume = options.volume;
      utterance.onerror = (event) => {
        onError(event.error);
      };
      synth.speak(utterance);
    },
  };
}
