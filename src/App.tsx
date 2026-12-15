import { useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { Navbar, NavTab } from './components/Navbar';
import { WalletView } from './components/WalletView';
import { SkillSwapProvider, useSkillSwap } from './state/SkillSwapContext';

function AppShell() {
  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const { toast, dismissToast } = useSkillSwap();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'marketplace' && (
          <MarketplaceView onGoToSessions={() => setActiveTab('sessions')} />
        )}
        {activeTab === 'wallet' && <WalletView />}
        {activeTab === 'sessions' && <MySessionsView />}
        {activeTab === 'mentor' && <MentorDeskView />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            <span className="font-semibold text-slate-700">SkillSwap</span> — Teach one
            hour. Learn one hour. Keep every credit honest.
          </p>
          <p>Roll No. 2601030059</p>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-sm"
        >
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg ${
              toast.kind === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-700" />
            )}
            <span className="flex-1 font-medium">{toast.text}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SkillSwapProvider>
      <AppShell />
    </SkillSwapProvider>
  );
}
