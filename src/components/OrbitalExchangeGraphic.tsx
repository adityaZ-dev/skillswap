import React from 'react';
import { motion } from 'motion/react';
import { BrandMark } from './BrandMark';

export const OrbitalExchangeGraphic: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-[260px] w-[290px] sm:h-[300px] sm:w-[360px] items-center justify-center select-none"
    >
      {/* Bright Midnight Blue & Selective Emerald Atmospheric Halo */}
      <div
        className="absolute inset-2 rounded-full blur-3xl opacity-55 dark:opacity-75"
        style={{
          background:
            'radial-gradient(circle at 48% 48%, rgba(37,99,235,0.52) 0%, rgba(0,229,160,0.28) 46%, transparent 74%)',
        }}
      />

      {/* Multi-Ring Luminous SVG Orbital Structure */}
      <svg
        viewBox="0 0 360 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="orbit-blue-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#2563EB" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#00E5A0" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="orbit-emerald-cyan" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00E5A0" stopOpacity="0.95" />
            <stop offset="52%" stopColor="#38BDF8" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.95" />
          </linearGradient>
          <filter id="node-glow-bright" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer luminous precision guide ring */}
        <circle
          cx="180"
          cy="150"
          r="128"
          stroke="url(#orbit-blue-emerald)"
          strokeOpacity="0.28"
          strokeDasharray="4 7"
          strokeWidth="1.2"
        />

        {/* Secondary concentric inner halo ring */}
        <circle
          cx="180"
          cy="150"
          r="76"
          stroke="#2563EB"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />

        {/* Interlocking Orbital Elliptical Structure 1 */}
        <g transform="translate(180 150) rotate(-24) translate(-180 -150)">
          <ellipse
            cx="180"
            cy="150"
            rx="148"
            ry="60"
            stroke="url(#orbit-blue-emerald)"
            strokeWidth="2"
            strokeOpacity="0.88"
          />
          <motion.g
            style={{ transformOrigin: '180px 150px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 10.5, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="328"
              cy="150"
              r="6.5"
              fill="#00E5A0"
              filter="url(#node-glow-bright)"
            />
            <circle
              cx="32"
              cy="150"
              r="4.5"
              fill="#60A5FA"
              filter="url(#node-glow-bright)"
            />
          </motion.g>
        </g>

        {/* Interlocking Orbital Elliptical Structure 2 */}
        <g transform="translate(180 150) rotate(30) translate(-180 -150)">
          <ellipse
            cx="180"
            cy="150"
            rx="140"
            ry="56"
            stroke="url(#orbit-emerald-cyan)"
            strokeWidth="1.9"
            strokeOpacity="0.82"
          />
          <motion.g
            style={{ transformOrigin: '180px 150px' }}
            animate={{ rotate: -360 }}
            transition={{ duration: 8.5, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="320"
              cy="150"
              r="6"
              fill="#38BDF8"
              filter="url(#node-glow-bright)"
            />
            <circle
              cx="40"
              cy="150"
              r="4.5"
              fill="#00E5A0"
              filter="url(#node-glow-bright)"
            />
          </motion.g>
        </g>

        {/* Kinetic Vertical Orbit */}
        <g transform="translate(180 150) rotate(84) translate(-180 -150)">
          <ellipse
            cx="180"
            cy="150"
            rx="94"
            ry="38"
            stroke="#60A5FA"
            strokeOpacity="0.45"
            strokeDasharray="3 5"
            strokeWidth="1.4"
          />
          <motion.g
            style={{ transformOrigin: '180px 150px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="274"
              cy="150"
              r="4.5"
              fill="#00E5A0"
              filter="url(#node-glow-bright)"
            />
          </motion.g>
        </g>
      </svg>

      {/* Central Luminous SkillSwap Core */}
      <motion.div
        animate={{ y: [-4, 4, -4] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute flex h-[72px] w-[72px] items-center justify-center rounded-2xl border backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'rgba(0, 229, 160, 0.45)',
          color: 'var(--accent)',
          boxShadow:
            '0 0 42px rgba(37, 99, 235, 0.42), 0 0 24px rgba(0, 229, 160, 0.3)',
        }}
      >
        <BrandMark size={34} />
      </motion.div>

      {/* Floating Exchange Chips */}
      <motion.div
        animate={{ y: [3, -5, 3] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1 top-6 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold backdrop-blur-md shadow-lg"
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
        className="absolute right-1 bottom-6 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold backdrop-blur-md shadow-lg"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border)',
          color: '#60A5FA',
        }}
      >
        +1 hr learn
      </motion.div>
    </div>
  );
};
