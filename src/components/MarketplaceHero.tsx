import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { useSound } from '../state/SoundContext';
import { OrbitalExchangeGraphic } from './OrbitalExchangeGraphic';
import { Spotlight } from './ui/spotlight';
import { TextGenerateEffect } from './ui/text-generate-effect';

interface MarketplaceHeroProps {
  totalOffers: number;
  filteredCount: number;
  onExploreClick: () => void;
}

export const MarketplaceHero: React.FC<MarketplaceHeroProps> = ({
  totalOffers,
  filteredCount,
  onExploreClick,
}) => {
  const { playSound } = useSound();
  return (
    <section className="relative overflow-hidden py-4 sm:py-6 lg:min-h-[300px] flex items-center">
      {/* Midnight Blue & Selective Emerald Spotlight */}
      <Spotlight
        className="-top-44 left-0 md:left-44 md:-top-24"
        fill="#2563EB"
      />

      <div className="relative z-10 grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--blue-soft)',
                borderColor: 'var(--border)',
                color: 'var(--accent)',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              Peer Time-Credit Network
            </span>

            {/* Clearly readable Roll No. pill */}
            <span className="inline-flex items-center rounded-full border border-slate-900/12 bg-[#EAF0F8] px-3 py-1 font-mono text-[13px] font-medium text-[#334155] dark:border-white/12 dark:bg-[#141925] dark:text-[#E2E8F0]">
              Roll No. 2601030059
            </span>
          </div>

          <h1
            className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-[2.95rem] leading-[1.08]"
            style={{ color: 'var(--text-primary)' }}
          >
            <TextGenerateEffect words="Knowledge has no price." />
            <span
              className="mt-1 block bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, #00E5A0 0%, #38BDF8 55%, #2563EB 100%)',
              }}
            >
              Exchange skills. Unlock possibilities.
            </span>
          </h1>

          <p
            className="max-w-xl text-sm sm:text-base font-normal leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            Teach one hour. Learn one hour. Keep every credit honest across{' '}
            <span
              className="font-mono font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {filteredCount}
            </span>{' '}
            of{' '}
            <span
              className="font-mono font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {totalOffers}
            </span>{' '}
            live peer-led sessions.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onExploreClick();
              }}
              className="group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg transition-all duration-200 hover:brightness-110 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
                boxShadow: '0 8px 28px rgba(0, 229, 160, 0.25)',
              }}
            >
              <span>Explore Skills</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center">
          <OrbitalExchangeGraphic />
        </div>
      </div>
    </section>
  );
};
