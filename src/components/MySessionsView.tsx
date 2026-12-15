import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Coins,
  Star,
  User,
  XCircle,
} from 'lucide-react';
import { calculateRefund } from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { BookingStatus } from '../types/domain';
import { formatDateTime, formatRelativeTiming, formatTimeOnly } from '../utils/format';

export const MySessionsView: React.FC = () => {
  const { state, currentMember, cancel, rate } = useSkillSwap();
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

  const learnerBookings = useMemo(() => {
    const list = state.bookings.filter((b) => b.learnerId === currentMember.id);
    const filtered =
      statusFilter === 'All'
        ? list
        : list.filter((b) => b.status === statusFilter);
    return [...filtered].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }, [state.bookings, currentMember.id, statusFilter]);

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Sessions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage {currentMember.name}&apos;s booked, completed, and cancelled learning
            sessions.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter sessions by status">
          {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {learnerBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase() + ' '}sessions found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Browse the Marketplace to book a peer mentoring session.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {learnerBookings.map((booking) => {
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
              <article
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                        {booking.id}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          booking.status === 'Booked'
                            ? 'bg-teal-50 text-teal-800 border border-teal-200'
                            : booking.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {booking.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatRelativeTiming(booking.startTime, now)}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-slate-900">
                      {booking.skillTitle}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-4 w-4 text-slate-400" />
                        Mentor:{' '}
                        <span className="font-medium text-slate-900">
                          {mentor?.name}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        {formatDateTime(booking.startTime)} –{' '}
                        {formatTimeOnly(booking.endTime)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                        <Coins className="h-4 w-4 text-teal-700" />
                        {booking.creditCost}{' '}
                        {booking.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>
                  </div>

                  {/* Right Action Area */}
                  <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                    {booking.status === 'Booked' && refundPreview !== null && (
                      <div className="flex flex-col items-start lg:items-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCancel(booking.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel Session (Refund: {refundPreview} cr)
                        </button>
                        <span className="text-[11px] text-slate-500">
                          {refundPreview === booking.creditCost
                            ? 'Eligible for 100% full refund (≥ 2h before start)'
                            : `Late cancel (< 2h): 50% rounded down = ${refundPreview} credit${
                                refundPreview === 1 ? '' : 's'
                              }`}
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        Cancelled • Refunded{' '}
                        <span className="font-semibold text-slate-900">
                          {booking.refundAmount ?? 0}
                        </span>{' '}
                        of {booking.creditCost} credits
                      </div>
                    )}

                    {booking.status === 'Completed' && existingRating && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs">
                        <div className="flex items-center gap-1 font-semibold text-amber-900">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          <span>Rated {existingRating.score}/5</span>
                        </div>
                        {existingRating.comment && (
                          <p className="mt-0.5 text-amber-800">
                            &ldquo;{existingRating.comment}&rdquo;
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rating Form for Completed, Unrated Sessions */}
                {booking.status === 'Completed' && !existingRating && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-semibold text-slate-700">
                          Rate this session:
                        </span>
                        <div className="flex items-center gap-1" role="radiogroup" aria-label={`Rate ${booking.skillTitle}`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setRatingScores((prev) => ({
                                  ...prev,
                                  [booking.id]: star,
                                }))
                              }
                              aria-label={`${star} star${star === 1 ? '' : 's'}`}
                              className="rounded p-1 hover:bg-slate-100 cursor-pointer"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  star <= selectedScore
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-slate-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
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
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRate(booking.id)}
                          className="shrink-0 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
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
                    className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
