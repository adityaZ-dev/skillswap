import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { cn } from '../../utils/cn';

export interface DockItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  badge?: string | number;
  active?: boolean;
  onClick: () => void;
}

export const FloatingDock: React.FC<{
  items: DockItem[];
  className?: string;
}> = ({ items, className }) => {
  const mouseX = useMotionValue(Infinity);

  return (
    <nav
      aria-label="Primary dock navigation"
      className={cn(
        'fixed bottom-4 left-1/2 z-40 -translate-x-1/2 max-w-[calc(100vw-1.5rem)]',
        className
      )}
    >
      {/* Desktop Dock with smooth magnification */}
      <motion.div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="hidden sm:flex h-16 items-end gap-3 rounded-2xl border px-3.5 pb-2.5 shadow-2xl backdrop-blur-xl transition-colors duration-350"
        style={{
          backgroundColor: 'var(--bg-dock)',
          borderColor: 'var(--border)',
        }}
      >
        {items.map((item) => (
          <DockIconContainer key={item.id} mouseX={mouseX} item={item} />
        ))}
      </motion.div>

      {/* Mobile Compact Dock */}
      <div
        className="flex sm:hidden items-center gap-1.5 rounded-2xl border px-2 py-1.5 shadow-2xl backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--bg-dock)',
          borderColor: 'var(--border)',
        }}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            aria-current={item.active ? 'page' : undefined}
            className="relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: item.active ? 'var(--accent-soft)' : 'transparent',
              color: item.active ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            <div className="relative">
              {item.icon}
              {item.badge !== undefined && (
                <span
                  className="absolute -right-2.5 -top-1.5 rounded-full px-1 py-0 font-mono text-[9px] font-bold leading-tight"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </div>
            <span className="truncate">{item.title}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

function DockIconContainer({
  mouseX,
  item,
}: {
  mouseX: MotionValue<number>;
  item: DockItem;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthTransform = useTransform(distance, [-140, 0, 140], [42, 64, 42]);
  const heightTransform = useTransform(distance, [-140, 0, 140], [42, 64, 42]);
  const iconScaleTransform = useTransform(distance, [-140, 0, 140], [1, 1.32, 1]);

  const width = useSpring(widthTransform, {
    mass: 0.12,
    stiffness: 170,
    damping: 14,
  });
  const height = useSpring(heightTransform, {
    mass: 0.12,
    stiffness: 170,
    damping: 14,
  });
  const iconScale = useSpring(iconScaleTransform, {
    mass: 0.12,
    stiffness: 170,
    damping: 14,
  });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={item.onClick}
      aria-label={item.title}
      aria-current={item.active ? 'page' : undefined}
      style={{
        width,
        height,
        backgroundColor: item.active ? 'var(--accent-soft)' : 'var(--bg-muted)',
        borderColor: item.active ? 'var(--accent)' : 'var(--border)',
        color: item.active ? 'var(--accent)' : 'var(--text-primary)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex aspect-square items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer focus:outline-none"
    >
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 4, x: '-50%' }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute -top-9 left-1/2 w-fit whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold shadow-lg"
            style={{
              backgroundColor: 'var(--bg-surface-solid)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {item.title}
            {item.badge !== undefined ? ` (${item.badge})` : ''}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        style={{ scale: iconScale }}
        className="flex items-center justify-center"
      >
        {item.icon}
      </motion.div>

      {item.badge !== undefined && (
        <span
          className="absolute -right-1 -top-1 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none shadow-xs"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
          }}
        >
          {item.badge}
        </span>
      )}

      {/* Animated active dot indicator */}
      {item.active && (
        <motion.span
          layoutId="dock-active-indicator"
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="absolute -bottom-2 h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: 'var(--accent)' }}
        />
      )}
    </motion.button>
  );
}
