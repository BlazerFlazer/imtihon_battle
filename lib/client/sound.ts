/**
 * Short, quiet interface sounds, made with the Web Audio API on the spot: no files to download
 * and no library. Off unless the player turned sound on (stored with the account; this device
 * keeps a copy in localStorage so every screen can ask without a request).
 */
export const SOUND_KEY = 'ib-sound';

export type SoundName = 'correct' | 'wrong' | 'tick' | 'win' | 'levelUp';

interface Note {
  /** Hz at the start and, if it glides, at the end. */
  from: number;
  to?: number;
  /** Seconds from the start of the sound. */
  at: number;
  length: number;
  type?: OscillatorType;
  volume?: number;
}

const SOUNDS: Record<SoundName, Note[]> = {
  // Two notes up: E5, A5.
  correct: [
    { from: 659, at: 0, length: 0.09 },
    { from: 880, at: 0.08, length: 0.14 },
  ],
  // One soft note sliding down.
  wrong: [{ from: 240, to: 170, at: 0, length: 0.2, type: 'triangle', volume: 0.07 }],
  // A short click for each of the last five seconds.
  tick: [{ from: 1200, at: 0, length: 0.025, type: 'square', volume: 0.018 }],
  // C5, E5, G5, C6.
  win: [
    { from: 523, at: 0, length: 0.12 },
    { from: 659, at: 0.1, length: 0.12 },
    { from: 784, at: 0.2, length: 0.12 },
    { from: 1047, at: 0.3, length: 0.3 },
  ],
  // One short rising sweep.
  levelUp: [{ from: 440, to: 1320, at: 0, length: 0.28, volume: 0.05 }],
};

export function soundOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundPreference(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? '1' : '0');
  } catch {
    // Private mode: sound simply stays off.
  }
}

let context: AudioContext | null = null;

/** Plays a sound if the player turned sound on. Never throws. */
export function playSound(name: SoundName): void {
  if (typeof window === 'undefined' || !soundOn()) return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
    const start = context.currentTime + 0.01;
    for (const note of SOUNDS[name]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = note.type ?? 'sine';
      const begin = start + note.at;
      const end = begin + note.length;
      oscillator.frequency.setValueAtTime(note.from, begin);
      if (note.to) oscillator.frequency.exponentialRampToValueAtTime(note.to, end);
      // A quick attack and a smooth tail, so nothing clicks.
      gain.gain.setValueAtTime(0.0001, begin);
      gain.gain.exponentialRampToValueAtTime(note.volume ?? 0.06, begin + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(begin);
      oscillator.stop(end + 0.02);
    }
  } catch {
    // No audio on this device: silence is fine.
  }
}
