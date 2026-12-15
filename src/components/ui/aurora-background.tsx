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
      style={{ backgroundColor: 'var(--bg-canvas)' }}
      {...props}
    >
      <div
        className={cn(
          `
          [--dark-gradient:repeating-linear-gradient(100deg,#080C10_0%,#080C10_7%,transparent_10%,transparent_12%,#080C10_16%)]
          [--light-gradient:repeating-linear-gradient(100deg,#F4F8F6_0%,#F4F8F6_7%,transparent_10%,transparent_12%,#F4F8F6_16%)]
          [--aurora:repeating-linear-gradient(100deg,#00E5A0_10%,#0ea5a4_18%,#B8F36B_24%,#059669_32%,#00E5A0_40%)]
          [background-image:var(--light-gradient),var(--aurora)]
          dark:[background-image:var(--dark-gradient),var(--aurora)]
          [background-size:300%,_200%]
          [background-position:50%_50%,50%_50%]
          filter blur-[16px]
          after:content-[""] after:absolute after:inset-0
          after:[background-image:var(--light-gradient),var(--aurora)]
          after:dark:[background-image:var(--dark-gradient),var(--aurora)]
          after:[background-size:200%,_100%]
          after:animate-aurora after:[background-attachment:fixed] after:mix-blend-soft-light
          absolute -inset-[12px] opacity-30 dark:opacity-35 will-change-transform`,
          showRadialGradient &&
            `[mask-image:radial-gradient(ellipse_at_85%_10%,black_15%,transparent_75%)]`
        )}
      />
      {/* Secondary ambient emerald/lime atmospheric pools */}
      <div
        className="absolute -top-32 left-1/4 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-25 dark:opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(0,229,160,0.45) 0%, transparent 70%)',
        }}
      />
      <div
        className="hidden sm:block absolute bottom-0 right-1/5 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-20 dark:opacity-15"
        style={{
          background:
            'radial-gradient(circle, rgba(184,243,107,0.4) 0%, transparent 70%)',
        }}
      />
      {/* Fine graphical micro-grid texture */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(currentColor 0.85px, transparent 0.85px)',
          backgroundSize: '28px 28px',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
};
