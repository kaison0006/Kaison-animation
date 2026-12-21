import {
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  GripVertical,
  MessageCircle,
  Moon,
  PersonStanding,
  Play,
  Sun,
  Trash2,
  Volume2,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ACTIONS, EMOTIONS, SCENES, SFX_KINDS, SHOTS } from '../constants';
import { startPlayback } from '../engine/player';
import { useStudio } from '../store';
import type { ActionName, Block, BlockType, CameraShot, CharacterDef, Emotion, SceneId, SfxKind } from '../types';
import { IconBtn, fieldCls, useT } from './kit';

const META: Record<BlockType, { icon: LucideIcon; tone: string }> = {
  scene: { icon: Clapperboard, tone: 'text-amber-300 bg-amber-400/15' },
  dialogue: { icon: MessageCircle, tone: 'text-violet-300 bg-violet-400/15' },
  action: { icon: PersonStanding, tone: 'text-emerald-300 bg-emerald-400/15' },
  sfx: { icon: Volume2, tone: 'text-sky-300 bg-sky-400/15' },
};

interface CardProps {
  block: Block;
  index: number;
  cast: CharacterDef[];
  selected: boolean;
  active: boolean;
  onDragStart: (i: number) => void;
  onDrop: (i: number) => void;
}

function BlockCard({ block, index, cast, selected, active, onDragStart, onDrop }: CardProps) {
  const t = useT();
  const st = useStudio.getState();
  const update = st.updateBlock;
  const { icon: Icon, tone } = META[block.type];
  const label =
    block.type === 'scene'
      ? t('blockScene')
      : block.type === 'dialogue'
        ? t('blockDialogue')
        : block.type === 'action'
          ? t('blockAction')
          : t('blockSfx');

  const charSelect = (value: string) => (
    <select
      className={fieldCls}
      value={value}
      aria-label={t('character')}
      onChange={(e) => update(block.id, { characterId: e.target.value })}
    >
      {cast.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );

  const shotSelect = (value: string) => (
    <select
      className={fieldCls}
      value={value}
      aria-label={t('camera')}
      onChange={(e) => update(block.id, { camera: e.target.value as CameraShot })}
    >
      {SHOTS.map((s) => (
        <option key={s.id} value={s.id}>
          🎥 {t(s.key)}
        </option>
      ))}
    </select>
  );

  return (
    <div
      data-block-index={index}
      onClick={() => st.selectBlock(block.id)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={() => onDrop(index)}
      className={`kai-pop rounded-xl border bg-studio-card p-2.5 transition ${
        active ? 'kai-active border-amber-400' : selected ? 'border-violet-400' : 'border-studio-line'
      }`}
    >
      <div className="mb-2 flex items-center gap-1.5">
        <span
          draggable
          onDragStart={(e) => {
            onDragStart(index);
            const card = (e.currentTarget as HTMLElement).closest('[data-block-index]');
            if (card) e.dataTransfer.setDragImage(card, 20, 20);
            e.dataTransfer.effectAllowed = 'move';
          }}
          className="hidden cursor-grab text-slate-500 active:cursor-grabbing lg:block"
          title="Drag"
        >
          <GripVertical size={16} />
        </span>
        <span className={`flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-bold ${tone}`}>
          <Icon size={14} />
          {label}
        </span>
        <span className="text-xs text-slate-500">#{index + 1}</span>
        <div className="ml-auto flex items-center">
          <IconBtn title={t('playFromHere')} onClick={() => void startPlayback(index)}>
            <Play size={15} />
          </IconBtn>
          <IconBtn title={t('moveUp')} onClick={() => st.moveBlockBy(block.id, -1)}>
            <ChevronUp size={16} />
          </IconBtn>
          <IconBtn title={t('moveDown')} onClick={() => st.moveBlockBy(block.id, 1)}>
            <ChevronDown size={16} />
          </IconBtn>
          <IconBtn title={t('duplicate')} onClick={() => st.duplicateBlock(block.id)}>
            <Copy size={15} />
          </IconBtn>
          <IconBtn title={t('remove')} danger onClick={() => st.removeBlock(block.id)}>
            <Trash2 size={15} />
          </IconBtn>
        </div>
      </div>

      {block.type === 'scene' && (
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <select
            className={fieldCls}
            value={block.location}
            aria-label={t('location')}
            onChange={(e) => update(block.id, { location: e.target.value as SceneId })}
          >
            {SCENES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.emoji} {t(s.key)}
              </option>
            ))}
          </select>
          <div className="flex overflow-hidden rounded-lg border border-studio-line">
            <button
              type="button"
              title={t('day')}
              onClick={() => update(block.id, { time: 'day' })}
              className={`flex w-11 items-center justify-center ${block.time === 'day' ? 'bg-amber-400/25 text-amber-200' : 'text-slate-400'}`}
            >
              <Sun size={16} />
            </button>
            <button
              type="button"
              title={t('night')}
              onClick={() => update(block.id, { time: 'night' })}
              className={`flex w-11 items-center justify-center ${block.time === 'night' ? 'bg-indigo-400/25 text-indigo-200' : 'text-slate-400'}`}
            >
              <Moon size={16} />
            </button>
          </div>
        </div>
      )}

      {block.type === 'dialogue' && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {charSelect(block.characterId)}
            <select
              className={fieldCls}
              value={block.emotion}
              aria-label={t('emotion')}
              onChange={(e) => update(block.id, { emotion: e.target.value as Emotion })}
            >
              {EMOTIONS.map((em) => (
                <option key={em.id} value={em.id}>
                  {t(em.key)}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className={`${fieldCls} resize-none`}
            rows={2}
            value={block.text}
            placeholder={t('dialoguePlaceholder')}
            onChange={(e) => update(block.id, { text: e.target.value })}
          />
          {shotSelect(block.camera)}
        </div>
      )}

      {block.type === 'action' && (
        <div className="grid grid-cols-2 gap-2">
          {charSelect(block.characterId)}
          <select
            className={fieldCls}
            value={block.action}
            aria-label={t('animation')}
            onChange={(e) => update(block.id, { action: e.target.value as ActionName })}
          >
            {ACTIONS.map((a) => (
              <option key={a.id} value={a.id}>
                {t(a.key)}
              </option>
            ))}
          </select>
          <div className="col-span-2">{shotSelect(block.camera)}</div>
        </div>
      )}

      {block.type === 'sfx' && (
        <div className="grid grid-cols-2 gap-2">
          <select
            className={fieldCls}
            value={block.kind}
            aria-label={t('sound')}
            onChange={(e) => update(block.id, { kind: e.target.value as SfxKind })}
          >
            {SFX_KINDS.map((k) => (
              <option key={k.id} value={k.id}>
                {t(k.key)}
              </option>
            ))}
          </select>
          {block.kind === 'pause' ? (
            <input
              className={fieldCls}
              type="number"
              min={0.2}
              max={30}
              step={0.1}
              value={block.duration}
              aria-label={t('seconds')}
              onChange={(e) => update(block.id, { duration: Math.max(0.2, parseFloat(e.target.value) || 1) })}
            />
          ) : (
            <div className="flex items-center text-xs text-slate-500">♪</div>
          )}
        </div>
      )}
    </div>
  );
}

export function ScriptEditor() {
  const t = useT();
  const blocks = useStudio((s) => s.project.blocks);
  const cast = useStudio((s) => s.project.cast);
  const selected = useStudio((s) => s.selectedBlockId);
  const playIndex = useStudio((s) => s.playIndex);
  const playStatus = useStudio((s) => s.playStatus);
  const [dragFrom, setDragFrom] = useState<number | null>(null);

  useEffect(() => {
    if (playStatus === 'idle' || playIndex < 0) return;
    document.querySelector(`[data-block-index="${playIndex}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [playIndex, playStatus]);

  const add = (type: BlockType) => useStudio.getState().addBlock(type);

  const adders: { type: BlockType; label: string }[] = [
    { type: 'scene', label: t('blockScene') },
    { type: 'dialogue', label: t('blockDialogue') },
    { type: 'action', label: t('blockAction') },
    { type: 'sfx', label: t('blockSfx') },
  ];

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 space-y-2 p-3">
        {blocks.length === 0 && <p className="py-8 text-center text-sm text-slate-400">{t('emptyScript')}</p>}
        {blocks.map((b, i) => (
          <BlockCard
            key={b.id}
            block={b}
            index={i}
            cast={cast}
            selected={selected === b.id}
            active={playStatus !== 'idle' && playIndex === i}
            onDragStart={setDragFrom}
            onDrop={(to) => {
              if (dragFrom !== null) useStudio.getState().moveBlock(dragFrom, to);
              setDragFrom(null);
            }}
          />
        ))}
      </div>

      <div className="sticky bottom-0 border-t border-studio-line bg-studio-panel/95 p-3 backdrop-blur">
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('addBlock')}</div>
        <div className="grid grid-cols-2 gap-2">
          {adders.map(({ type, label }) => {
            const { icon: Icon, tone } = META[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => add(type)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border border-studio-line px-2 py-2.5 text-xs font-bold transition hover:border-violet-400 ${tone}`}
              >
                <Icon size={15} />+ {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
