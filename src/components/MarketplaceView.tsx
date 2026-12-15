import React, { useMemo, useState } from 'react';
import {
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

  return (
    <section className="space-y-6">
      {/* Compact Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Skill Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Exchange time credits for peer-led 30 and 60-minute sessions across campus.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
            Roll No. 2601030059
          </span>
          <span className="text-xs font-medium text-slate-500">
            Showing {filteredOffers.length} of {state.offers.length} offers
          </span>
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="lg:col-span-5">
            <label
              htmlFor="marketplace-search"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Search skill or mentor
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="marketplace-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g., TypeScript, Priya, Guitar..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <label
              htmlFor="marketplace-category"
              className="flex items-center gap-1 text-xs font-medium text-slate-600 mb-1"
            >
              <Filter className="h-3 w-3" />
              Category
            </label>
            <select
              id="marketplace-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="lg:col-span-2">
            <label
              htmlFor="marketplace-level"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Level
            </label>
            <select
              id="marketplace-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="lg:col-span-2">
            <label
              htmlFor="marketplace-sort"
              className="flex items-center gap-1 text-xs font-medium text-slate-600 mb-1"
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="rating-desc">Highest Rating</option>
              <option value="cost-asc">Credit Cost: Low to High</option>
              <option value="cost-desc">Credit Cost: High to Low</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-slate-500">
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
              className="font-medium text-teal-700 hover:text-teal-800 cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            No matching skill offers found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search query or adjusting the category and level filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLevel('All');
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer) => {
            const mentor = memberById.get(offer.mentorId);
            const stats = getOfferStats(state, offer.id, new Date());
            const isOwnOffer = offer.mentorId === currentMember.id;

            return (
              <article
                key={offer.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {offer.category}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${
                          offer.level === 'Beginner'
                            ? 'bg-emerald-50 text-emerald-700'
                            : offer.level === 'Intermediate'
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-violet-50 text-violet-700'
                        }`}
                      >
                        {offer.level}
                      </span>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 shrink-0">
                      <Star
                        className={`h-3.5 w-3.5 ${
                          stats.averageRating !== null
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                      {stats.averageRating !== null ? (
                        <span>
                          {stats.averageRating.toFixed(1)}{' '}
                          <span className="font-normal text-slate-500">
                            ({stats.ratingCount})
                          </span>
                        </span>
                      ) : (
                        <span className="font-normal text-slate-400">New</span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h2 className="mt-3 text-base font-bold text-slate-900 leading-snug">
                    {offer.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
                    {offer.description}
                  </p>

                  {/* Mentor */}
                  <div className="mt-4 flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        mentor?.avatarColor ?? 'bg-slate-600 text-white'
                      }`}
                    >
                      {getInitials(mentor?.name ?? 'M')}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {mentor?.name}
                        {isOwnOffer && (
                          <span className="ml-1.5 rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold text-teal-800">
                            You
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Metadata & Action */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-600 mb-3">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {offer.duration} min
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      <Coins className="h-3.5 w-3.5 text-teal-700" />
                      {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                    </span>
                    {stats.isFullyBooked ? (
                      <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 border border-rose-200">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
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
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-500 cursor-not-allowed"
                    >
                      Your Offer (Self-Booking Disabled)
                    </button>
                  ) : stats.isFullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="w-full rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 cursor-not-allowed"
                    >
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setBookingOffer(offer)}
                      className="w-full rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
                    >
                      Book Session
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
