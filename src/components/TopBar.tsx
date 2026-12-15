import React from 'react';
import { Moon, RotateCcw, Sun, Users, Volume2, VolumeX } from 'lucide-react';
import { useSkillSwap } from '../state/SkillSwapContext';
import { useSound } from '../state/SoundContext';
import { useTheme } from '../state/ThemeContext';
import { getInitials } from '../utils/format';
import { BrandMark } from './BrandMark';

interface TopBarProps {
  onBrandClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onBrandClick }) => {
  const { state, currentMember, currentBalance, selectMember, resetDemo } =
    useSkillSwap();
  const { theme, toggleTheme } = useTheme();
  const { soundEnabled, toggleSound, playSound } = useSound();

  const handleThemeToggle = () => {
    playSound(
      theme === 'dark' ? 'themeSwitchToLight' : 'themeSwitchToDark'
    );
    toggleTheme();
  };

  return (
    <header className="sticky top-0 z-30 pt-3 px-4 sm:px-6 lg:px-8">
      <div
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 backdrop-blur-xl transition-colors duration-350"
        style={{
          backgroundColor: 'var(--bg-dock)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Brand using Space Grotesk */}
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onBrandClick();
          }}
          className="group flex items-center gap-2.5 text-left rounded-xl focus:outline-none cursor-pointer"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <BrandMark size={18} />
          </span>
          <div className="flex items-baseline gap-2">
            <span
              className="font-display text-base font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              SkillSwap
            </span>
            <span
              className="hidden md:inline font-display text-xs font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              Aurora
            </span>
          </div>
        </button>

        {/* Compact Member + Balance + Sound + Theme + Reset */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-2 rounded-xl border px-2.5 py-1"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border)',
            }}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${currentMember.avatarColor}`}
              aria-hidden="true"
            >
              {getInitials(currentMember.name)}
            </span>
            <div className="flex items-center gap-1.5">
              <Users
                className="hidden sm:block h-3.5 w-3.5"
                style={{ color: 'var(--text-muted)' }}
              />
              <label htmlFor="member-switcher" className="sr-only">
                Active Member
              </label>
              <select
                id="member-switcher"
                value={currentMember.id}
                onChange={(e) => selectMember(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-medium focus:outline-none cursor-pointer"
                style={{ color: 'var(--text-primary)' }}
              >
                {state.members.map((m) => (
                  <option
                    key={m.id}
                    value={m.id}
                    style={{
                      backgroundColor: 'var(--bg-surface-solid)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <span
              className="rounded-lg px-2 py-0.5 font-mono text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              {currentBalance} cr
            </span>
          </div>

          {/* Animated Sound Volume On/Off Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={
              soundEnabled
                ? 'Mute interaction sounds'
                : 'Enable interaction sounds'
            }
            title={
              soundEnabled
                ? 'Interaction sounds on (click to mute)'
                : 'Interaction sounds muted (click to enable)'
            }
            className="relative flex h-8 w-8 items-center justify-center rounded-xl border transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: soundEnabled
                ? 'var(--accent-soft)'
                : 'var(--bg-muted)',
              borderColor: soundEnabled
                ? 'var(--border-strong)'
                : 'var(--border)',
              color: soundEnabled ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            <Volume2
              className={`h-4 w-4 transition-all duration-250 ${
                soundEnabled
                  ? 'scale-100 opacity-100 rotate-0'
                  : 'scale-75 opacity-0 -rotate-12 absolute'
              }`}
            />
            <VolumeX
              className={`h-4 w-4 transition-all duration-250 ${
                !soundEnabled
                  ? 'scale-100 opacity-100 rotate-0'
                  : 'scale-75 opacity-0 rotate-12 absolute'
              }`}
            />
          </button>

          {/* Animated Sun / Moon Theme Toggle */}
          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="relative flex h-8 w-8 items-center justify-center rounded-xl border transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-muted)',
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

          <button
            type="button"
            onClick={resetDemo}
            title="Reset demo data to initial sample state"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
