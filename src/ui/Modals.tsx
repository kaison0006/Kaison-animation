import { FolderOpen, Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useStudio } from '../store';
import { IconBtn, Label, fieldCls, useT } from './kit';

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const t = useT();
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="kai-pop max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-studio-line bg-studio-panel p-4 shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <IconBtn title={t('close')} onClick={onClose}>
            <X size={18} />
          </IconBtn>
        </div>
        {children}
      </div>
    </div>
  );
}

function ProjectsModal() {
  const t = useT();
  const projects = useStudio((s) => s.projects);
  const currentId = useStudio((s) => s.project.id);
  const lang = useStudio((s) => s.lang);
  const st = useStudio.getState();
  const list = Object.values(projects).sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <Modal title={t('projects')} onClose={() => st.setModal(null)}>
      <div className="mb-4 grid gap-2">
        <button
          type="button"
          onClick={() => st.newBlankProject()}
          className="flex items-center gap-2 rounded-xl border border-studio-line px-3 py-2.5 text-sm font-bold hover:border-violet-400"
        >
          <Plus size={16} /> {t('newProject')}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => st.loadSample('en')}
            className="flex items-center gap-2 rounded-xl border border-studio-line px-3 py-2.5 text-xs font-bold hover:border-amber-400"
          >
            <Sparkles size={15} className="text-amber-300" /> {t('sampleEn')}
          </button>
          <button
            type="button"
            onClick={() => st.loadSample('sw')}
            className="flex items-center gap-2 rounded-xl border border-studio-line px-3 py-2.5 text-xs font-bold hover:border-amber-400"
          >
            <Sparkles size={15} className="text-amber-300" /> {t('sampleSw')}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {list.map((p) => (
          <div
            key={p.id}
            className={`flex items-center gap-2 rounded-xl border p-3 ${p.id === currentId ? 'border-violet-400 bg-violet-500/10' : 'border-studio-line'}`}
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold">{p.name || t('untitled')}</div>
              <div className="text-xs text-slate-400">
                {p.blocks.length} {t('blocksCount')} · {new Date(p.updatedAt).toLocaleString(lang === 'sw' ? 'sw-TZ' : undefined)}
              </div>
            </div>
            {p.id === currentId ? (
              <span className="rounded-full bg-violet-500/30 px-2 py-0.5 text-[11px] font-bold text-violet-100">{t('currentProject')}</span>
            ) : (
              <IconBtn title={t('open')} onClick={() => st.openProject(p.id)}>
                <FolderOpen size={16} />
              </IconBtn>
            )}
            <IconBtn
              title={t('remove')}
              danger
              onClick={() => {
                if (window.confirm(t('confirmDelete'))) st.deleteProject(p.id);
              }}
            >
              <Trash2 size={16} />
            </IconBtn>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function SettingsModal() {
  const t = useT();
  const settings = useStudio((s) => s.settings);
  const lang = useStudio((s) => s.lang);
  const st = useStudio.getState();

  return (
    <Modal title={t('settings')} onClose={() => st.setModal(null)}>
      <div className="space-y-4">
        <div>
          <Label>{t('language')}</Label>
          <div className="grid grid-cols-2 gap-2">
            {(['en', 'sw'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => st.setLang(l)}
                className={`rounded-xl border py-2.5 text-sm font-bold ${lang === l ? 'border-violet-400 bg-violet-500/20' : 'border-studio-line'}`}
              >
                {l === 'en' ? 'English' : 'Kiswahili'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>{t('voiceEngine')}</Label>
          <select
            className={fieldCls}
            value={settings.ttsEngine}
            onChange={(e) => st.setSettings({ ttsEngine: e.target.value as 'browser' | 'openai' })}
          >
            <option value="browser">{t('engineBrowser')}</option>
            <option value="openai">{t('engineOpenAI')}</option>
          </select>
        </div>

        {settings.ttsEngine === 'openai' && (
          <div>
            <Label>{t('apiKey')}</Label>
            <input
              className={fieldCls}
              type="password"
              autoComplete="off"
              placeholder="sk-..."
              value={settings.openaiKey}
              onChange={(e) => st.setSettings({ openaiKey: e.target.value })}
            />
          </div>
        )}
        <p className="text-xs text-slate-400">{t('apiKeyHint')}</p>
        <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2.5 text-xs text-amber-100">{t('exportNoVoice')}</p>
      </div>
    </Modal>
  );
}

export function Modals() {
  const modal = useStudio((s) => s.modal);
  if (modal === 'projects') return <ProjectsModal />;
  if (modal === 'settings') return <SettingsModal />;
  return null;
}
