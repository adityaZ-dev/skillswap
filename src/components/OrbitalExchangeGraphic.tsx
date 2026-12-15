import React from 'react';
import { motion } from 'motion/react';
import { BrandMark } from './BrandMark';

export const OrbitalExchangeGraphic: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-[230px] w-[260px] sm:h-[270px] sm:w-[320px] items-center justify-center select-none"
    >
      {/* Atmospheric emerald & lime radial glow */}
      <div
        className="absolute inset-4 rounded-full blur-3xl opacity-45 dark:opacity-55"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, rgba(0,229,160,0.45) 0%, rgba(184,243,107,0.18) 45%, transparent 75%)',
        }}
      />

      {/* Main SVG Orbital Structure */}
      <svg
        viewBox="0 0 320 270"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="orbit-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00E5A0" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#14B8A6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#B8F36B" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="orbit-lime" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B8F36B" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#00E5A0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#00E5A0" stopOpacity="0.9" />
          </linearGradient>
          <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle outer guide ring */}
        <circle
          cx="160"
          cy="135"
          r="108"
          stroke="url(#orbit-emerald)"
          strokeOpacity="0.18"
          strokeDasharray="4 6"
          strokeWidth="1"
        />

        {/* Interlocking Orbital Elliptical Structure 1 */}
        <g transform="translate(160 135) rotate(-26) translate(-160 -135)">
          <ellipse
            cx="160"
            cy="135"
            rx="126"
            ry="52"
            stroke="url(#orbit-emerald)"
            strokeWidth="1.6"
            strokeOpacity="0.65"
          />
          <motion.g
            style={{ transformOrigin: '160px 135px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="286"
              cy="135"
              r="5.5"
              fill="#00E5A0"
              filter="url(#node-glow)"
            />
            <circle
              cx="34"
              cy="135"
              r="3.5"
              fill="#B8F36B"
              filter="url(#node-glow)"
            />
          </motion.g>
        </g>

        {/* Interlocking Orbital Elliptical Structure 2 */}
        <g transform="translate(160 135) rotate(32) translate(-160 -135)">
          <ellipse
            cx="160"
            cy="135"
            rx="118"
            ry="48"
            stroke="url(#orbit-lime)"
            strokeWidth="1.5"
            strokeOpacity="0.6"
          />
          <motion.g
            style={{ transformOrigin: '160px 135px' }}
            animate={{ rotate: -360 }}
            transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="278"
              cy="135"
              r="5"
              fill="#B8F36B"
              filter="url(#node-glow)"
            />
            <circle
              cx="42"
              cy="135"
              r="3.5"
              fill="#00E5A0"
              filter="url(#node-glow)"
            />
          </motion.g>
        </g>

        {/* Inner vertical kinetic orbit */}
        <g transform="translate(160 135) rotate(82) translate(-160 -135)">
          <ellipse
            cx="160"
            cy="135"
            rx="78"
            ry="32"
            stroke="#00E5A0"
            strokeOpacity="0.32"
            strokeDasharray="3 5"
            strokeWidth="1.2"
          />
          <motion.g
            style={{ transformOrigin: '160px 135px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="238"
              cy="135"
              r="4"
              fill="#00E5A0"
              filter="url(#node-glow)"
            />
          </motion.g>
        </g>
      </svg>

      {/* Central Floating SkillSwap Core */}
      <motion.div
        animate={{ y: [-4, 4, -4] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute flex h-16 w-16 items-center justify-center rounded-2xl border shadow-2xl backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-surface-solid)',
          borderColor: 'var(--border-strong)',
          color: 'var(--accent)',
          boxShadow: '0 0 36px rgba(0, 229, 160, 0.28)',
        }}
      >
        <BrandMark size={30} />
      </motion.div>

      {/* Floating Micro-Badges */}
      <motion.div
        animate={{ y: [3, -5, 3] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1 top-6 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border)',
          color: 'var(--accent)',
        }}
      >
        +1 hr teach
      </motion.div>

      <motion.div
        animate={{ y: [-4, 4, -4] }}
        transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="absolute right-1 bottom-7 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border)',
          color: 'var(--accent-lime)',
        }}
      >
        +1 hr learn
      </motion.div>
    </div>
  );
};
