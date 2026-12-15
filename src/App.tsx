import { useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AmbientBackground } from './components/AmbientBackground';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { Navbar, NavTab } from './components/Navbar';
import { StartupReveal } from './components/StartupReveal';
import { WalletView } from './components/WalletView';
import { SkillSwapProvider, useSkillSwap } from './state/SkillSwapContext';
import { ThemeProvider } from './state/ThemeContext';

function AppShell() {
  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const { toast, dismissToast } = useSkillSwap();

  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackground />
      <StartupReveal />
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        <div key={activeTab} className="animate-page-enter">
          {activeTab === 'marketplace' && (
            <MarketplaceView onGoToSessions={() => setActiveTab('sessions')} />
          )}
          {activeTab === 'wallet' && <WalletView />}
          {activeTab === 'sessions' && <MySessionsView />}
          {activeTab === 'mentor' && <MentorDeskView />}
        </div>
      </main>

      <footer
        className="border-t py-5 transition-colors duration-350"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--bg-header)',
        }}
      >
        <div
          className="mx-auto flex max-w-7xl flex-col gap-1 px-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          <p>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              SkillSwap
            </span>{' '}
            — Teach one hour. Learn one hour. Keep every credit honest.
          </p>
          <p className="font-mono">Roll No. 2601030059</p>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-5 right-5 z-50 max-w-sm"
        >
          <div
            className="flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm shadow-xl backdrop-blur-md"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor:
                toast.kind === 'success'
                  ? 'var(--accent)'
                  : 'rgb(244, 63, 94)',
              color: 'var(--text-primary)',
            }}
          >
            {toast.kind === 'success' ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 mt-0.5"
                style={{ color: 'var(--accent)' }}
              />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
            )}
            <span className="flex-1 font-medium">{toast.text}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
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
    <ThemeProvider>
      <SkillSwapProvider>
        <AppShell />
      </SkillSwapProvider>
    </ThemeProvider>
  );
}
