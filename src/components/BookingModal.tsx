import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  Coins,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  MAX_ACTIVE_BOOKINGS,
  checkTimeOverlap,
  getAvailableSlots,
} from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { useSound } from '../state/SoundContext';
import { SkillOffer } from '../types/domain';
import { formatDateTime, formatRelativeTiming, formatTimeOnly } from '../utils/format';
import { AnimatedModal } from './ui/animated-modal';

interface BookingModalProps {
  offer: SkillOffer | null;
  onClose: () => void;
  onGoToSessions: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  onClose,
  onGoToSessions,
}) => {
  const { state, currentMember, currentBalance, book } = useSkillSwap();
  const { playSound } = useSound();

  const mentor = useMemo(
    () => (offer ? state.members.find((m) => m.id === offer.mentorId) : undefined),
    [state.members, offer]
  );

  const availableSlots = useMemo(
    () => (offer ? getAvailableSlots(state, offer.id, new Date()) : []),
    [state, offer]
  );

  const activeLearnerBookings = useMemo(
    () =>
      state.bookings.filter(
        (b) => b.learnerId === currentMember.id && b.status === 'Booked'
      ),
    [state.bookings, currentMember.id]
  );

  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [bookedId, setBookedId] = useState<string | null>(null);

  useEffect(() => {
    if (offer) {
      const slots = getAvailableSlots(state, offer.id, new Date());
      setSelectedSlotId(slots[0]?.id ?? '');
      setError(null);
      setBookedId(null);
    }
    // Reset only when switching to a different offer dialog
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offer?.id]);

  if (!offer) {
    return (
      <AnimatedModal open={false} onClose={onClose}>
        <div />
      </AnimatedModal>
    );
  }

  const isSelfOffer = offer.mentorId === currentMember.id;
  const insufficientCredits = currentBalance < offer.creditCost;
  const reachedLimit = activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedSlotId) {
      playSound('error');
      setError('Please select an available time slot.');
      return;
    }
    const result = book(offer.id, selectedSlotId);
    if (result.ok) {
      setBookedId(result.booking.id);
    } else {
      setError(result.error);
    }
  };

  return (
    <AnimatedModal
      open={Boolean(offer)}
      onClose={onClose}
      ariaLabelledBy="booking-modal-title"
    >
      {/* Header */}
      <div
        className="flex items-start justify-between border-b px-6 py-5"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            {offer.category} • {offer.level}
          </span>
          <h2
            id="booking-modal-title"
            className="font-display mt-2 text-lg font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {offer.title}
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Mentor:{' '}
            <span
              className="font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {mentor?.name}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking dialog"
          className="rounded-xl p-1.5 transition-colors hover:bg-white/10 cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {bookedId ? (
        <div className="p-6 space-y-5">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22 }}
            className="flex items-start gap-3.5 rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
            }}
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-check-draw"
                />
              </svg>
            </div>
            <div>
              <h3
                className="text-sm font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Session Confirmed ({bookedId})
              </h3>
              <p
                className="mt-1 text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'} deducted
                from {currentMember.name}&apos;s wallet. Remaining balance:{' '}
                <span
                  className="font-mono font-bold tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {currentBalance} credits
                </span>
                .
              </p>
            </div>
          </motion.div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              Back to Marketplace
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToSessions();
              }}
              className="rounded-xl px-4 py-2 text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              View in My Sessions
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirm} className="p-6 space-y-5">
          <div
            className="grid grid-cols-3 gap-3 rounded-2xl border p-3.5 text-sm"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
            }}
          >
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Session Cost
              </p>
              <p
                className="mt-0.5 flex items-center gap-1 font-mono font-bold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                <Coins className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                {offer.creditCost}{' '}
                {offer.creditCost === 1 ? 'credit' : 'credits'}
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Duration
              </p>
              <p
                className="mt-0.5 flex items-center gap-1 font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                <Clock className="h-4 w-4 opacity-70" />
                {offer.duration} min
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Your Wallet
              </p>
              <p
                className={`mt-0.5 font-mono font-bold tabular-nums ${
                  insufficientCredits ? 'text-rose-500' : ''
                }`}
                style={insufficientCredits ? undefined : { color: 'var(--accent)' }}
              >
                {currentBalance} cr ({activeLearnerBookings.length}/
                {MAX_ACTIVE_BOOKINGS})
              </p>
            </div>
          </div>

          {(isSelfOffer || insufficientCredits || reachedLimit) && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-800 dark:text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                {isSelfOffer && (
                  <p>You own this offer and cannot book yourself.</p>
                )}
                {!isSelfOffer && reachedLimit && (
                  <p>
                    You already have {MAX_ACTIVE_BOOKINGS} active bookings. Cancel or
                    complete one before booking another.
                  </p>
                )}
                {!isSelfOffer && !reachedLimit && insufficientCredits && (
                  <p>
                    Insufficient credits: this session costs {offer.creditCost} credits,
                    but you have {currentBalance}.
                  </p>
                )}
              </div>
            </div>
          )}

          <div>
            <label
              className="block text-sm font-bold mb-2"
              style={{ color: 'var(--text-primary)' }}
            >
              Select an available time slot
            </label>

            {availableSlots.length === 0 ? (
              <div
                className="rounded-2xl border p-4 text-sm"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                No available future time slots remain for this offer.
              </div>
            ) : (
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {availableSlots.map((slot) => {
                  const overlap = activeLearnerBookings.find((b) =>
                    checkTimeOverlap(
                      slot.startTime,
                      slot.endTime,
                      b.startTime,
                      b.endTime
                    )
                  );
                  const isSelected = selectedSlotId === slot.id;
                  return (
                    <motion.label
                      key={slot.id}
                      whileTap={{ scale: 0.99 }}
                      className="relative flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-sm transition-colors duration-200 cursor-pointer"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--accent-soft)'
                          : 'var(--bg-elevated)',
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="slotId"
                          value={slot.id}
                          checked={isSelected}
                          onChange={() => {
                            playSound('click');
                            setSelectedSlotId(slot.id);
                            setError(null);
                          }}
                          className="h-4 w-4 accent-emerald-400"
                        />
                        <div>
                          <p
                            className="font-semibold flex items-center gap-1.5"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            <Calendar className="h-3.5 w-3.5 opacity-70" />
                            {formatDateTime(slot.startTime)} –{' '}
                            {formatTimeOnly(slot.endTime)}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {formatRelativeTiming(slot.startTime)}
                          </p>
                        </div>
                      </div>
                      {overlap && (
                        <span className="shrink-0 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-500 dark:text-rose-300">
                          Overlaps {overlap.id}
                        </span>
                      )}
                    </motion.label>
                  );
                })}
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-600 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Full refund if cancelled ≥ 2h before start.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={availableSlots.length === 0}
                className="rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </form>
      )}
    </AnimatedModal>
  );
};
