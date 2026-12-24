// Synthesized Web Audio API sound effects & music-box Happy Birthday melody

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'triangle',
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playSurpriseFanfare(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + 0.02;
  const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
  chord.forEach((f, i) => {
    playTone(ctx, f, now + i * 0.065, 0.55, 0.09, 'triangle');
  });
  playTone(ctx, 783.99, now + 0.36, 0.75, 0.075, 'sine');
}

export function playChime(muted: boolean, pitchMultiplier = 1) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 523.25 * pitchMultiplier, now, 0.16, 0.07, 'sine');
  playTone(ctx, 783.99 * pitchMultiplier, now + 0.05, 0.24, 0.05, 'triangle');
}

export function playBlowSound(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const bufferSize = Math.floor(ctx.sampleRate * 0.26);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.24);
  filter.Q.value = 1.6;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function playCatchSound(muted: boolean, combo = 1) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const base = 440 * Math.pow(1.06, Math.min(combo, 12));
  playTone(ctx, base, ctx.currentTime, 0.12, 0.075, 'triangle');
}

export function playHitSound(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 180, ctx.currentTime, 0.18, 0.09, 'sawtooth');
  playTone(ctx, 130, ctx.currentTime + 0.05, 0.22, 0.07, 'square');
}

export function playVictorySound(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    playTone(ctx, f, ctx.currentTime + i * 0.09, 0.4, 0.085, 'triangle');
  });
}

// Happy Birthday melody notes [frequency Hz, beats]
const BIRTHDAY_NOTES: Array<[number, number]> = [
  [392.0, 0.75], [392.0, 0.25], [440.0, 1.0], [392.0, 1.0], [523.25, 1.0], [493.88, 2.0],
  [392.0, 0.75], [392.0, 0.25], [440.0, 1.0], [392.0, 1.0], [587.33, 1.0], [523.25, 2.0],
  [392.0, 0.75], [392.0, 0.25], [783.99, 1.0], [659.25, 1.0], [523.25, 1.0], [493.88, 1.0], [440.0, 2.0],
  [698.46, 0.75], [698.46, 0.25], [659.25, 1.0], [523.25, 1.0], [587.33, 1.0], [523.25, 2.5],
];

export class BirthdayMelodyController {
  private timers: number[] = [];
  private playing = false;

  isPlaying() {
    return this.playing;
  }

  stop() {
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];
    this.playing = false;
  }

  play(muted: boolean, onStateChange: (isPlaying: boolean, progress: number) => void) {
    this.stop();
    if (muted) {
      onStateChange(false, 0);
      return;
    }
    const ctx = getCtx();
    if (!ctx) {
      onStateChange(false, 0);
      return;
    }

    this.playing = true;
    onStateChange(true, 0);

    const beatMs = 420;
    const totalBeats = BIRTHDAY_NOTES.reduce((sum, [, b]) => sum + b, 0);
    let elapsedBeats = 0;

    BIRTHDAY_NOTES.forEach(([freq, beats]) => {
      const startMs = elapsedBeats * beatMs;
      const durSec = (beats * beatMs) / 1000 * 0.92;
      const progress = Math.min(100, Math.round((elapsedBeats / totalBeats) * 100));

      const id = window.setTimeout(() => {
        if (!this.playing) return;
        playTone(ctx, freq, ctx.currentTime, durSec, 0.085, 'sine');
        playTone(ctx, freq * 2, ctx.currentTime, durSec * 0.6, 0.025, 'triangle');
        onStateChange(true, progress);
      }, startMs);
      this.timers.push(id);
      elapsedBeats += beats;
    });

    const endId = window.setTimeout(() => {
      this.stop();
      onStateChange(false, 100);
    }, elapsedBeats * beatMs + 150);
    this.timers.push(endId);
  }
}
