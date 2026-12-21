import { useEffect, useState } from 'react';
import { useStudio } from '../store';
import type { Lang } from '../types';
import { getCtx, playBuffer } from './audio';

export interface SpeakOptions {
  lang: Lang;
  pitch: number;
  rate: number;
  voiceName: string;
  castIndex: number;
}

export interface Ctl {
  aborted: boolean;
}

export interface TTSProvider {
  id: 'browser' | 'openai';
  capturable: boolean;
  speak: (text: string, options: SpeakOptions, ctl: Ctl) => Promise<void>;
  cancel: () => void;
}

const synth: SpeechSynthesis | null =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

export const speechSupported = (): boolean => !!synth && synth.getVoices().length > 0;

export const estimateMs = (text: string, rate = 1): number => 700 + (text.length * 68) / Math.max(0.4, rate);

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

function pickVoice(lang: Lang, name: string): SpeechSynthesisVoice | null {
  if (!synth) return null;
  const voices = synth.getVoices();
  if (name) {
    const exact = voices.find((v) => v.name === name);
    if (exact) return exact;
  }
  const prefix = lang === 'sw' ? 'sw' : 'en';
  return voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix)) ?? null;
}

const browserTTS: TTSProvider = {
  id: 'browser',
  capturable: false,
  speak: (text, o) =>
    new Promise<void>((resolve) => {
      if (!synth) {
        window.setTimeout(resolve, estimateMs(text, o.rate));
        return;
      }
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(o.lang, o.voiceName);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = o.lang === 'sw' ? 'sw-TZ' : 'en-US';
      }
      utter.pitch = clamp(o.pitch, 0, 2);
      utter.rate = clamp(o.rate, 0.1, 3);
      let done = false;
      let safety = 0;
      const finish = (): void => {
        if (done) return;
        done = true;
        window.clearTimeout(safety);
        resolve();
      };
      safety = window.setTimeout(finish, estimateMs(text, o.rate) * 2.5 + 3000);
      utter.onend = finish;
      utter.onerror = finish;
      synth.speak(utter);
    }),
  cancel: () => {
    if (synth) synth.cancel();
  },
};

const OPENAI_VOICES = ['alloy', 'nova', 'onyx', 'shimmer'];
let stopOpenAI: (() => void) | null = null;

const openaiTTS: TTSProvider = {
  id: 'openai',
  capturable: true,
  speak: async (text, o, ctl) => {
    const key = useStudio.getState().settings.openaiKey.trim();
    if (!key) throw new Error('Missing OpenAI API key');
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: OPENAI_VOICES[o.castIndex % OPENAI_VOICES.length],
        input: text,
        response_format: 'mp3',
      }),
    });
    if (!res.ok) throw new Error(`OpenAI TTS error ${res.status}`);
    const data = await res.arrayBuffer();
    if (ctl.aborted) return;
    const buffer = await getCtx().decodeAudioData(data);
    if (ctl.aborted) return;
    await new Promise<void>((resolve) => {
      stopOpenAI = playBuffer(buffer, clamp(o.rate * o.pitch, 0.5, 2), () => {
        stopOpenAI = null;
        resolve();
      });
    });
  },
  cancel: () => {
    if (stopOpenAI) {
      const stop = stopOpenAI;
      stopOpenAI = null;
      stop();
    }
  },
};

export function getTTS(): TTSProvider {
  return useStudio.getState().settings.ttsEngine === 'openai' ? openaiTTS : browserTTS;
}

export function cancelAllSpeech(): void {
  browserTTS.cancel();
  openaiTTS.cancel();
}

export function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => (synth ? synth.getVoices() : []));
  useEffect(() => {
    const s = synth;
    if (!s) return undefined;
    const update = (): void => setVoices(s.getVoices());
    update();
    s.addEventListener('voiceschanged', update);
    return () => s.removeEventListener('voiceschanged', update);
  }, []);
  return voices;
}
