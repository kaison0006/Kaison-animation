import { Check, FolderOpen, Languages, Save, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import logoUrl from '../assets/logo.png';
import { useStudio } from '../store';
import { IconBtn, useT } from './kit';

export function Header() {
  const t = useT();
  const name = useStudio((s) => s.project.name);
  const lang = useStudio((s) => s.lang);
  const lastSavedAt = useStudio((s) => s.lastSavedAt);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!lastSavedAt) return undefined;
    setJustSaved(true);
    const id = window.setTimeout(() => setJustSaved(false), 1600);
    return () => window.clearTimeout(id);
  }, [lastSavedAt]);

  const st = useStudio.getState();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-studio-line bg-studio-panel px-2.5 sm:gap-3 sm:px-4">
      <img src={logoUrl} alt="" className="h-9 w-9 rounded-xl shadow-lg shadow-violet-900/50" />
      <div className="hidden leading-none sm:block">
        <div className="font-display text-xl font-black tracking-tight">
          <span className="text-amber-400">Kai</span> <span className="text-white">Story Studio</span>
        </div>
        <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300">{t('tagline')}</div>
      </div>

      <input
        value={name}
        onChange={(e) => st.setProjectName(e.target.value)}
        placeholder={t('projectName')}
        aria-label={t('projectName')}
        className="ml-1 min-w-0 flex-1 rounded-lg border border-transparent bg-studio-bg/60 px-3 py-1.5 text-base font-semibold text-slate-100 outline-none hover:border-studio-line focus:border-violet-400 sm:ml-4 sm:max-w-xs sm:flex-none sm:text-sm"
      />

      <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
        <button
          type="button"
          onClick={() => st.saveNow()}
          className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-slate-200 hover:bg-white/10"
          title={t('save')}
        >
          {justSaved ? <Check size={16} className="text-emerald-300" /> : <Save size={16} />}
          <span className="hidden md:inline">{justSaved ? t('saved') : t('save')}</span>
        </button>
        <button
          type="button"
          onClick={() => st.setModal('projects')}
          className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-slate-200 hover:bg-white/10"
          title={t('projects')}
        >
          <FolderOpen size={16} />
          <span className="hidden md:inline">{t('projects')}</span>
        </button>
        <button
          type="button"
          onClick={() => st.setLang(lang === 'en' ? 'sw' : 'en')}
          className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-slate-200 hover:bg-white/10"
          title={t('language')}
        >
          <Languages size={16} />
          {lang.toUpperCase()}
        </button>
        <IconBtn title={t('settings')} onClick={() => st.setModal('settings')} className="!h-9 !w-9">
          <Settings size={17} />
        </IconBtn>
      </div>
    </header>
  );
}
