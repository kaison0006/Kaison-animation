import type { ReactNode } from 'react';
import { dictionaries, type TKey } from '../i18n';
import { useStudio } from '../store';

export function useT(): (key: TKey) => string {
  const lang = useStudio((s) => s.lang);
  return (key) => dictionaries[lang][key];
}

export const fieldCls =
  'w-full rounded-lg bg-studio-bg border border-studio-line px-2.5 py-2 text-base sm:text-sm text-slate-100 outline-none focus:border-violet-400';

interface IconBtnProps {
  title: string;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}

export function IconBtn({ title, onClick, children, danger, active, disabled, className = '' }: IconBtnProps) {
  const tone = danger
    ? 'text-rose-300 hover:bg-rose-500/20'
    : active
      ? 'bg-violet-500/30 text-violet-100'
      : 'text-slate-300 hover:bg-white/10';
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition disabled:opacity-30 ${tone} ${className}`}
    >
      {children}
    </button>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{children}</div>;
}

interface SwatchesProps {
  colors: string[];
  value: string;
  onChange: (c: string) => void;
}

export function Swatches({ colors, value, onChange }: SwatchesProps) {
  const custom = !colors.includes(value.toLowerCase());
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={c}
          onClick={() => onChange(c)}
          className={`h-7 w-7 rounded-full border-2 transition ${
            value.toLowerCase() === c.toLowerCase() ? 'scale-110 border-white' : 'border-transparent hover:border-white/40'
          }`}
          style={{ background: c }}
        />
      ))}
      <label
        className={`relative h-7 w-7 cursor-pointer overflow-hidden rounded-full border-2 ${
          custom ? 'border-white' : 'border-dashed border-slate-500'
        }`}
        style={{ background: custom ? value : 'conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#8b5cf6,#ef4444)' }}
      >
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#888888'}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full opacity-0"
        />
      </label>
    </div>
  );
}
