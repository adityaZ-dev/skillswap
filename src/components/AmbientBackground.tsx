import React from 'react';

export const AmbientBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Flowing atmospheric aurora pools */}
      <div
        className="animate-aurora-1 absolute -top-[18%] -left-[12%] h-[58vmax] w-[58vmax] rounded-full blur-3xl opacity-80 sm:opacity-90"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, var(--aurora-1) 0%, transparent 66%)',
        }}
      />
      <div
        className="animate-aurora-2 absolute top-[18%] -right-[14%] h-[52vmax] w-[52vmax] rounded-full blur-3xl opacity-75 sm:opacity-85"
        style={{
          background:
            'radial-gradient(circle at 55% 45%, var(--aurora-2) 0%, transparent 68%)',
        }}
      />
      <div
        className="animate-aurora-3 hidden sm:block absolute -bottom-[22%] left-[22%] h-[50vmax] w-[50vmax] rounded-full blur-3xl opacity-75"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, var(--aurora-3) 0%, transparent 65%)',
        }}
      />

      {/* Ultra-subtle geometric dot grid for tactile depth */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.055]"
        style={{
          backgroundImage:
            'radial-gradient(currentColor 0.85px, transparent 0.85px)',
          backgroundSize: '26px 26px',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
};
