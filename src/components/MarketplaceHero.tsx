import React from 'react';
import { ArrowDownRight } from 'lucide-react';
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
  return (
    <section className="relative overflow-hidden py-4 sm:py-6 lg:min-h-[280px] flex items-center">
      {/* Atmospheric Aceternity Spotlight */}
      <Spotlight
        className="-top-44 left-0 md:left-48 md:-top-24"
        fill="#00E5A0"
      />

      <div className="relative z-10 grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent)',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              Peer Time-Credit Network
            </span>
            <span
              className="font-mono text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              Roll No. 2601030059
            </span>
          </div>

          <h1
            className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.75rem] leading-[1.1]"
            style={{ color: 'var(--text-primary)' }}
          >
            <TextGenerateEffect words="Knowledge has no price." />
            <span
              className="mt-1 block bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, var(--accent) 0%, var(--accent-lime) 100%)',
              }}
            >
              Exchange skills. Unlock possibilities.
            </span>
          </h1>

          <p
            className="max-w-xl text-sm sm:text-base leading-relaxed"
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
              onClick={onExploreClick}
              className="group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold shadow-lg transition-all duration-200 hover:brightness-110 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
                boxShadow: '0 8px 28px rgba(0, 229, 160, 0.28)',
              }}
            >
              <span>Explore Skills</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Right Animated Knowledge Exchange Orbital Centerpiece */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <OrbitalExchangeGraphic />
        </div>
      </div>
    </section>
  );
};
