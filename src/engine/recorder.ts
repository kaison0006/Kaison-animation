import logoUrl from '../assets/logo.png';
import { useStudio } from '../store';
import { getStreamDestination } from './audio';

const W = 1280;
const H = 720;

export interface RecorderHandle {
  mime: string;
  ext: string;
  stop: () => Promise<Blob>;
}

export const recordingSupported = (): boolean =>
  typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function';

function pickMime(): string {
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  for (const m of candidates) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSubtitle(ctx: CanvasRenderingContext2D, speaker: string, text: string, color: string): void {
  ctx.font = '600 34px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  const lines = wrapText(ctx, text, 1040).slice(0, 3);
  const lineH = 44;
  const boxH = lines.length * lineH + (speaker ? 52 : 28);
  const boxY = H - boxH - 36;
  ctx.fillStyle = 'rgba(6, 8, 28, 0.78)';
  roundRect(ctx, 100, boxY, W - 200, boxH, 22);
  ctx.fill();
  let y = boxY + 16;
  ctx.textBaseline = 'top';
  if (speaker) {
    ctx.font = '800 26px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(speaker, 130, y);
    y += 34;
  }
  ctx.font = '600 34px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#ffffff';
  for (const l of lines) {
    ctx.fillText(l, 130, y);
    y += lineH;
  }
}

export function startRecording(glCanvas: HTMLCanvasElement): RecorderHandle {
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d') as CanvasRenderingContext2D;

  const logo = new Image();
  logo.src = logoUrl;

  let running = true;
  const draw = (): void => {
    if (!running) return;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    try {
      ctx.drawImage(glCanvas, 0, 0, glCanvas.width, glCanvas.height, 0, 0, W, H);
    } catch {
      /* canvas not ready this frame */
    }
    const st = useStudio.getState();
    if (st.subtitle) drawSubtitle(ctx, st.subtitle.speaker, st.subtitle.text, st.subtitle.color);
    if (st.fade > 0.001) {
      ctx.fillStyle = `rgba(0,0,0,${st.fade})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (logo.complete && logo.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      roundRect(ctx, W - 92, 20, 72, 72, 16);
      ctx.clip();
      ctx.drawImage(logo, W - 92, 20, 72, 72);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  };
  draw();

  const stream = out.captureStream(30);
  for (const track of getStreamDestination().stream.getAudioTracks()) stream.addTrack(track);

  const mime = pickMime();
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5_000_000 } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  recorder.start(500);

  const actualMime = recorder.mimeType || mime || 'video/webm';
  const ext = actualMime.includes('mp4') ? 'mp4' : 'webm';

  return {
    mime: actualMime,
    ext,
    stop: () =>
      new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          running = false;
          resolve(new Blob(chunks, { type: actualMime }));
        };
        if (recorder.state !== 'inactive') recorder.stop();
        else {
          running = false;
          resolve(new Blob(chunks, { type: actualMime }));
        }
      }),
  };
}
