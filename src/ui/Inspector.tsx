import { Clapperboard, Moon, Plus, Sun, Trash2, Users, Video, Volume2 } from 'lucide-react';
import { CLOTH_COLORS, HAIR_COLORS, HAIR_STYLES, MAX_CAST, SCENES, SHOTS, SKIN_TONES } from '../constants';
import { resumeAudio } from '../engine/audio';
import { getTTS, useVoices } from '../engine/tts';
import { tr } from '../i18n';
import { useStudio, type InspectorTab } from '../store';
import type { CameraShot, CharacterDef, HairStyle, Lang, SceneId, TimeOfDay } from '../types';
import { IconBtn, Label, Swatches, fieldCls, useT } from './kit';

function CharactersPanel() {
  const t = useT();
  const cast = useStudio((s) => s.project.cast);
  const selectedId = useStudio((s) => s.selectedCharId);
  const voices = useVoices();
  const st = useStudio.getState();
  const char: CharacterDef = cast.find((c) => c.id === selectedId) ?? cast[0];
  const set = (patch: Partial<CharacterDef>) => st.updateCharacter(char.id, patch);

  const langPrefix = char.voiceLang === 'sw' ? 'sw' : 'en';
  const matching = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(langPrefix));

  const testVoice = async (): Promise<void> => {
    try {
      await resumeAudio();
    } catch {
      /* ignore */
    }
    const idx = cast.findIndex((c) => c.id === char.id);
    try {
      await getTTS().speak(
        tr(char.voiceLang, 'testLine'),
        { lang: char.voiceLang, pitch: char.pitch, rate: char.rate, voiceName: char.voiceName, castIndex: idx },
        { aborted: false },
      );
    } catch {
      useStudio.getState().showToast(tr(useStudio.getState().lang, 'voiceFailed'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {cast.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => st.selectCharacter(c.id)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
              c.id === char.id ? 'border-violet-400 bg-violet-500/20' : 'border-studio-line hover:border-slate-500'
            }`}
          >
            <span className="h-3 w-3 rounded-full" style={{ background: c.shirt }} />
            {c.name}
          </button>
        ))}
        {cast.length < MAX_CAST ? (
          <button
            type="button"
            onClick={() => st.addCharacter()}
            className="flex items-center gap-1 rounded-full border border-dashed border-slate-500 px-3 py-1.5 text-sm text-slate-300 hover:border-violet-400"
          >
            <Plus size={14} />
            {t('addCharacter')}
          </button>
        ) : (
          <span className="text-xs text-slate-500">{t('maxCharacters')}</span>
        )}
      </div>

      <div>
        <Label>{t('name')}</Label>
        <div className="flex gap-2">
          <input className={fieldCls} value={char.name} maxLength={24} onChange={(e) => set({ name: e.target.value })} />
          {cast.length > 1 && (
            <IconBtn title={t('remove')} danger className="!h-10 !w-10" onClick={() => st.removeCharacter(char.id)}>
              <Trash2 size={16} />
            </IconBtn>
          )}
        </div>
      </div>

      <div>
        <Label>{t('skin')}</Label>
        <Swatches colors={SKIN_TONES} value={char.skin} onChange={(skin) => set({ skin })} />
      </div>

      <div>
        <Label>{t('hairStyle')}</Label>
        <div className="grid grid-cols-4 gap-1.5">
          {HAIR_STYLES.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => set({ hairStyle: h.id as HairStyle })}
              className={`rounded-lg border px-1 py-1.5 text-xs font-semibold ${
                char.hairStyle === h.id ? 'border-violet-400 bg-violet-500/20' : 'border-studio-line text-slate-300'
              }`}
            >
              {t(h.key)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label>{t('hairColor')}</Label>
        <Swatches colors={HAIR_COLORS} value={char.hair} onChange={(hair) => set({ hair })} />
      </div>
      <div>
        <Label>{t('shirt')}</Label>
        <Swatches colors={CLOTH_COLORS} value={char.shirt} onChange={(shirt) => set({ shirt })} />
      </div>
      <div>
        <Label>{t('pants')}</Label>
        <Swatches colors={CLOTH_COLORS} value={char.pants} onChange={(pants) => set({ pants })} />
      </div>

      <div className="space-y-3 rounded-xl border border-studio-line bg-studio-card p-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
          <Volume2 size={15} /> {t('voice')}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>{t('voiceLang')}</Label>
            <select
              className={fieldCls}
              value={char.voiceLang}
              onChange={(e) => set({ voiceLang: e.target.value as Lang, voiceName: '' })}
            >
              <option value="en">English</option>
              <option value="sw">Kiswahili</option>
            </select>
          </div>
          <div>
            <Label>{t('voice')}</Label>
            <select className={fieldCls} value={char.voiceName} onChange={(e) => set({ voiceName: e.target.value })}>
              <option value="">{t('voiceAuto')}</option>
              {matching.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <Label>
            {t('voicePitch')} · {char.pitch.toFixed(2)}
          </Label>
          <input
            type="range"
            min={0.5}
            max={1.8}
            step={0.05}
            value={char.pitch}
            onChange={(e) => set({ pitch: parseFloat(e.target.value) })}
            className="w-full"
          />
        </div>
        <div>
          <Label>
            {t('voiceRate')} · {char.rate.toFixed(2)}
          </Label>
          <input
            type="range"
            min={0.6}
            max={1.5}
            step={0.05}
            value={char.rate}
            onChange={(e) => set({ rate: parseFloat(e.target.value) })}
            className="w-full"
          />
        </div>
        <button
          type="button"
          onClick={() => void testVoice()}
          className="w-full rounded-lg bg-violet-500/25 py-2 text-sm font-bold text-violet-100 hover:bg-violet-500/40"
        >
          ▶ {t('testVoice')}
        </button>
      </div>
    </div>
  );
}

function ScenePanel() {
  const t = useT();
  const stageScene = useStudio((s) => s.stageScene);
  const selectedId = useStudio((s) => s.selectedBlockId);
  const blocks = useStudio((s) => s.project.blocks);
  const selectedBlock = blocks.find((b) => b.id === selectedId);

  const apply = (patch: { location?: SceneId; time?: TimeOfDay }): void => {
    const st = useStudio.getState();
    if (selectedBlock && selectedBlock.type === 'scene') st.updateBlock(selectedBlock.id, patch);
    else st.setStageScene({ ...st.stageScene, ...patch });
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">{t('sceneHint')}</p>
      <div>
        <Label>{t('location')}</Label>
        <div className="grid grid-cols-3 gap-2">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => apply({ location: s.id })}
              className={`rounded-xl border p-3 text-center transition ${
                stageScene.location === s.id ? 'border-violet-400 bg-violet-500/20' : 'border-studio-line hover:border-slate-500'
              }`}
            >
              <div className="text-2xl">{s.emoji}</div>
              <div className="mt-1 text-[11px] font-semibold leading-tight">{t(s.key)}</div>
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label>{t('timeOfDay')}</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => apply({ time: 'day' })}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold ${
              stageScene.time === 'day' ? 'border-amber-300 bg-amber-400/20 text-amber-100' : 'border-studio-line text-slate-300'
            }`}
          >
            <Sun size={16} /> {t('day')}
          </button>
          <button
            type="button"
            onClick={() => apply({ time: 'night' })}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold ${
              stageScene.time === 'night' ? 'border-indigo-300 bg-indigo-400/20 text-indigo-100' : 'border-studio-line text-slate-300'
            }`}
          >
            <Moon size={16} /> {t('night')}
          </button>
        </div>
      </div>
    </div>
  );
}

function CameraPanel() {
  const t = useT();
  const camera = useStudio((s) => s.stageCamera);
  const selectedId = useStudio((s) => s.selectedBlockId);
  const blocks = useStudio((s) => s.project.blocks);
  const selectedBlock = blocks.find((b) => b.id === selectedId);

  const apply = (shot: CameraShot): void => {
    const st = useStudio.getState();
    if (selectedBlock && (selectedBlock.type === 'dialogue' || selectedBlock.type === 'action')) {
      st.updateBlock(selectedBlock.id, { camera: shot });
    } else {
      st.setStageCamera(shot, st.selectedCharId);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-400">{t('cameraHint')}</p>
      <div className="grid grid-cols-1 gap-2">
        {SHOTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => apply(s.id)}
            className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${
              camera.shot === s.id ? 'border-violet-400 bg-violet-500/20' : 'border-studio-line hover:border-slate-500'
            }`}
          >
            <Video size={16} className="text-violet-300" />
            {t(s.key)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Inspector() {
  const t = useT();
  const tab = useStudio((s) => s.inspectorTab);
  const tabs: { id: InspectorTab; label: string; icon: typeof Users }[] = [
    { id: 'characters', label: t('characters'), icon: Users },
    { id: 'scene', label: t('scene'), icon: Clapperboard },
    { id: 'camera', label: t('camera'), icon: Video },
  ];
  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-10 grid grid-cols-3 gap-1 border-b border-studio-line bg-studio-panel/95 p-2 backdrop-blur">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => useStudio.getState().setInspectorTab(id)}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              tab === id ? 'bg-violet-500/30 text-violet-100' : 'text-slate-400 hover:bg-white/5'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
      <div className="p-3">
        {tab === 'characters' && <CharactersPanel />}
        {tab === 'scene' && <ScenePanel />}
        {tab === 'camera' && <CameraPanel />}
      </div>
    </div>
  );
}
