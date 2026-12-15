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

  // Offer creation form state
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

  return (
    <section className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Mentor Desk
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish new skill offers and confirm completed sessions for{' '}
          {currentMember.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Create Offer Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleCreateOffer}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Create New Skill Offer
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                New offers appear immediately in the shared Marketplace.
              </p>
            </div>

            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Intro to PostgreSQL Joins"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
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
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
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
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) =>
                    setDuration(Number(e.target.value) as SessionDuration)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-credits"
                  className="block text-xs font-semibold text-slate-700 mb-1"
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Session Summary
              </label>
              <textarea
                id="offer-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what learners will practice..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
            </div>

            {/* Time Slots Builder */}
            <div className="border-t border-slate-100 pt-4">
              <label
                htmlFor="offer-slot-picker"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Time Slots * (add at least 1 future slot)
              </label>
              <div className="flex gap-2">
                <input
                  id="offer-slot-picker"
                  type="datetime-local"
                  value={slotDraft}
                  onChange={(e) => setSlotDraft(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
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
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                    >
                      <span className="flex items-center gap-1.5 font-medium">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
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
                        className="text-slate-400 hover:text-rose-700 cursor-pointer"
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
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Publish Skill Offer
            </button>
          </form>
        </div>

        {/* Teaching Bookings & Published Offers */}
        <div className="lg:col-span-7 space-y-6">
          {/* Teaching Bookings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Incoming Teaching Bookings ({teachingBookings.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Sorted chronologically by start time. Complete after session start
                  to receive credits.
                </p>
              </div>
            </div>

            {teachingBookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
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
                      className="rounded-xl border border-slate-200 p-4 space-y-2.5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                              {booking.id}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                booking.status === 'Booked'
                                  ? 'bg-teal-50 text-teal-800'
                                  : booking.status === 'Completed'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {booking.status}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatRelativeTiming(booking.startTime, now)}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900">
                            {booking.skillTitle}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <User className="h-3.5 w-3.5 text-slate-400" />
                              Learner: {learner?.name}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              {formatDateTime(booking.startTime)} –{' '}
                              {formatTimeOnly(booking.endTime)}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                              <Coins className="h-3.5 w-3.5 text-teal-700" />
                              {booking.creditCost} cr
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {booking.status === 'Booked' && (
                            <button
                              type="button"
                              onClick={() => handleCompleteBooking(booking.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                hasStarted
                                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                                  : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              {hasStarted
                                ? `Complete (+${booking.creditCost} cr)`
                                : 'Complete (Starts Later)'}
                            </button>
                          )}
                          {booking.status === 'Completed' && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="h-4 w-4" />
                              +{booking.creditCost} cr credited
                            </span>
                          )}
                          {booking.status === 'Cancelled' && (
                            <span className="text-xs font-medium text-slate-500">
                              Cancelled by learner
                            </span>
                          )}
                        </div>
                      </div>

                      {err && (
                        <div
                          role="alert"
                          className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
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

          {/* Published Offers by Current Mentor */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900 mb-3">
              Your Published Offers ({myOffers.length})
            </h2>
            {myOffers.length === 0 ? (
              <p className="text-sm text-slate-500">
                You have not published any skill offers yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myOffers.map((offer) => {
                  const stats = getOfferStats(state, offer.id, new Date());
                  return (
                    <div
                      key={offer.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {offer.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {offer.category} • {offer.level} •{' '}
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="h-3 w-3" /> {offer.duration}m
                          </span>{' '}
                          • {offer.creditCost} cr
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        {stats.averageRating !== null && (
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            {stats.averageRating.toFixed(1)}
                          </span>
                        )}
                        <span
                          className={`rounded-md px-2 py-0.5 font-semibold ${
                            stats.isFullyBooked
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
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
