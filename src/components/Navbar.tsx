import React from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarCheck,
  Coins,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { useSkillSwap } from '../state/SkillSwapContext';
import { getInitials } from '../utils/format';

export type NavTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const { state, currentMember, currentBalance, selectMember, resetDemo } =
    useSkillSwap();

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

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('marketplace')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  SkillSwap
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                Teach one hour. Learn one hour. Keep every credit honest.
              </p>
            </div>
          </button>

          {/* Member Switcher & Reset */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${currentMember.avatarColor}`}
                aria-hidden="true"
              >
                {getInitials(currentMember.name)}
              </span>
              <div className="flex flex-col">
                <label
                  htmlFor="member-switcher"
                  className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500"
                >
                  <Users className="h-3 w-3" />
                  Active Member
                </label>
                <select
                  id="member-switcher"
                  value={currentMember.id}
                  onChange={(e) => selectMember(e.target.value)}
                  className="bg-transparent text-sm font-semibold text-slate-900 focus:outline-none cursor-pointer pr-1"
                >
                  {state.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <span className="ml-1 inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800 border border-teal-200">
                {currentBalance} cr
              </span>
            </div>

            <button
              type="button"
              onClick={resetDemo}
              title="Reset demo data to initial sample state"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="-mb-px flex items-center gap-1 overflow-x-auto pb-0"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'border-teal-700 text-teal-800'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
