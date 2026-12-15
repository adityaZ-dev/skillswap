import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  getOfferStats,
} from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { SessionDuration, SkillLevel } from '../types/domain';
import {
  formatDateTime,
  formatRelativeTiming,
  formatTimeOnly,
  toLocalDateTimeInputValue,
} from '../utils/format';

export const MentorDeskView: React.FC = () => {
  const { state, currentMember, complete, publishOffer } = useSkillSwap();

  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [description, setDescription] = useState('');
  const [slotDraft, setSlotDraft] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setMinutes(0, 0, 0);
    return toLocalDateTimeInputValue(tomorrow);
  });
  const [slotStartTimes, setSlotStartTimes] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [bookingErrors, setBookingErrors] = useState<Record<string, string>>({});

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === currentMember.id),
    [state.offers, currentMember.id]
  );

  const teachingBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.mentorId === currentMember.id)
        .sort(
          (a, b) =>
            new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        ),
    [state.bookings, currentMember.id]
  );

  const handleAddSlot = () => {
    setFormError(null);
    if (!slotDraft) {
      setFormError('Choose a date and time before adding a slot.');
      return;
    }
    const parsed = new Date(slotDraft);
    if (Number.isNaN(parsed.getTime())) {
      setFormError('Invalid date/time format.');
      return;
    }
    if (parsed.getTime() <= Date.now()) {
      setFormError('Time slots must be in the future.');
      return;
    }
    const iso = parsed.toISOString();
    if (slotStartTimes.includes(iso)) {
      setFormError('That exact time slot is already added.');
      return;
    }
    setSlotStartTimes((prev) =>
      [...prev, iso].sort(
        (a, b) => new Date(a).getTime() - new Date(b).getTime()
      )
    );
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = publishOffer({
      title,
      category,
      level,
      duration,
      creditCost,
      description,
      slotStartTimes,
    });
    if (res.ok) {
      setTitle('');
      setDescription('');
      setSlotStartTimes([]);
    } else {
      setFormError(res.error);
    }
  };

  const handleCompleteBooking = (bookingId: string) => {
    const res = complete(bookingId);
    if (!res.ok) {
      setBookingErrors((prev) => ({ ...prev, [bookingId]: res.error }));
    } else {
      setBookingErrors((prev) => {
        const next = { ...prev };
        delete next[bookingId];
        return next;
      });
    }
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-elevated)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)',
  };

  return (
    <section className="space-y-6">
      <div
        className="border-b pb-5"
        style={{ borderColor: 'var(--border)' }}
      >
        <h1
          className="text-2xl font-extrabold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Mentor Desk
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          Publish new skill offers and confirm completed sessions for{' '}
          {currentMember.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Create Offer Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleCreateOffer}
            className="rounded-2xl border p-5 sm:p-6 space-y-4 theme-surface"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <div>
              <h2
                className="text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Create New Skill Offer
              </h2>
              <p
                className="text-xs mt-0.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                New offers appear immediately in the shared Marketplace.
              </p>
            </div>

            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Intro to PostgreSQL Joins"
                style={inputStyle}
                className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none cursor-pointer"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none cursor-pointer"
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) =>
                    setDuration(Number(e.target.value) as SessionDuration)
                  }
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none cursor-pointer"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-credits"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Credit Cost (1–5)
                </label>
                <input
                  id="offer-credits"
                  type="number"
                  min={1}
                  max={5}
                  step={1}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 font-mono text-sm transition-colors duration-200 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Session Summary
              </label>
              <textarea
                id="offer-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what learners will practice..."
                style={inputStyle}
                className="w-full rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none"
              />
            </div>

            {/* Time Slots Builder */}
            <div
              className="border-t pt-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <label
                htmlFor="offer-slot-picker"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Time Slots * (add at least 1 future slot)
              </label>
              <div className="flex gap-2">
                <input
                  id="offer-slot-picker"
                  type="datetime-local"
                  value={slotDraft}
                  onChange={(e) => setSlotDraft(e.target.value)}
                  style={inputStyle}
                  className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm transition-colors duration-200 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--accent)',
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Slot
                </button>
              </div>

              {slotStartTimes.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {slotStartTimes.map((iso) => (
                    <li
                      key={iso}
                      className="animate-card-enter flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <span className="flex items-center gap-1.5 font-medium">
                        <Calendar
                          className="h-3.5 w-3.5"
                          style={{ color: 'var(--accent)' }}
                        />
                        {formatDateTime(iso)} ({duration}m)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSlotStartTimes((prev) =>
                            prev.filter((item) => item !== iso)
                          )
                        }
                        aria-label="Remove slot"
                        className="opacity-65 hover:opacity-100 hover:text-rose-500 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 hover:brightness-110 active:scale-[0.99] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              Publish Skill Offer
            </button>
          </form>
        </div>

        {/* Teaching Bookings & Published Offers */}
        <div className="lg:col-span-7 space-y-6">
          <div
            className="rounded-2xl border p-5 sm:p-6 theme-surface"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <div
              className="flex items-center justify-between border-b pb-3.5 mb-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <div>
                <h2
                  className="text-base font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Incoming Teaching Bookings ({teachingBookings.length})
                </h2>
                <p
                  className="text-xs"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Sorted chronologically by start time. Complete after session start
                  to receive credits.
                </p>
              </div>
            </div>

            {teachingBookings.length === 0 ? (
              <p
                className="py-8 text-center text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                No learners have booked your offers yet.
              </p>
            ) : (
              <div className="space-y-3">
                {teachingBookings.map((booking) => {
                  const learner = memberById.get(booking.learnerId);
                  const now = new Date();
                  const hasStarted =
                    now.getTime() > new Date(booking.startTime).getTime();
                  const err = bookingErrors[booking.id];

                  return (
                    <div
                      key={booking.id}
                      className="rounded-2xl border p-4 space-y-2.5 transition-colors"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold"
                              style={{
                                backgroundColor: 'var(--bg-muted)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {booking.id}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                booking.status === 'Booked'
                                  ? 'bg-teal-500/12 text-teal-700 dark:text-teal-300'
                                  : booking.status === 'Completed'
                                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-500/12 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {booking.status}
                            </span>
                            <span
                              className="text-xs"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {formatRelativeTiming(booking.startTime, now)}
                            </span>
                          </div>
                          <p
                            className="text-sm font-bold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {booking.skillTitle}
                          </p>
                          <div
                            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <span className="inline-flex items-center gap-1">
                              <User className="h-3.5 w-3.5 opacity-70" />
                              Learner: {learner?.name}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 opacity-70" />
                              {formatDateTime(booking.startTime)} –{' '}
                              {formatTimeOnly(booking.endTime)}
                            </span>
                            <span
                              className="inline-flex items-center gap-1 font-mono font-semibold"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              <Coins
                                className="h-3.5 w-3.5"
                                style={{ color: 'var(--accent)' }}
                              />
                              {booking.creditCost} cr
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {booking.status === 'Booked' && (
                            <button
                              type="button"
                              onClick={() => handleCompleteBooking(booking.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 hover:brightness-110 active:scale-[0.98] cursor-pointer"
                              style={
                                hasStarted
                                  ? {
                                      backgroundColor: 'var(--accent)',
                                      color: 'var(--accent-contrast)',
                                    }
                                  : {
                                      backgroundColor: 'var(--bg-surface)',
                                      border: '1px solid var(--border-strong)',
                                      color: 'var(--text-secondary)',
                                    }
                              }
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              {hasStarted
                                ? `Complete (+${booking.creditCost} cr)`
                                : 'Complete (Starts Later)'}
                            </button>
                          )}
                          {booking.status === 'Completed' && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-4 w-4" />
                              +{booking.creditCost} cr credited
                            </span>
                          )}
                          {booking.status === 'Cancelled' && (
                            <span
                              className="text-xs font-medium"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              Cancelled by learner
                            </span>
                          )}
                        </div>
                      </div>

                      {err && (
                        <div
                          role="alert"
                          className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{err}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className="rounded-2xl border p-5 sm:p-6 theme-surface"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <h2
              className="text-base font-bold mb-3"
              style={{ color: 'var(--text-primary)' }}
            >
              Your Published Offers ({myOffers.length})
            </h2>
            {myOffers.length === 0 ? (
              <p
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                You have not published any skill offers yet.
              </p>
            ) : (
              <div
                className="divide-y"
                style={{ borderColor: 'var(--border)' }}
              >
                {myOffers.map((offer) => {
                  const stats = getOfferStats(state, offer.id, new Date());
                  return (
                    <div
                      key={offer.id}
                      style={{ borderColor: 'var(--border)' }}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0 text-sm"
                    >
                      <div>
                        <p
                          className="font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {offer.title}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {offer.category} • {offer.level} •{' '}
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="h-3 w-3" /> {offer.duration}m
                          </span>{' '}
                          • <span className="font-mono">{offer.creditCost} cr</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        {stats.averageRating !== null && (
                          <span
                            className="inline-flex items-center gap-1 font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            {stats.averageRating.toFixed(1)}
                          </span>
                        )}
                        <span
                          className={`rounded-md px-2.5 py-0.5 font-semibold ${
                            stats.isFullyBooked
                              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                              : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {stats.isFullyBooked
                            ? 'Fully Booked'
                            : `${stats.openSlotCount} open`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
