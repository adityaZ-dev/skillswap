import React from 'react';
import { cn } from '../../utils/cn';

export const BentoGrid: React.FC<{
  className?: string;
  children?: React.ReactNode;
}> = ({ className, children }) => {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4 md:grid-cols-12',
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem: React.FC<{
  className?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ className, children, style }) => {
  return (
    <div
      className={cn(
        'relative rounded-3xl border p-5 sm:p-6 backdrop-blur-md transition-all duration-200',
        className
      )}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
