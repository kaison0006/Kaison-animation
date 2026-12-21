import { useCallback, useState } from 'react';
import { useStudio } from './store';
import { Header } from './ui/Header';
import { Inspector } from './ui/Inspector';
import { Modals } from './ui/Modals';
import { ScriptEditor } from './ui/ScriptEditor';
import { Splash } from './ui/Splash';
import { Viewport } from './ui/Viewport';
import { useT } from './ui/kit';

export default function App() {
  const t = useT();
  const [splash, setSplash] = useState(true);
  const mobileTab = useStudio((s) => s.mobileTab);
  const toast = useStudio((s) => s.toast);
  const done = useCallback(() => setSplash(false), []);

  const tabCls = (active: boolean): string =>
    `flex-1 py-2.5 text-sm font-bold transition ${
      active ? 'border-b-2 border-violet-400 bg-violet-500/10 text-violet-100' : 'border-b-2 border-transparent text-slate-400'
    }`;

  return (
    <div className="flex h-[100dvh] flex-col bg-studio-bg text-slate-100">
      {splash && <Splash onDone={done} />}
      <Header />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="order-1 shrink-0 p-2 lg:order-2 lg:min-w-0 lg:flex-1 lg:overflow-y-auto lg:p-5">
          <Viewport />
        </section>

        <div className="order-2 flex shrink-0 border-y border-studio-line bg-studio-panel lg:hidden">
          <button type="button" className={tabCls(mobileTab === 'script')} onClick={() => useStudio.getState().setMobileTab('script')}>
            {t('script')}
          </button>
          <button type="button" className={tabCls(mobileTab === 'inspector')} onClick={() => useStudio.getState().setMobileTab('inspector')}>
            {t('inspector')}
          </button>
        </div>

        <aside
          className={`order-3 min-h-0 flex-1 overflow-y-auto bg-studio-panel lg:order-1 lg:block lg:w-[370px] lg:flex-none lg:border-r lg:border-studio-line ${
            mobileTab === 'script' ? 'block' : 'hidden'
          }`}
        >
          <ScriptEditor />
        </aside>

        <aside
          className={`order-4 min-h-0 flex-1 overflow-y-auto bg-studio-panel lg:order-3 lg:block lg:w-[330px] lg:flex-none lg:border-l lg:border-studio-line ${
            mobileTab === 'inspector' ? 'block' : 'hidden'
          }`}
        >
          <Inspector />
        </aside>
      </main>

      <Modals />

      {toast && (
        <div className="kai-pop pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4">
          <div className="max-w-md rounded-xl border border-amber-400/40 bg-[#1a1740]/95 px-4 py-2.5 text-sm font-semibold text-amber-100 shadow-xl">
            {toast.text}
          </div>
        </div>
      )}
    </div>
  );
}
