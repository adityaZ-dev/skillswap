import React, { useMemo, useState } from 'react';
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
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  filterAndSortOffers,
  getOfferStats,
} from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { SkillOffer } from '../types/domain';
import { getCategoryVisual, getLevelPillClass } from '../utils/categoryTheme';
import { getInitials } from '../utils/format';
import { BookingModal } from './BookingModal';

interface MarketplaceViewProps {
  onGoToSessions: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  onGoToSessions,
}) => {
  const { state, currentMember } = useSkillSwap();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState<'rating-desc' | 'cost-asc' | 'cost-desc'>(
    'rating-desc'
  );
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);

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

  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section className="space-y-6">
      {/* Compact Editorial Hero */}
      <div
        className="relative overflow-hidden rounded-3xl border px-6 py-6 sm:px-8 sm:py-7 theme-surface"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* Subtle geometric accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full opacity-45 blur-2xl"
          style={{
            background:
              'radial-gradient(circle, var(--aurora-1) 0%, transparent 70%)',
          }}
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p
              className="text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--accent)' }}
            >
              Peer Skill Exchange
            </p>
            <h1
              className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl"
              style={{ color: 'var(--text-primary)' }}
            >
              Learn. Share. Grow together.
            </h1>
            <p
              className="mt-1 text-sm italic sm:text-base"
              style={{ color: 'var(--text-secondary)' }}
            >
              Knowledge is your currency.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <span
              className="inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--text-secondary)',
              }}
            >
              Roll No. 2601030059
            </span>
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              Showing {filteredOffers.length} of {state.offers.length} offers
            </span>
          </div>
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div
        className="rounded-2xl border p-4 theme-surface"
        style={{ boxShadow: 'var(--shadow-card)' }}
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

        {hasActiveFilters && (
          <div
            className="mt-3 flex items-center justify-between border-t pt-3 text-xs"
            style={{ borderColor: 'var(--border)' }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>
              Filters active ({filteredOffers.length} match
              {filteredOffers.length === 1 ? '' : 'es'})
            </span>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setLevel('All');
              }}
              className="font-semibold hover:underline cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-12 text-center theme-surface"
          style={{ borderColor: 'var(--border-strong)' }}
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
            className="mt-4 rounded-xl px-4 py-2 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer, idx) => {
            const mentor = memberById.get(offer.mentorId);
            const stats = getOfferStats(state, offer.id, new Date());
            const isOwnOffer = offer.mentorId === currentMember.id;
            const catVisual = getCategoryVisual(offer.category);

            return (
              <article
                key={offer.id}
                onMouseMove={handleCardMouseMove}
                style={{
                  animationDelay: `${Math.min(idx, 10) * 35}ms`,
                }}
                className="spotlight-card animate-card-enter group flex flex-col justify-between rounded-2xl p-5"
              >
                <div className="relative z-10">
                  {/* Category Icon + Level + Rating */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${catVisual.accentClass}`}
                      >
                        {catVisual.icon}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          className="truncate text-xs font-semibold"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {offer.category}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${getLevelPillClass(
                            offer.level
                          )}`}
                        >
                          {offer.level}
                        </span>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-1 text-xs font-semibold shrink-0"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          stats.averageRating !== null
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-400/50'
                        }`}
                      />
                      {stats.averageRating !== null ? (
                        <span>
                          {stats.averageRating.toFixed(1)}{' '}
                          <span
                            className="font-normal"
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
                  </div>

                  {/* Title & Description */}
                  <h2
                    className="mt-3.5 text-[17px] font-bold leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {offer.title}
                  </h2>
                  <p
                    className="mt-1.5 text-sm leading-relaxed line-clamp-2"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {offer.description}
                  </p>

                  {/* Mentor */}
                  <div className="mt-4 flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-2 ring-white/20 ${
                        mentor?.avatarColor ?? 'bg-slate-600 text-white'
                      }`}
                    >
                      {getInitials(mentor?.name ?? 'M')}
                    </span>
                    <div className="min-w-0">
                      <p
                        className="truncate text-sm font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {mentor?.name}
                        {isOwnOffer && (
                          <span
                            className="ml-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            You
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Metadata & Action */}
                <div
                  className="relative z-10 mt-5 border-t pt-4"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center justify-between text-xs mb-3.5">
                    <span
                      className="inline-flex items-center gap-1 font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Clock className="h-3.5 w-3.5 opacity-70" />
                      {offer.duration} min
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono font-semibold"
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
                      <span className="inline-flex items-center rounded-md bg-rose-500/12 px-2 py-0.5 font-semibold text-rose-600 dark:text-rose-300 border border-rose-500/20">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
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
                      onClick={() => setBookingOffer(offer)}
                      className="group/btn flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.99] cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      <span>Book Session</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {bookingOffer && (
        <BookingModal
          offer={bookingOffer}
          onClose={() => setBookingOffer(null)}
          onGoToSessions={onGoToSessions}
        />
      )}
    </section>
  );
};
