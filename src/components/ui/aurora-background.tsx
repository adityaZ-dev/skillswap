import React from 'react';
import { cn } from '../../utils/cn';

interface AuroraBackgroundProps extends React.HTMLProps<HTMLDivElement> {
  showRadialGradient?: boolean;
}

export const AuroraBackground: React.FC<AuroraBackgroundProps> = ({
  className,
  showRadialGradient = true,
  ...props
}) => {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 -z-20 overflow-hidden transition-colors duration-400',
        className
      )}
      style={{
        background:
          'radial-gradient(ellipse at 50% 0%, var(--bg-secondary) 0%, var(--bg-canvas) 68%)',
      }}
      {...props}
    >
      <div
        className={cn(
          `
          [--dark-gradient:repeating-linear-gradient(100deg,#030407_0%,#030407_7%,transparent_10%,transparent_12%,#030407_16%)]
          [--light-gradient:repeating-linear-gradient(100deg,#F4F7FB_0%,#F4F7FB_7%,transparent_10%,transparent_12%,#F4F7FB_16%)]
          [--aurora:repeating-linear-gradient(100deg,#2563EB_10%,#1D4ED8_18%,#0EA5E9_25%,#00E5A0_32%,#1E3A8A_40%)]
          [background-image:var(--light-gradient),var(--aurora)]
          dark:[background-image:var(--dark-gradient),var(--aurora)]
          [background-size:300%,_200%]
          [background-position:50%_50%,50%_50%]
          filter blur-[18px]
          after:content-[""] after:absolute after:inset-0
          after:[background-image:var(--light-gradient),var(--aurora)]
          after:dark:[background-image:var(--dark-gradient),var(--aurora)]
          after:[background-size:200%,_100%]
          after:animate-aurora after:[background-attachment:fixed] after:mix-blend-soft-light
          absolute -inset-[12px] opacity-28 dark:opacity-42 will-change-transform`,
          showRadialGradient &&
            `[mask-image:radial-gradient(ellipse_at_82%_12%,black_18%,transparent_76%)]`
        )}
      />

      {/* Midnight blue atmospheric aurora glow */}
      <div
        className="absolute -top-36 left-[18%] h-[38rem] w-[38rem] rounded-full blur-3xl opacity-25 dark:opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.48) 0%, transparent 70%)',
        }}
      />
      {/* Selective emerald atmospheric highlight */}
      <div
        className="hidden sm:block absolute top-[12%] right-[8%] h-[28rem] w-[28rem] rounded-full blur-3xl opacity-15 dark:opacity-22"
        style={{
          background:
            'radial-gradient(circle, rgba(0,229,160,0.36) 0%, transparent 70%)',
        }}
      />
      <div
        className="hidden sm:block absolute -bottom-24 left-[8%] h-[30rem] w-[30rem] rounded-full blur-3xl opacity-15 dark:opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.34) 0%, transparent 72%)',
        }}
      />

      {/* Subtle deep-space micro-grid */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.055]"
        style={{
          backgroundImage:
            'radial-gradient(currentColor 0.85px, transparent 0.85px)',
          backgroundSize: '30px 30px',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
};
