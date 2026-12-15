import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarCheck,
  Coins,
  Moon,
  RotateCcw,
  Sun,
  Users,
} from 'lucide-react';
import { useSkillSwap } from '../state/SkillSwapContext';
import { useTheme } from '../state/ThemeContext';
import { getInitials } from '../utils/format';
import { BrandMark } from './BrandMark';

export type NavTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const { state, currentMember, currentBalance, selectMember, resetDemo } =
    useSkillSwap();
  const { theme, toggleTheme } = useTheme();

  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<NavTab, HTMLButtonElement | null>>({
    marketplace: null,
    wallet: null,
    sessions: null,
    mentor: null,
  });
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const activeBookingsCount = state.bookings.filter(
    (b) => b.learnerId === currentMember.id && b.status === 'Booked'
  ).length;

  const pendingTeachingCount = state.bookings.filter(
    (b) => b.mentorId === currentMember.id && b.status === 'Booked'
  ).length;

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    {
      id: 'marketplace',
      label: 'Marketplace',
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: 'wallet',
      label: 'Wallet',
      icon: <Coins className="h-4 w-4" />,
      badge: `${currentBalance} cr`,
    },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: <CalendarCheck className="h-4 w-4" />,
      badge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: <Briefcase className="h-4 w-4" />,
      badge: pendingTeachingCount > 0 ? pendingTeachingCount : undefined,
    },
  ];

  const measureIndicator = useCallback(() => {
    const activeEl = tabRefs.current[activeTab];
    const containerEl = navContainerRef.current;
    if (!activeEl || !containerEl) return;
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator, currentBalance, activeBookingsCount, pendingTeachingCount]);

  useEffect(() => {
    window.addEventListener('resize', measureIndicator);
    return () => window.removeEventListener('resize', measureIndicator);
  }, [measureIndicator]);

  return (
    <header className="sticky top-0 z-30 pt-2.5 px-3 sm:px-6 lg:px-8">
      <div
        className="mx-auto max-w-7xl rounded-2xl border backdrop-blur-md shadow-sm transition-colors duration-350"
        style={{
          backgroundColor: 'var(--bg-header)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="px-4 sm:px-5">
          {/* Top bar: Brand + Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <button
              type="button"
              onClick={() => onSelectTab('marketplace')}
              className="group flex items-center gap-3 text-left rounded-xl focus:outline-none cursor-pointer"
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-[1.04]"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <BrandMark size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="text-lg font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    SkillSwap
                  </span>
                </div>
                <p
                  className="hidden text-xs sm:block"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Teach one hour. Learn one hour. Keep every credit honest.
                </p>
              </div>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {/* Member Switcher */}
              <div
                className="flex items-center gap-2.5 rounded-xl border px-2.5 py-1.5 transition-colors duration-250"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border)',
                }}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${currentMember.avatarColor}`}
                  aria-hidden="true"
                >
                  {getInitials(currentMember.name)}
                </span>
                <div className="flex flex-col">
                  <label
                    htmlFor="member-switcher"
                    className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Users className="h-3 w-3" />
                    Active Member
                  </label>
                  <select
                    id="member-switcher"
                    value={currentMember.id}
                    onChange={(e) => selectMember(e.target.value)}
                    className="bg-transparent text-sm font-semibold focus:outline-none cursor-pointer pr-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {state.members.map((m) => (
                      <option
                        key={m.id}
                        value={m.id}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <span
                  className="ml-0.5 inline-flex items-center rounded-lg px-2 py-0.5 font-mono text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  {currentBalance} cr
                </span>
              </div>

              {/* Animated Sun / Moon Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
                }
                title={theme === 'dark' ? 'Day theme' : 'Night theme'}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 hover:scale-[1.03] active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                }}
              >
                <Sun
                  className={`h-4 w-4 transition-all duration-300 ${
                    theme === 'dark'
                      ? 'rotate-0 scale-100 opacity-100'
                      : 'rotate-90 scale-0 opacity-0 absolute'
                  }`}
                />
                <Moon
                  className={`h-4 w-4 transition-all duration-300 ${
                    theme === 'light'
                      ? 'rotate-0 scale-100 opacity-100'
                      : '-rotate-90 scale-0 opacity-0 absolute'
                  }`}
                />
              </button>

              {/* Visually secondary Reset Demo */}
              <button
                type="button"
                onClick={resetDemo}
                title="Reset demo data to initial sample state"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors duration-200 hover:opacity-100 opacity-80 active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: 'transparent',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset Demo</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs with Sliding Active Indicator */}
          <nav
            aria-label="Primary navigation"
            className="border-t py-1.5 overflow-x-auto"
            style={{ borderColor: 'var(--border)' }}
          >
            <div
              ref={navContainerRef}
              className="relative inline-flex min-w-full sm:min-w-0 items-center gap-1"
            >
              {indicator.ready && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 rounded-lg transition-all duration-220 ease-out"
                  style={{
                    transform: `translateX(${indicator.left}px)`,
                    width: `${indicator.width}px`,
                    backgroundColor: 'var(--accent-soft)',
                    border: '1px solid var(--border-strong)',
                  }}
                />
              )}

              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[item.id] = el;
                    }}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className="relative z-10 inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors duration-200 cursor-pointer"
                    style={{
                      color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: isActive
                            ? 'var(--accent)'
                            : 'var(--bg-muted)',
                          color: isActive
                            ? 'var(--accent-contrast)'
                            : 'var(--text-secondary)',
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};
