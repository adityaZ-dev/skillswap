import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BrandMark } from './BrandMark';

const INTRO_SESSION_KEY = 'skillswap_intro_seen_v2';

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
    const fadeTimer = window.setTimeout(() => setExiting(true), 500);
    const unmountTimer = window.setTimeout(() => setVisible(false), 760);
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
      <div className="relative flex flex-col items-center gap-4">
        {/* Subtle orbital halo */}
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1.15, opacity: 0.8 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute -inset-10 rounded-full border border-dashed"
          style={{ borderColor: 'var(--border-strong)' }}
        />
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex h-14 w-14 items-center justify-center rounded-2xl shadow-2xl"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
            boxShadow: '0 0 40px rgba(0, 229, 160, 0.4)',
          }}
        >
          <BrandMark size={30} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="text-center"
        >
          <p
            className="text-xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            SkillSwap
          </p>
          <p
            className="font-mono text-[11px] uppercase tracking-[0.2em]"
            style={{ color: 'var(--accent)' }}
          >
            Aurora
          </p>
        </motion.div>
      </div>
    </div>
  );
};
