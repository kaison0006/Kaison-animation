import { useEffect, useState } from 'react';
import logoUrl from '../assets/logo.png';
import { useT } from './kit';

export function Splash({ onDone }: { onDone: () => void }) {
  const t = useT();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const a = window.setTimeout(() => setLeaving(true), 1700);
    const b = window.setTimeout(onDone, 2200);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#050722] transition-opacity duration-500 ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <img
        src={logoUrl}
        alt="Kai Story Studio"
        className="kai-pop w-[min(78vw,360px)] rounded-[2rem] shadow-[0_0_80px_rgba(124,58,237,0.55)]"
      />
      <div className="animate-pulse text-sm font-semibold text-violet-200">{t('loading')}</div>
    </div>
  );
}
