import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Coins,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { StartupReveal } from './components/StartupReveal';
import { TopBar } from './components/TopBar';
import { AuroraBackground } from './components/ui/aurora-background';
import { BackgroundBeams } from './components/ui/background-beams';
import { DockItem, FloatingDock } from './components/ui/floating-dock';
import { WalletView } from './components/WalletView';
import { SkillSwapProvider, useSkillSwap } from './state/SkillSwapContext';
import { SoundProvider, useSound } from './state/SoundContext';
import { ThemeProvider } from './state/ThemeContext';

export type NavTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

function AppShell() {
  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const { state, currentMember, currentBalance, toast, dismissToast } =
    useSkillSwap();
  const { playSound } = useSound();

  const handleDockSelect = (tab: NavTab) => {
    playSound('dockTick');
    setActiveTab(tab);
  };

  const activeBookingsCount = state.bookings.filter(
    (b) => b.learnerId === currentMember.id && b.status === 'Booked'
  ).length;

  const pendingTeachingCount = state.bookings.filter(
    (b) => b.mentorId === currentMember.id && b.status === 'Booked'
  ).length;

  const dockItems: DockItem[] = [
    {
      id: 'marketplace',
      title: 'Marketplace',
      icon: <BookOpen className="h-5 w-5" />,
      active: activeTab === 'marketplace',
      onClick: () => handleDockSelect('marketplace'),
    },
    {
      id: 'wallet',
      title: 'Wallet',
      icon: <Coins className="h-5 w-5" />,
      badge: `${currentBalance}`,
      active: activeTab === 'wallet',
      onClick: () => handleDockSelect('wallet'),
    },
    {
      id: 'sessions',
      title: 'My Sessions',
      icon: <CalendarCheck className="h-5 w-5" />,
      badge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
      active: activeTab === 'sessions',
      onClick: () => handleDockSelect('sessions'),
    },
    {
      id: 'mentor',
      title: 'Mentor Desk',
      icon: <Briefcase className="h-5 w-5" />,
      badge: pendingTeachingCount > 0 ? pendingTeachingCount : undefined,
      active: activeTab === 'mentor',
      onClick: () => handleDockSelect('mentor'),
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col">
      <AuroraBackground />
      <BackgroundBeams />
      <StartupReveal />

      <TopBar onBrandClick={() => setActiveTab('marketplace')} />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-7 sm:pt-9 pb-32 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'marketplace' && (
              <MarketplaceView onGoToSessions={() => setActiveTab('sessions')} />
            )}
            {activeTab === 'wallet' && <WalletView />}
            {activeTab === 'sessions' && <MySessionsView />}
            {activeTab === 'mentor' && <MentorDeskView />}
          </motion.div>
        </AnimatePresence>
      </main>

      <FloatingDock items={dockItems} />

      <footer
        className="relative z-10 border-t py-5 pb-28 sm:pb-28"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'transparent',
        }}
      >
        <div
          className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          <p className="font-normal">
            <span
              className="font-display font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              SkillSwap
            </span>{' '}
            — Teach one hour. Learn one hour. Keep every credit honest.
          </p>
          <p className="font-mono text-[13px] font-medium text-[#334155] dark:text-[#E2E8F0]">
            Roll No. 2601030059
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-24 right-4 sm:right-6 z-50 max-w-sm"
          >
            <div
              className="flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl"
              style={{
                backgroundColor: 'var(--bg-surface-solid)',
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SoundProvider>
        <SkillSwapProvider>
          <AppShell />
        </SkillSwapProvider>
      </SoundProvider>
    </ThemeProvider>
  );
}
