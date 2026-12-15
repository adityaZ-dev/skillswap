import {
  AppState,
  Booking,
  LedgerEntry,
  OperationResult,
  Rating,
  SessionDuration,
  SkillLevel,
  SkillOffer,
  TimeSlot,
} from '../types/domain';

export const INITIAL_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export const SKILL_CATEGORIES = [
  'Programming',
  'Design',
  'Data & AI',
  'Languages',
  'Music',
  'Career & Writing',
] as const;

export const SKILL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function calculateBalance(state: AppState, memberId: string): number {
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.signedAmount, 0);
  return INITIAL_CREDITS + ledgerSum;
}

export function checkTimeOverlap(
  startA: string | Date,
  endA: string | Date,
  startB: string | Date,
  endB: string | Date
): boolean {
  const aStart = new Date(startA).getTime();
  const aEnd = new Date(endA).getTime();
  const bStart = new Date(startB).getTime();
  const bEnd = new Date(endB).getTime();
  if ([aStart, aEnd, bStart, bEnd].some(Number.isNaN)) {
    return false;
  }
  return aStart < bEnd && bStart < aEnd;
}

export function getAvailableSlots(
  state: AppState,
  offerId: string,
  now: Date = new Date()
): TimeSlot[] {
  const nowMs = now.getTime();
  return state.slots
    .filter(
      (slot) =>
        slot.offerId === offerId &&
        slot.occupiedByBookingId === null &&
        new Date(slot.startTime).getTime() > nowMs
    )
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function calculateRefund(
  creditCost: number,
  startTime: string | Date,
  now: Date = new Date()
): number {
  const msUntilStart = new Date(startTime).getTime() - now.getTime();
  if (msUntilStart >= TWO_HOURS_MS) {
    return creditCost;
  }
  return Math.floor(creditCost * 0.5);
}

export function getOfferStats(state: AppState, offerId: string, now: Date = new Date()) {
  const offerSlots = state.slots.filter((s) => s.offerId === offerId);
  const availableSlots = getAvailableSlots(state, offerId, now);
  const offerRatings = state.ratings.filter((r) => r.offerId === offerId);
  const ratingCount = offerRatings.length;
  const averageRating =
    ratingCount > 0
      ? Number(
          (offerRatings.reduce((sum, r) => sum + r.score, 0) / ratingCount).toFixed(1)
        )
      : null;

  return {
    averageRating,
    ratingCount,
    openSlotCount: availableSlots.length,
    totalSlotCount: offerSlots.length,
    isFullyBooked: availableSlots.length === 0,
  };
}

export interface MarketplaceQuery {
  search: string;
  category: string;
  level: string;
  sortBy: 'rating-desc' | 'cost-asc' | 'cost-desc';
  now?: Date;
}

export function filterAndSortOffers(state: AppState, query: MarketplaceQuery): SkillOffer[] {
  const now = query.now ?? new Date();
  const term = query.search.trim().toLowerCase();
  const mentorById = new Map(state.members.map((m) => [m.id, m.name]));

  const filtered = state.offers.filter((offer) => {
    const mentorName = (mentorById.get(offer.mentorId) ?? '').toLowerCase();
    const matchesSearch =
      term === '' ||
      offer.title.toLowerCase().includes(term) ||
      mentorName.includes(term);

    const matchesCategory =
      query.category === 'All' || offer.category === query.category;

    const matchesLevel = query.level === 'All' || offer.level === query.level;

    return matchesSearch && matchesCategory && matchesLevel;
  });

  const statsCache = new Map(
    filtered.map((o) => [o.id, getOfferStats(state, o.id, now)])
  );

  return [...filtered].sort((a, b) => {
    if (query.sortBy === 'cost-asc') {
      if (a.creditCost !== b.creditCost) return a.creditCost - b.creditCost;
      return (statsCache.get(b.id)?.averageRating ?? 0) - (statsCache.get(a.id)?.averageRating ?? 0);
    }
    if (query.sortBy === 'cost-desc') {
      if (a.creditCost !== b.creditCost) return b.creditCost - a.creditCost;
      return (statsCache.get(b.id)?.averageRating ?? 0) - (statsCache.get(a.id)?.averageRating ?? 0);
    }
    // rating-desc
    const ratingA = statsCache.get(a.id)?.averageRating ?? -1;
    const ratingB = statsCache.get(b.id)?.averageRating ?? -1;
    if (ratingB !== ratingA) return ratingB - ratingA;
    return a.creditCost - b.creditCost;
  });
}

export function validateWalletReconciliation(state: AppState): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  for (const member of state.members) {
    const balance = calculateBalance(state, member.id);
    if (balance < 0) {
      errors.push(`Negative balance (${balance}) for member ${member.name}`);
    }
  }

  // Check for duplicate ledger transactions per (bookingId, type)
  const seenLedgerKeys = new Set<string>();
  for (const entry of state.ledger) {
    const key = `${entry.bookingId}:${entry.type}`;
    if (seenLedgerKeys.has(key)) {
      errors.push(`Duplicate ${entry.type} ledger entry for booking ${entry.bookingId}`);
    }
    seenLedgerKeys.add(key);
  }

  // Check global credit conservation
  const totalMemberBalances = state.members.reduce(
    (sum, m) => sum + calculateBalance(state, m.id),
    0
  );
  const totalHeld = Object.values(state.heldCreditsByBooking).reduce((a, b) => a + b, 0);
  const totalRetained = state.bookings.reduce(
    (sum, b) => sum + b.retainedForfeitedCredits,
    0
  );
  const expectedTotal = state.members.length * INITIAL_CREDITS;
  if (totalMemberBalances + totalHeld + totalRetained !== expectedTotal) {
    errors.push(
      `Credit conservation mismatch: balances(${totalMemberBalances}) + held(${totalHeld}) + retained(${totalRetained}) !== expected(${expectedTotal})`
    );
  }

  return { valid: errors.length === 0, errors };
}

export function bookSession(
  state: AppState,
  params: {
    learnerId: string;
    offerId: string;
    slotId: string;
    now?: Date;
  }
): OperationResult<{ booking: Booking }> {
  const now = params.now ?? new Date();
  const learner = state.members.find((m) => m.id === params.learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected learner account was not found.' };
  }

  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer no longer exists.' };
  }

  if (offer.mentorId === learner.id) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  const slot = state.slots.find(
    (s) => s.id === params.slotId && s.offerId === offer.id
  );
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found for this offer.' };
  }

  if (slot.occupiedByBookingId !== null) {
    return { ok: false, error: 'This time slot is already occupied.' };
  }

  if (new Date(slot.startTime).getTime() <= now.getTime()) {
    return { ok: false, error: 'This time slot is in the past and cannot be booked.' };
  }

  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learner.id && b.status === 'Booked'
  );

  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active bookings.`,
    };
  }

  const overlapBooking = activeLearnerBookings.find((b) =>
    checkTimeOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime)
  );
  if (overlapBooking) {
    return {
      ok: false,
      error: `This slot overlaps your active booking "${overlapBooking.skillTitle}" (${overlapBooking.id}).`,
    };
  }

  const balance = calculateBalance(state, learner.id);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits: need ${offer.creditCost} credits, but your balance is ${balance}.`,
    };
  }

  const bookingId = `SS-${state.nextBookingSeq}`;
  if (state.bookings.some((b) => b.id === bookingId)) {
    return { ok: false, error: 'Booking sequence conflict detected. Please retry.' };
  }

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: learner.id,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    endTime: slot.endTime,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: now.toISOString(),
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    retainedForfeitedCredits: 0,
  };

  const newLedgerEntry: LedgerEntry = {
    id: `led-${bookingId}-book`,
    memberId: learner.id,
    bookingId,
    type: 'Booking',
    signedAmount: -offer.creditCost,
    date: now.toISOString(),
    description: `Booked "${offer.title}"`,
  };

  const nextState: AppState = {
    ...state,
    bookings: [newBooking, ...state.bookings],
    ledger: [newLedgerEntry, ...state.ledger],
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, occupiedByBookingId: bookingId } : s
    ),
    nextBookingSeq: state.nextBookingSeq + 1,
    heldCreditsByBooking: {
      ...state.heldCreditsByBooking,
      [bookingId]: offer.creditCost,
    },
  };

  const reconciliation = validateWalletReconciliation(nextState);
  if (!reconciliation.valid) {
    return { ok: false, error: reconciliation.errors[0] };
  }

  return {
    ok: true,
    state: nextState,
    booking: newBooking,
    message: `Session booked (${bookingId}). ${offer.creditCost} credit${
      offer.creditCost === 1 ? '' : 's'
    } deducted.`,
  };
}

export function cancelSession(
  state: AppState,
  params: {
    bookingId: string;
    learnerId: string;
    now?: Date;
  }
): OperationResult<{ refund: number; booking: Booking }> {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== params.learnerId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot cancel a session with status "${booking.status}".`,
    };
  }

  const alreadyRefunded = state.ledger.some(
    (entry) => entry.bookingId === booking.id && entry.type === 'Refund'
  );
  if (alreadyRefunded) {
    return { ok: false, error: 'Refund has already been processed for this booking.' };
  }

  const refund = calculateRefund(booking.creditCost, booking.startTime, now);
  const forfeited = booking.creditCost - refund;

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now.toISOString(),
    refundAmount: refund,
    retainedForfeitedCredits: forfeited,
  };

  const refundEntry: LedgerEntry = {
    id: `led-${booking.id}-refund`,
    memberId: booking.learnerId,
    bookingId: booking.id,
    type: 'Refund',
    signedAmount: refund,
    date: now.toISOString(),
    description:
      refund === booking.creditCost
        ? `Full refund for "${booking.skillTitle}"`
        : `Late cancellation refund (${refund}/${booking.creditCost}) for "${booking.skillTitle}"`,
  };

  const nextHeld = { ...state.heldCreditsByBooking };
  delete nextHeld[booking.id];

  const nextState: AppState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [refundEntry, ...state.ledger],
    slots: state.slots.map((s) =>
      s.id === booking.slotId ? { ...s, occupiedByBookingId: null } : s
    ),
    heldCreditsByBooking: nextHeld,
  };

  const reconciliation = validateWalletReconciliation(nextState);
  if (!reconciliation.valid) {
    return { ok: false, error: reconciliation.errors[0] };
  }

  return {
    ok: true,
    state: nextState,
    refund,
    booking: updatedBooking,
    message: `Session ${booking.id} cancelled. ${refund} credit${
      refund === 1 ? '' : 's'
    } refunded.`,
  };
}

export function completeSession(
  state: AppState,
  params: {
    bookingId: string;
    mentorId: string;
    now?: Date;
  }
): OperationResult<{ booking: Booking }> {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.mentorId !== params.mentorId) {
    return { ok: false, error: 'Only the mentor who owns this offer can complete it.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot complete a session with status "${booking.status}".`,
    };
  }

  if (now.getTime() <= new Date(booking.startTime).getTime()) {
    return {
      ok: false,
      error: 'Sessions can only be marked complete after their scheduled start time.',
    };
  }

  const alreadyCredited = state.ledger.some(
    (entry) => entry.bookingId === booking.id && entry.type === 'Earning'
  );
  if (alreadyCredited) {
    return { ok: false, error: 'Earnings have already been credited for this session.' };
  }

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now.toISOString(),
  };

  const earningEntry: LedgerEntry = {
    id: `led-${booking.id}-earn`,
    memberId: booking.mentorId,
    bookingId: booking.id,
    type: 'Earning',
    signedAmount: booking.creditCost,
    date: now.toISOString(),
    description: `Earned from teaching "${booking.skillTitle}"`,
  };

  const nextHeld = { ...state.heldCreditsByBooking };
  delete nextHeld[booking.id];

  const nextState: AppState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [earningEntry, ...state.ledger],
    heldCreditsByBooking: nextHeld,
  };

  const reconciliation = validateWalletReconciliation(nextState);
  if (!reconciliation.valid) {
    return { ok: false, error: reconciliation.errors[0] };
  }

  return {
    ok: true,
    state: nextState,
    booking: updatedBooking,
    message: `Session ${booking.id} completed. +${booking.creditCost} credit${
      booking.creditCost === 1 ? '' : 's'
    } earned.`,
  };
}

export function submitRating(
  state: AppState,
  params: {
    bookingId: string;
    learnerId: string;
    score: number;
    comment?: string;
    now?: Date;
  }
): OperationResult<{ rating: Rating }> {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== params.learnerId) {
    return { ok: false, error: 'Only the learner who attended this session can rate it.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be rated.' };
  }

  if (!Number.isInteger(params.score) || params.score < 1 || params.score > 5) {
    return { ok: false, error: 'Rating must be a whole number between 1 and 5.' };
  }

  if (state.ratings.some((r) => r.bookingId === booking.id)) {
    return { ok: false, error: 'You have already rated this session.' };
  }

  const newRating: Rating = {
    id: `rat-${booking.id}`,
    bookingId: booking.id,
    offerId: booking.offerId,
    learnerId: booking.learnerId,
    mentorId: booking.mentorId,
    score: params.score,
    comment: params.comment?.trim() || undefined,
    createdAt: now.toISOString(),
  };

  return {
    ok: true,
    state: {
      ...state,
      ratings: [newRating, ...state.ratings],
    },
    rating: newRating,
    message: `Rated "${booking.skillTitle}" ${params.score}/5. Thank you for the feedback!`,
  };
}

export function createOffer(
  state: AppState,
  params: {
    mentorId: string;
    title: string;
    category: string;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    description: string;
    slotStartTimes: string[];
    now?: Date;
  }
): OperationResult<{ offer: SkillOffer; slots: TimeSlot[] }> {
  const now = params.now ?? new Date();
  const mentor = state.members.find((m) => m.id === params.mentorId);
  if (!mentor) {
    return { ok: false, error: 'Selected mentor account was not found.' };
  }

  const title = params.title.trim();
  if (title.length < 3) {
    return { ok: false, error: 'Skill title must be at least 3 characters.' };
  }

  const category = params.category.trim();
  if (!category) {
    return { ok: false, error: 'Please select a category.' };
  }

  if (!SKILL_LEVELS.includes(params.level)) {
    return { ok: false, error: 'Invalid skill level selected.' };
  }

  if (params.duration !== 30 && params.duration !== 60) {
    return { ok: false, error: 'Session duration must be 30 or 60 minutes.' };
  }

  if (!Number.isInteger(params.creditCost) || params.creditCost < 1 || params.creditCost > 5) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.' };
  }

  if (!params.slotStartTimes || params.slotStartTimes.length === 0) {
    return { ok: false, error: 'Add at least one valid future time slot.' };
  }

  const parsedSlots: { startMs: number; endMs: number }[] = [];
  for (const rawStart of params.slotStartTimes) {
    const startMs = new Date(rawStart).getTime();
    if (Number.isNaN(startMs)) {
      return { ok: false, error: 'One or more time slots have an invalid date/time.' };
    }
    if (startMs <= now.getTime()) {
      return { ok: false, error: 'All time slots must be scheduled in the future.' };
    }
    const endMs = startMs + params.duration * 60 * 1000;
    const overlapsInternal = parsedSlots.some(
      (existing) => startMs < existing.endMs && existing.startMs < endMs
    );
    if (overlapsInternal) {
      return { ok: false, error: 'Offer time slots cannot overlap each other.' };
    }
    parsedSlots.push({ startMs, endMs });
  }

  const offerId = `off-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const newOffer: SkillOffer = {
    id: offerId,
    mentorId: mentor.id,
    title,
    category,
    level: params.level,
    duration: params.duration,
    creditCost: params.creditCost,
    description:
      params.description.trim() ||
      `Peer-led ${params.duration}-minute ${params.level.toLowerCase()} session on ${title}.`,
    createdAt: now.toISOString(),
  };

  const newSlots: TimeSlot[] = parsedSlots
    .sort((a, b) => a.startMs - b.startMs)
    .map((s, idx) => ({
      id: `slot-${offerId}-${idx + 1}`,
      offerId,
      startTime: new Date(s.startMs).toISOString(),
      endTime: new Date(s.endMs).toISOString(),
      occupiedByBookingId: null,
    }));

  return {
    ok: true,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
      slots: [...state.slots, ...newSlots],
    },
    offer: newOffer,
    slots: newSlots,
    message: `Offer "${title}" published with ${newSlots.length} open slot${
      newSlots.length === 1 ? '' : 's'
    }.`,
  };
}
