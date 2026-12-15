import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarX,
  Check,
  Coins,
  Star,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { calculateRefund } from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { useSound } from '../state/SoundContext';
import { BookingStatus } from '../types/domain';
import { formatDateTime, formatRelativeTiming, formatTimeOnly } from '../utils/format';
import { AnimatedTabs } from './ui/tabs';

export const MySessionsView: React.FC = () => {
  const { state, currentMember, cancel, rate } = useSkillSwap();
  const { playSound } = useSound();
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [ratingScores, setRatingScores] = useState<Record<string, number>>({});
  const [ratingComments, setRatingComments] = useState<Record<string, string>>({});
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});

  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const ratingByBookingId = useMemo(
    () => new Map(state.ratings.map((r) => [r.bookingId, r])),
    [state.ratings]
  );

  const allLearnerBookings = useMemo(
    () => state.bookings.filter((b) => b.learnerId === currentMember.id),
    [state.bookings, currentMember.id]
  );

  const tabItems = useMemo(
    () => [
      { id: 'All' as const, label: 'All', count: allLearnerBookings.length },
      {
        id: 'Booked' as const,
        label: 'Booked',
        count: allLearnerBookings.filter((b) => b.status === 'Booked').length,
      },
      {
        id: 'Completed' as const,
        label: 'Completed',
        count: allLearnerBookings.filter((b) => b.status === 'Completed').length,
      },
      {
        id: 'Cancelled' as const,
        label: 'Cancelled',
        count: allLearnerBookings.filter((b) => b.status === 'Cancelled').length,
      },
    ],
    [allLearnerBookings]
  );

  const learnerBookings = useMemo(() => {
    const filtered =
      statusFilter === 'All'
        ? allLearnerBookings
        : allLearnerBookings.filter((b) => b.status === statusFilter);
    return [...filtered].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }, [allLearnerBookings, statusFilter]);

  const handleCancel = (bookingId: string) => {
    const res = cancel(bookingId);
    if (!res.ok) {
      setActionErrors((prev) => ({ ...prev, [bookingId]: res.error }));
    } else {
      setActionErrors((prev) => {
        const next = { ...prev };
        delete next[bookingId];
        return next;
      });
    }
  };

  const handleRate = (bookingId: string) => {
    const score = ratingScores[bookingId] ?? 5;
    const comment = ratingComments[bookingId] ?? '';
    const res = rate(bookingId, score, comment);
    if (!res.ok) {
      setActionErrors((prev) => ({ ...prev, [bookingId]: res.error }));
    } else {
      setActionErrors((prev) => {
        const next = { ...prev };
        delete next[bookingId];
        return next;
      });
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className="text-xs font-semibold tracking-wide"
            style={{ color: 'var(--accent)' }}
          >
            Learning Timeline
          </p>
          <h1
            className="font-display mt-1 text-2xl sm:text-3xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            My Sessions
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Chronological learning timeline for {currentMember.name}.
          </p>
        </div>

        {/* Aceternity Animated Tabs */}
        <AnimatedTabs
          tabs={tabItems}
          activeId={statusFilter}
          onChange={(id) => {
            playSound('click');
            setStatusFilter(id);
          }}
          layoutId="my-sessions-filter-tabs"
        />
      </div>

      {learnerBookings.length === 0 ? (
        <div
          className="rounded-3xl border border-dashed p-12 text-center backdrop-blur-md"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            <CalendarX className="h-6 w-6" />
          </div>
          <p
            className="text-base font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase() + ' '}sessions
            found
          </p>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Explore the Marketplace to schedule your next peer learning session.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 space-y-5">
          {/* Glowing Vertical Timeline Spine */}
          <div
            aria-hidden="true"
            className="absolute left-2.5 sm:left-3.5 top-3 bottom-3 w-px"
            style={{
              background:
                'linear-gradient(180deg, var(--accent) 0%, var(--border) 70%, transparent 100%)',
            }}
          />

          {learnerBookings.map((booking, idx) => {
            const mentor = memberById.get(booking.mentorId);
            const existingRating = ratingByBookingId.get(booking.id);
            const now = new Date();
            const refundPreview =
              booking.status === 'Booked'
                ? calculateRefund(booking.creditCost, booking.startTime, now)
                : null;
            const selectedScore = ratingScores[booking.id] ?? 5;
            const error = actionErrors[booking.id];

            return (
              <motion.article
                key={booking.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(idx, 8) * 0.04,
                }}
                className="relative rounded-3xl border p-5 backdrop-blur-xl"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                {/* Animated Timeline Node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] sm:-left-[27px] top-6 flex h-5 w-5 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor:
                      booking.status === 'Completed'
                        ? 'var(--accent)'
                        : booking.status === 'Booked'
                        ? 'var(--bg-surface-solid)'
                        : 'var(--bg-elevated)',
                    borderColor:
                      booking.status === 'Cancelled'
                        ? 'var(--border)'
                        : 'var(--accent)',
                    color:
                      booking.status === 'Completed'
                        ? 'var(--accent-contrast)'
                        : 'var(--accent)',
                  }}
                >
                  {booking.status === 'Completed' && <Check className="h-3 w-3" />}
                  {booking.status === 'Booked' && (
                    <span
                      className="h-2 w-2 rounded-full animate-pulse"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                  {booking.status === 'Cancelled' && (
                    <X className="h-3 w-3 opacity-60" />
                  )}
                </span>

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {booking.id}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          booking.status === 'Booked'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-[#00E5A0]'
                            : booking.status === 'Completed'
                            ? 'bg-lime-500/15 text-lime-700 dark:text-[#B8F36B]'
                            : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {booking.status}
                      </span>
                      {/* Show countdown ONLY for Booked sessions */}
                      {booking.status === 'Booked' && (
                        <span
                          className="font-mono text-xs"
                          style={{ color: 'var(--accent)' }}
                        >
                          {formatRelativeTiming(booking.startTime, now)}
                        </span>
                      )}
                    </div>

                    <h2
                      className="font-display text-base sm:text-lg font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {booking.skillTitle}
                    </h2>

                    <div
                      className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-4 w-4 opacity-70" />
                        Mentor:{' '}
                        <span
                          className="font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {mentor?.name}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 opacity-70" />
                        {formatDateTime(booking.startTime)} –{' '}
                        {formatTimeOnly(booking.endTime)}
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 font-mono font-medium tabular-nums"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <Coins
                          className="h-4 w-4"
                          style={{ color: 'var(--accent)' }}
                        />
                        {booking.creditCost}{' '}
                        {booking.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>
                  </div>

                  {/* Contextual Actions */}
                  <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                    {booking.status === 'Booked' && refundPreview !== null && (
                      <div className="flex flex-col items-start lg:items-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCancel(booking.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 transition-all hover:bg-rose-500/20 active:scale-[0.98] cursor-pointer"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel Session (Refund: {refundPreview} cr)
                        </button>
                        <span
                          className="text-[11px]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {refundPreview === booking.creditCost
                            ? 'Eligible for 100% full refund (≥ 2h before start)'
                            : `Late cancel (< 2h): 50% rounded down = ${refundPreview} credit${
                                refundPreview === 1 ? '' : 's'
                              }`}
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <div
                        className="rounded-xl px-3.5 py-2 text-xs"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        Cancelled • Refunded{' '}
                        <span
                          className="font-mono font-bold tabular-nums"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {booking.refundAmount ?? 0}
                        </span>{' '}
                        of {booking.creditCost} credits
                      </div>
                    )}

                    {booking.status === 'Completed' && existingRating && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs">
                        <div className="flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>Rated {existingRating.score}/5</span>
                        </div>
                        {existingRating.comment && (
                          <p className="mt-0.5 text-amber-700/90 dark:text-amber-200/90">
                            &ldquo;{existingRating.comment}&rdquo;
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Animated 5-Star Rating Control */}
                {booking.status === 'Completed' && !existingRating && (
                  <div
                    className="mt-4 border-t pt-4"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className="text-xs font-semibold"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Rate this session:
                        </span>
                        <div
                          className="flex items-center gap-1"
                          role="radiogroup"
                          aria-label={`Rate ${booking.skillTitle}`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => {
                            const active = star <= selectedScore;
                            return (
                              <motion.button
                                key={star}
                                type="button"
                                whileHover={{ scale: 1.18 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                  playSound('click');
                                  setRatingScores((prev) => ({
                                    ...prev,
                                    [booking.id]: star,
                                  }));
                                }}
                                aria-label={`${star} star${star === 1 ? '' : 's'}`}
                                className="rounded-lg p-1 cursor-pointer"
                              >
                                <Star
                                  className={`h-5 w-5 transition-colors duration-150 ${
                                    active
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'opacity-30'
                                  }`}
                                />
                              </motion.button>
                            );
                          })}
                        </div>
                        <span
                          className="font-mono text-xs font-bold tabular-nums"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {selectedScore}/5
                        </span>
                      </div>

                      <div className="flex flex-1 items-center gap-2 sm:max-w-md">
                        <input
                          type="text"
                          value={ratingComments[booking.id] ?? ''}
                          onChange={(e) =>
                            setRatingComments((prev) => ({
                              ...prev,
                              [booking.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional short feedback..."
                          aria-label="Feedback comment"
                          className="w-full rounded-xl border px-3 py-1.5 text-xs transition-colors focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border)',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRate(booking.id)}
                          className="shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-contrast)',
                          }}
                        >
                          Submit Rating
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
};
