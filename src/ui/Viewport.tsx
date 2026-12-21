import { Download, Pause, Play, RotateCcw, Square, X } from 'lucide-react';
import logoUrl from '../assets/logo.png';
import {
  cancelExport,
  exportVideo,
  pausePlayback,
  restartPlayback,
  resumePlayback,
  startPlayback,
  stopPlayback,
} from '../engine/player';
import { useStudio } from '../store';
import { Stage } from '../three/Stage';
import { useT } from './kit';

export function Viewport() {
  const t = useT();
  const status = useStudio((s) => s.playStatus);
  const index = useStudio((s) => s.playIndex);
  const total = useStudio((s) => s.project.blocks.length);
  const subtitle = useStudio((s) => s.subtitle);
  const fade = useStudio((s) => s.fade);
  const exporting = useStudio((s) => s.exporting);

  const toggle = (): void => {
    if (status === 'idle') void startPlayback(0);
    else if (status === 'playing') pausePlayback();
    else resumePlayback();
  };

  const progress = status === 'idle' || total === 0 ? 0 : ((index + 1) / total) * 100;

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-studio-line bg-black shadow-2xl shadow-violet-900/30">
        <Stage />

        <img
          src={logoUrl}
          alt="Kai Story Studio"
          className="pointer-events-none absolute right-2 top-2 h-9 w-9 rounded-lg opacity-90 sm:h-12 sm:w-12"
        />

        {exporting && (
          <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-rose-300">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
            REC
          </div>
        )}

        {subtitle && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-3 pb-2 sm:px-8 sm:pb-5">
            <div className="max-w-[92%] rounded-xl bg-[#06081c]/80 px-3 py-1.5 sm:px-5 sm:py-2.5">
              {subtitle.speaker && (
                <div className="text-[10px] font-extrabold sm:text-sm" style={{ color: subtitle.color }}>
                  {subtitle.speaker}
                </div>
              )}
              <div className="text-xs font-semibold leading-snug text-white sm:text-lg">{subtitle.text}</div>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: fade }} />
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-studio-line">
        <div className="h-full bg-gradient-to-r from-violet-500 to-amber-400 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          title={t('restart')}
          onClick={restartPlayback}
          disabled={exporting || total === 0}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-studio-line text-slate-200 hover:bg-white/10 disabled:opacity-40"
        >
          <RotateCcw size={18} />
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={exporting || total === 0}
          className="flex h-10 min-w-[116px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 text-sm font-extrabold text-white shadow-lg shadow-violet-900/40 disabled:opacity-40"
        >
          {status === 'playing' ? <Pause size={18} /> : <Play size={18} />}
          {status === 'playing' ? t('pause') : t('play')}
        </button>
        <button
          type="button"
          title={t('stop')}
          onClick={stopPlayback}
          disabled={exporting || status === 'idle'}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-studio-line text-slate-200 hover:bg-white/10 disabled:opacity-40"
        >
          <Square size={16} />
        </button>
        <div className="text-xs text-slate-400">
          {status === 'idle' ? `${total} ${t('blocksCount')}` : `${t('nowPlaying')} ${index + 1} / ${total}`}
        </div>

        <div className="ml-auto">
          {exporting ? (
            <button
              type="button"
              onClick={cancelExport}
              className="flex h-10 items-center gap-2 rounded-xl border border-rose-400/60 px-4 text-sm font-bold text-rose-200 hover:bg-rose-500/20"
            >
              <X size={16} />
              {t('recording')} · {t('cancel')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void exportVideo()}
              disabled={total === 0}
              className="flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 text-sm font-extrabold text-slate-900 shadow-lg shadow-amber-900/30 disabled:opacity-40"
            >
              <Download size={16} />
              {t('exportVideo')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
