import { ACTION_MS, emotionToAnim } from '../constants';
import { sceneAt } from '../data/projects';
import { tr } from '../i18n';
import { useStudio } from '../store';
import type { Block } from '../types';
import { SFX_DURATION, playSfx, resumeAudio } from './audio';
import { recordingSupported, startRecording } from './recorder';
import { stageCanvasRef } from './stageRef';
import { type Ctl, cancelAllSpeech, estimateMs, getTTS, speechSupported } from './tts';

let runToken = 0;
let currentCtl: Ctl | null = null;
let exportCancelled = false;

const store = () => useStudio.getState();

const wait = (ms: number, ctl: Ctl, token: number): Promise<void> =>
  new Promise<void>((resolve) => {
    const end = performance.now() + ms;
    const tick = (): void => {
      if (ctl.aborted || token !== runToken || performance.now() >= end) {
        resolve();
        return;
      }
      window.setTimeout(tick, 25);
    };
    tick();
  });

const stopped = (ctl: Ctl, token: number): boolean => ctl.aborted || token !== runToken;

function fadeTo(target: number, ms: number, ctl: Ctl, token: number): Promise<void> {
  const from = store().fade;
  const t0 = performance.now();
  return new Promise<void>((resolve) => {
    const step = (): void => {
      if (stopped(ctl, token)) {
        resolve();
        return;
      }
      const k = Math.min(1, (performance.now() - t0) / ms);
      store().setFade(from + (target - from) * k);
      if (k >= 1) resolve();
      else requestAnimationFrame(step);
    };
    step();
  });
}

function waitWhilePaused(token: number): Promise<void> {
  return new Promise<void>((resolve) => {
    const check = (): void => {
      if (token !== runToken || store().playStatus !== 'paused') {
        resolve();
        return;
      }
      window.setTimeout(check, 80);
    };
    check();
  });
}

async function runBlock(block: Block, ctl: Ctl, token: number): Promise<void> {
  const st = store();
  st.resetAnims();
  const { project, lang } = st;

  if (block.type === 'scene') {
    const same = st.stageScene.location === block.location && st.stageScene.time === block.time;
    if (!same) {
      await fadeTo(1, 300, ctl, token);
      if (stopped(ctl, token)) return;
      store().setStageScene({ location: block.location, time: block.time });
      store().setStageCamera('wide', null);
    }
    const sceneName = tr(lang, block.location === 'cafe' ? 'sceneCafe' : block.location === 'street' ? 'sceneStreet' : 'sceneOffice');
    const timeName = tr(lang, block.time === 'day' ? 'day' : 'night');
    store().setSubtitle({ speaker: '', text: `${sceneName} · ${timeName}`, color: '#fbbf24' });
    if (!same) await fadeTo(0, 350, ctl, token);
    await wait(1000, ctl, token);
    if (stopped(ctl, token)) return;
    store().setSubtitle(null);
    return;
  }

  if (block.type === 'dialogue') {
    const idx = project.cast.findIndex((c) => c.id === block.characterId);
    if (idx < 0) return;
    const c = project.cast[idx];
    const anim = emotionToAnim(block.emotion);
    store().setStageCamera(block.camera, c.id);
    store().setAnim(c.id, anim, true);
    store().setSubtitle({ speaker: c.name, text: block.text, color: c.shirt });
    const text = block.text.trim();
    if (!text) {
      await wait(600, ctl, token);
    } else {
      const provider = getTTS();
      const noVoices = provider.id === 'browser' && !speechSupported();
      if (noVoices) {
        await wait(estimateMs(text, c.rate), ctl, token);
      } else {
        try {
          await provider.speak(
            text,
            { lang: c.voiceLang, pitch: c.pitch, rate: c.rate, voiceName: c.voiceName, castIndex: idx },
            ctl,
          );
        } catch {
          store().showToast(tr(lang, 'voiceFailed'));
          await wait(estimateMs(text, c.rate), ctl, token);
        }
      }
    }
    if (stopped(ctl, token)) return;
    store().setAnim(c.id, anim, false);
    await wait(320, ctl, token);
    if (stopped(ctl, token)) return;
    store().setSubtitle(null);
    return;
  }

  if (block.type === 'action') {
    const c = project.cast.find((x) => x.id === block.characterId);
    if (!c) return;
    store().setStageCamera(block.camera, c.id);
    store().setAnim(c.id, block.action, false);
    await wait(ACTION_MS[block.action], ctl, token);
    return;
  }

  if (block.kind === 'pause') {
    await wait(Math.max(0.1, block.duration) * 1000, ctl, token);
    return;
  }
  playSfx(block.kind);
  await wait(SFX_DURATION[block.kind] * 1000 + 150, ctl, token);
}

export function startPlayback(from = 0): Promise<void> {
  const token = ++runToken;
  if (currentCtl) currentCtl.aborted = true;
  cancelAllSpeech();

  return (async () => {
    try {
      await resumeAudio();
    } catch {
      /* audio unlock can fail silently on some devices */
    }
    if (token !== runToken) return;

    const first = store();
    const blocks = first.project.blocks;
    if (!blocks.length) return;

    if (first.settings.ttsEngine === 'browser' && !speechSupported()) first.showToast(tr(first.lang, 'noSpeech'));

    const start = Math.max(0, Math.min(from, blocks.length - 1));
    store().setPlay('playing', start);
    store().setFade(0);
    store().setSubtitle(null);
    store().setStageScene(sceneAt(blocks, start - 1));
    store().setStageCamera('wide', null);

    let i = start;
    while (i < blocks.length && token === runToken) {
      if (store().playStatus === 'paused') {
        await waitWhilePaused(token);
        continue;
      }
      const ctl: Ctl = { aborted: false };
      currentCtl = ctl;
      store().setPlay(store().playStatus === 'paused' ? 'paused' : 'playing', i);
      await runBlock(blocks[i], ctl, token);
      if (token !== runToken) return;
      if (ctl.aborted) continue;
      i++;
    }

    if (token === runToken) {
      await wait(500, { aborted: false }, token);
      if (token !== runToken) return;
      const s = store();
      s.setPlay('idle', -1);
      s.resetAnims();
      s.setSubtitle(null);
      s.setFade(0);
    }
  })();
}

export function pausePlayback(): void {
  if (store().playStatus !== 'playing') return;
  store().setPlay('paused', store().playIndex);
  if (currentCtl) currentCtl.aborted = true;
  cancelAllSpeech();
}

export function resumePlayback(): void {
  if (store().playStatus !== 'paused') return;
  store().setPlay('playing', store().playIndex);
}

export function stopPlayback(): void {
  runToken++;
  if (currentCtl) currentCtl.aborted = true;
  cancelAllSpeech();
  const s = store();
  s.setPlay('idle', -1);
  s.resetAnims();
  s.setSubtitle(null);
  s.setFade(0);
}

export function restartPlayback(): void {
  void startPlayback(0);
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function exportVideo(): Promise<void> {
  const s = store();
  if (s.exporting) return;
  const canvas = stageCanvasRef.current;
  if (!canvas || !recordingSupported()) {
    s.showToast(tr(s.lang, 'exportUnsupported'));
    return;
  }
  if (s.project.blocks.length === 0) return;

  stopPlayback();
  try {
    await resumeAudio();
  } catch {
    /* ignore */
  }
  if (s.settings.ttsEngine === 'browser') s.showToast(tr(s.lang, 'exportNoVoice'));

  exportCancelled = false;
  store().setExporting(true);
  const rec = startRecording(canvas);
  try {
    await startPlayback(0);
  } finally {
    const blob = await rec.stop();
    store().setExporting(false);
    if (!exportCancelled && blob.size > 0) {
      const name = store().project.name.trim().replace(/[^\p{L}\p{N}_-]+/gu, '-') || 'kai-story';
      download(blob, `${name}.${rec.ext}`);
      store().showToast(tr(store().lang, 'exportDone'));
    }
  }
}

export function cancelExport(): void {
  exportCancelled = true;
  stopPlayback();
}
