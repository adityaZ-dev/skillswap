import React, { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';

const INTRO_SESSION_KEY = 'skillswap_intro_seen_v1';

function shouldPlayIntro(): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return false;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

export const StartupReveal: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(shouldPlayIntro);
  const [exiting, setExiting] = useState<boolean>(false);

  useEffect(() => {
    if (!visible) return;
    try {
      window.sessionStorage?.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    const fadeTimer = window.setTimeout(() => setExiting(true), 520);
    const unmountTimer = window.setTimeout(() => setVisible(false), 780);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-250 ease-out ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <div className="relative flex flex-col items-center gap-3.5">
        <div
          className="absolute -inset-12 rounded-full blur-2xl opacity-75"
          style={{
            background:
              'radial-gradient(circle, var(--aurora-1) 0%, transparent 70%)',
          }}
        />
        <div
          className="animate-intro-logo relative flex h-14 w-14 items-center justify-center rounded-2xl border shadow-lg"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
            borderColor: 'var(--border)',
          }}
        >
          <BrandMark size={30} />
        </div>
        <div className="animate-intro-wordmark relative text-center">
          <p
            className="text-xl font-extrabold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            SkillSwap
          </p>
          <p
            className="mt-0.5 text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            Knowledge is your currency.
          </p>
        </div>
      </div>
    </div>
  );
};
