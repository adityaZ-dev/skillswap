import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  X,
} from 'lucide-react';
import {
  MAX_ACTIVE_BOOKINGS,
  checkTimeOverlap,
  getAvailableSlots,
} from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { SkillOffer } from '../types/domain';
import { formatDateTime, formatRelativeTiming, formatTimeOnly } from '../utils/format';

interface BookingModalProps {
  offer: SkillOffer;
  onClose: () => void;
  onGoToSessions: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  onClose,
  onGoToSessions,
}) => {
  const { state, currentMember, currentBalance, book } = useSkillSwap();

  const mentor = useMemo(
    () => state.members.find((m) => m.id === offer.mentorId),
    [state.members, offer.mentorId]
  );

  const availableSlots = useMemo(
    () => getAvailableSlots(state, offer.id, new Date()),
    [state, offer.id]
  );

  const activeLearnerBookings = useMemo(
    () =>
      state.bookings.filter(
        (b) => b.learnerId === currentMember.id && b.status === 'Booked'
      ),
    [state.bookings, currentMember.id]
  );

  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    () => availableSlots[0]?.id ?? ''
  );
  const [error, setError] = useState<string | null>(null);
  const [bookedId, setBookedId] = useState<string | null>(null);

  const isSelfOffer = offer.mentorId === currentMember.id;
  const insufficientCredits = currentBalance < offer.creditCost;
  const reachedLimit = activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedSlotId) {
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
              {offer.category} • {offer.level}
            </span>
            <h2
              id="booking-modal-title"
              className="mt-1.5 text-lg font-bold text-slate-900"
            >
              {offer.title}
            </h2>
            <p className="text-sm text-slate-600">
              Mentor: <span className="font-medium text-slate-900">{mentor?.name}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {bookedId ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-emerald-900">
                  Session Confirmed ({bookedId})
                </h3>
                <p className="mt-1 text-sm text-emerald-800">
                  {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'} deducted
                  from {currentMember.name}&apos;s wallet. Remaining balance:{' '}
                  <span className="font-semibold">{currentBalance} credits</span>.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Back to Marketplace
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToSessions();
                }}
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 cursor-pointer"
              >
                View in My Sessions
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="p-6 space-y-5">
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <div>
                <p className="text-xs text-slate-500">Session Cost</p>
                <p className="mt-0.5 flex items-center gap-1 font-semibold text-slate-900">
                  <Coins className="h-4 w-4 text-teal-700" />
                  {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Duration</p>
                <p className="mt-0.5 flex items-center gap-1 font-semibold text-slate-900">
                  <Clock className="h-4 w-4 text-slate-500" />
                  {offer.duration} min
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Your Wallet</p>
                <p
                  className={`mt-0.5 font-semibold ${
                    insufficientCredits ? 'text-rose-700' : 'text-teal-800'
                  }`}
                >
                  {currentBalance} credits ({activeLearnerBookings.length}/{MAX_ACTIVE_BOOKINGS}{' '}
                  active)
                </p>
              </div>
            </div>

            {/* Pre-check advisories */}
            {(isSelfOffer || insufficientCredits || reachedLimit) && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  {isSelfOffer && <p>You own this offer and cannot book yourself.</p>}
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

            {/* Slot selection */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Select an available time slot
              </label>

              {availableSlots.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  No available future time slots remain for this offer.
                </div>
              ) : (
                <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                  {availableSlots.map((slot) => {
                    const overlap = activeLearnerBookings.find((b) =>
                      checkTimeOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime)
                    );
                    const isSelected = selectedSlotId === slot.id;
                    return (
                      <label
                        key={slot.id}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-sm transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-teal-700 bg-teal-50/70'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="slotId"
                            value={slot.id}
                            checked={isSelected}
                            onChange={() => {
                              setSelectedSlotId(slot.id);
                              setError(null);
                            }}
                            className="h-4 w-4 text-teal-700 focus:ring-teal-600"
                          />
                          <div>
                            <p className="font-medium text-slate-900 flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-slate-500" />
                              {formatDateTime(slot.startTime)} – {formatTimeOnly(slot.endTime)}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatRelativeTiming(slot.startTime)}
                            </p>
                          </div>
                        </div>
                        {overlap && (
                          <span className="shrink-0 rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 border border-rose-200">
                            Overlaps {overlap.id}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-500">
                Full refund if cancelled ≥ 2h before start.
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={availableSlots.length === 0}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
