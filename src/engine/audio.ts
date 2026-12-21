import type { SfxKind } from '../types';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let streamDest: MediaStreamAudioDestinationNode | null = null;

export function getCtx(): AudioContext {
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    streamDest = ctx.createMediaStreamDestination();
    master.connect(streamDest);
  }
  return ctx;
}

export async function resumeAudio(): Promise<void> {
  const c = getCtx();
  if (c.state === 'suspended') await c.resume();
}

export function getOutput(): GainNode {
  getCtx();
  return master as GainNode;
}

export function getStreamDestination(): MediaStreamAudioDestinationNode {
  getCtx();
  return streamDest as MediaStreamAudioDestinationNode;
}

export const SFX_DURATION: Record<Exclude<SfxKind, 'pause'>, number> = {
  ding: 1.1,
  knock: 0.7,
  door: 1.0,
  whoosh: 0.9,
  buzz: 0.7,
};

function noiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(c.sampleRate * seconds);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function envelope(c: AudioContext, start: number, attack: number, hold: number, release: number, peak: number): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + attack);
  g.gain.setValueAtTime(peak, start + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + release);
  g.connect(getOutput());
  return g;
}

function tone(c: AudioContext, type: OscillatorType, freq: number, start: number, dur: number, peak: number): void {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.connect(envelope(c, start, 0.01, 0.02, dur, peak));
  osc.start(start);
  osc.stop(start + dur + 0.1);
}

function thump(c: AudioContext, start: number, freq: number, peak: number): void {
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * 1.8, start);
  osc.frequency.exponentialRampToValueAtTime(freq, start + 0.08);
  osc.connect(envelope(c, start, 0.005, 0.03, 0.16, peak));
  osc.start(start);
  osc.stop(start + 0.3);
}

function filteredNoise(
  c: AudioContext,
  start: number,
  dur: number,
  type: BiquadFilterType,
  f0: number,
  f1: number,
  peak: number,
): void {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, dur + 0.2);
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(f0, start);
  filter.frequency.exponentialRampToValueAtTime(f1, start + dur);
  filter.Q.value = 1.2;
  src.connect(filter);
  filter.connect(envelope(c, start, dur * 0.3, 0.02, dur * 0.7, peak));
  src.start(start);
  src.stop(start + dur + 0.2);
}

export function playSfx(kind: Exclude<SfxKind, 'pause'>): number {
  const c = getCtx();
  const t = c.currentTime + 0.02;
  switch (kind) {
    case 'ding':
      tone(c, 'sine', 880, t, 0.9, 0.4);
      tone(c, 'sine', 1320, t, 0.6, 0.18);
      tone(c, 'sine', 1760, t + 0.01, 0.4, 0.1);
      break;
    case 'knock':
      thump(c, t, 130, 0.9);
      thump(c, t + 0.22, 120, 0.8);
      thump(c, t + 0.4, 125, 0.85);
      break;
    case 'door':
      thump(c, t, 70, 1);
      filteredNoise(c, t + 0.05, 0.6, 'lowpass', 1800, 200, 0.5);
      break;
    case 'whoosh':
      filteredNoise(c, t, 0.8, 'bandpass', 300, 3200, 0.55);
      break;
    case 'buzz':
      tone(c, 'sawtooth', 140, t, 0.5, 0.22);
      tone(c, 'square', 70, t, 0.5, 0.12);
      break;
  }
  return SFX_DURATION[kind];
}

export function playBuffer(buffer: AudioBuffer, rate: number, onEnd: () => void): () => void {
  const c = getCtx();
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = rate;
  src.connect(getOutput());
  src.onended = onEnd;
  src.start();
  return () => {
    try {
      src.onended = null;
      src.stop();
    } catch {
      /* already stopped */
    }
  };
}
