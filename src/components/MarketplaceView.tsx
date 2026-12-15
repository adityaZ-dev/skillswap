import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Clock,
  Coins,
  Filter,
  Search,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  filterAndSortOffers,
  getOfferStats,
} from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { useSound } from '../state/SoundContext';
import { SkillOffer } from '../types/domain';
import { getCategoryVisual, getLevelPillClass } from '../utils/categoryTheme';
import { getInitials } from '../utils/format';
import { BookingModal } from './BookingModal';
import { CategoryMotif } from './CategoryMotif';
import { MarketplaceHero } from './MarketplaceHero';
import { CardBody, CardContainer, CardItem } from './ui/3d-card';
import { GlowingEffect } from './ui/glowing-effect';

interface MarketplaceViewProps {
  onGoToSessions: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  onGoToSessions,
}) => {
  const { state, currentMember } = useSkillSwap();
  const { playSound } = useSound();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState<'rating-desc' | 'cost-asc' | 'cost-desc'>(
    'rating-desc'
  );
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(SKILL_CATEGORIES);
    state.offers.forEach((o) => set.add(o.category));
    return Array.from(set);
  }, [state.offers]);

  const filteredOffers = useMemo(
    () =>
      filterAndSortOffers(state, {
        search,
        category,
        level,
        sortBy,
        now: new Date(),
      }),
    [state, search, category, level, sortBy]
  );

  const hasActiveFilters =
    search.trim() !== '' || category !== 'All' || level !== 'All';

  const scrollToMarketplace = () => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8">
      {/* Split-layout Signature Orbital Hero */}
      <MarketplaceHero
        totalOffers={state.offers.length}
        filteredCount={filteredOffers.length}
        onExploreClick={scrollToMarketplace}
      />

      {/* Search, Filter & Sort Strip */}
      <div
        id="marketplace-grid"
        ref={gridRef}
        className="scroll-mt-24 relative rounded-2xl border p-4 backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label
              htmlFor="marketplace-search"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Search skill or mentor
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                id="marketplace-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g., TypeScript, Priya, Guitar..."
                className="w-full rounded-xl border py-2 pl-9 pr-3 text-sm transition-colors duration-200 focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="marketplace-category"
              className="flex items-center gap-1 text-xs font-semibold mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Filter className="h-3 w-3" />
              Category
            </label>
            <select
              id="marketplace-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="marketplace-level"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Level
            </label>
            <select
              id="marketplace-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="marketplace-sort"
              className="flex items-center gap-1 text-xs font-semibold mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ArrowUpDown className="h-3 w-3" />
              Sort by
            </label>
            <select
              id="marketplace-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'rating-desc' | 'cost-asc' | 'cost-desc'
                )
              }
              className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="rating-desc">Highest Rating</option>
              <option value="cost-asc">Credit Cost: Low to High</option>
              <option value="cost-desc">Credit Cost: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span style={{ color: 'var(--text-secondary)' }}>
            Showing{' '}
            <span
              className="font-mono font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {filteredOffers.length}
            </span>{' '}
            of {state.offers.length} offers
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setSearch('');
                setCategory('All');
                setLevel('All');
              }}
              className="font-semibold hover:underline cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* 3D Interactive Marketplace Grid */}
      {filteredOffers.length === 0 ? (
        <div
          className="rounded-3xl border border-dashed p-12 text-center backdrop-blur-md"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <p
            className="text-base font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            No matching skill offers found
          </p>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Try clearing your search query or adjusting the category and level filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLevel('All');
            }}
            className="mt-4 rounded-full px-5 py-2 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer, idx) => {
            const mentor = memberById.get(offer.mentorId);
            const stats = getOfferStats(state, offer.id, new Date());
            const isOwnOffer = offer.mentorId === currentMember.id;
            const catVisual = getCategoryVisual(offer.category);

            return (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.28,
                  delay: Math.min(idx, 9) * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <CardContainer className="h-full" containerClassName="h-full">
                  <CardBody
                    className="group/card relative flex h-full flex-col justify-between rounded-3xl border p-5 backdrop-blur-xl transition-shadow duration-300"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <GlowingEffect
                      spread={38}
                      glow={false}
                      disabled={false}
                      proximity={64}
                      inactiveZone={0.2}
                      borderWidth={1.5}
                    />

                    <div>
                      {/* Category Graphical Motif Header */}
                      <CardItem
                        translateZ={22}
                        className="relative mb-4 h-14 w-full overflow-hidden rounded-2xl px-3 flex items-center justify-between"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <div className="pointer-events-none absolute inset-0">
                          <CategoryMotif category={offer.category} />
                        </div>

                        <div className="relative z-10 flex items-center gap-2">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border ${catVisual.accentClass}`}
                          >
                            {catVisual.icon}
                          </span>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {offer.category}
                          </span>
                        </div>

                        <span
                          className={`relative z-10 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs ${getLevelPillClass(
                            offer.level
                          )}`}
                        >
                          {offer.level}
                        </span>
                      </CardItem>

                      {/* Title & Rating */}
                      <CardItem
                        translateZ={32}
                        className="flex items-start justify-between gap-3"
                      >
                        <h2
                          className="font-display text-lg font-semibold leading-snug"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {offer.title}
                        </h2>

                        <div
                          className="flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
                          style={{
                            backgroundColor: 'var(--bg-muted)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              stats.averageRating !== null
                                ? 'fill-amber-400 text-amber-400'
                                : 'opacity-35'
                            }`}
                          />
                          {stats.averageRating !== null ? (
                            <span>
                              {stats.averageRating.toFixed(1)}
                              <span
                                className="ml-0.5 font-normal"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                ({stats.ratingCount})
                              </span>
                            </span>
                          ) : (
                            <span
                              className="font-normal"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              New
                            </span>
                          )}
                        </div>
                      </CardItem>

                      {/* Description */}
                      <CardItem translateZ={20} className="mt-2">
                        <p
                          className="text-sm leading-relaxed line-clamp-2"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {offer.description}
                        </p>
                      </CardItem>

                      {/* Mentor */}
                      <CardItem
                        translateZ={24}
                        className="mt-4 flex items-center gap-2.5"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            mentor?.avatarColor ?? 'bg-slate-600 text-white'
                          }`}
                        >
                          {getInitials(mentor?.name ?? 'M')}
                        </span>
                        <p
                          className="truncate text-sm font-medium"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {mentor?.name}
                          {isOwnOffer && (
                            <span
                              className="ml-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                              style={{
                                backgroundColor: 'var(--accent-soft)',
                                color: 'var(--accent)',
                              }}
                            >
                              You
                            </span>
                          )}
                        </p>
                      </CardItem>
                    </div>

                    {/* Metadata & Action */}
                    <CardItem translateZ={28} className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex items-center justify-between text-xs mb-3.5">
                        <span
                          className="inline-flex items-center gap-1 font-medium"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Clock className="h-3.5 w-3.5 opacity-70" />
                          {offer.duration} min
                        </span>

                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono font-medium tabular-nums"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent)',
                          }}
                        >
                          <Coins className="h-3.5 w-3.5" />
                          {offer.creditCost}{' '}
                          {offer.creditCost === 1 ? 'credit' : 'credits'}
                        </span>

                        {stats.isFullyBooked ? (
                          <span className="inline-flex items-center rounded-full bg-rose-500/15 px-2.5 py-0.5 font-semibold text-rose-500 dark:text-rose-300">
                            Fully Booked
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 font-semibold tabular-nums"
                            style={{ color: 'var(--accent-lime)' }}
                          >
                            <Calendar className="h-3.5 w-3.5" />
                            {stats.openSlotCount} open{' '}
                            {stats.openSlotCount === 1 ? 'slot' : 'slots'}
                          </span>
                        )}
                      </div>

                      {isOwnOffer ? (
                        <button
                          type="button"
                          disabled
                          className="w-full rounded-xl border px-3 py-2.5 text-xs font-semibold cursor-not-allowed opacity-70"
                          style={{
                            backgroundColor: 'var(--bg-muted)',
                            borderColor: 'var(--border)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Your Offer (Self-Booking Disabled)
                        </button>
                      ) : stats.isFullyBooked ? (
                        <button
                          type="button"
                          disabled
                          className="w-full rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-300 cursor-not-allowed"
                        >
                          Fully Booked
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setBookingOffer(offer);
                          }}
                          className="group/btn flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.98] cursor-pointer"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-contrast)',
                          }}
                        >
                          <span>Book Session</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                        </button>
                      )}
                    </CardItem>
                  </CardBody>
                </CardContainer>
              </motion.div>
            );
          })}
        </div>
      )}

      <BookingModal
        offer={bookingOffer}
        onClose={() => setBookingOffer(null)}
        onGoToSessions={onGoToSessions}
      />
    </div>
  );
};
