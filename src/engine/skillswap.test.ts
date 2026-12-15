import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seed';
import {
  bookSession,
  calculateBalance,
  calculateRefund,
  cancelSession,
  checkTimeOverlap,
  completeSession,
  createOffer,
  filterAndSortOffers,
  getAvailableSlots,
  getOfferStats,
  submitRating,
  validateWalletReconciliation,
} from './skillswap';

const FIXED_NOW = new Date('2026-12-15T10:00:00.000Z');
const HOUR_MS = 60 * 60 * 1000;

function hoursFromNow(h: number): string {
  return new Date(FIXED_NOW.getTime() + h * HOUR_MS).toISOString();
}

describe('SkillSwap Engine & Acceptance Tests', () => {
  it('initializes at least 12 offers and reconciles all seed member wallets', () => {
    const state = createSeedState(FIXED_NOW);
    expect(state.offers.length).toBeGreaterThanOrEqual(12);
    expect(calculateBalance(state, 'mem-aarav')).toBe(10);
    expect(calculateBalance(state, 'mem-rohan')).toBe(4);
    const check = validateWalletReconciliation(state);
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
  });

  it('books a 3-credit session with 10 credits -> balance becomes 7 and ledger entry created', () => {
    const state = createSeedState(FIXED_NOW);
    // off-6 is Kabir's 3-credit Python Data Pipelines; slot-6-3 is open (+36h)
    const kabirBalanceBefore = calculateBalance(state, 'mem-kabir');
    const res = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: 'off-6',
      slotId: 'slot-6-3',
      now: FIXED_NOW,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.booking.status).toBe('Booked');
    expect(res.booking.id).toBe('SS-1013');
    expect(calculateBalance(res.state, 'mem-aarav')).toBe(7);
    // Mentor must not receive credits at booking time
    expect(calculateBalance(res.state, 'mem-kabir')).toBe(kabirBalanceBefore);
    const ledgerEntry = res.state.ledger.find(
      (e) => e.bookingId === res.booking.id && e.type === 'Booking'
    );
    expect(ledgerEntry?.signedAmount).toBe(-3);
    expect(validateWalletReconciliation(res.state).valid).toBe(true);
  });

  it('blocks booking a 5-credit session with 4 credits without modifying state', () => {
    const state = createSeedState(FIXED_NOW);
    // mem-rohan has 4 credits and 2 active bookings; off-8 costs 5 credits
    expect(calculateBalance(state, 'mem-rohan')).toBe(4);
    const res = bookSession(state, {
      learnerId: 'mem-rohan',
      offerId: 'off-8',
      slotId: 'slot-8-1',
      now: FIXED_NOW,
    });

    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toMatch(/insufficient credits/i);
    expect(calculateBalance(state, 'mem-rohan')).toBe(4);
  });

  it('blocks self-booking own offer', () => {
    const state = createSeedState(FIXED_NOW);
    const res = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: 'off-1',
      slotId: 'slot-1-2',
      now: FIXED_NOW,
    });

    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toMatch(/own skill offer/i);
  });

  it('blocks booking an occupied slot and detects Fully Booked offers', () => {
    const state = createSeedState(FIXED_NOW);
    // off-7 has 1 slot (slot-7-1) occupied by SS-1006
    const stats = getOfferStats(state, 'off-7', FIXED_NOW);
    expect(stats.isFullyBooked).toBe(true);
    expect(stats.openSlotCount).toBe(0);
    expect(getAvailableSlots(state, 'off-7', FIXED_NOW)).toHaveLength(0);

    const res = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: 'off-7',
      slotId: 'slot-7-1',
      now: FIXED_NOW,
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toMatch(/already occupied/i);
  });

  it('blocks booking a past slot', () => {
    const state = createSeedState(FIXED_NOW);
    // Make a past unoccupied slot on off-10
    const modified = {
      ...state,
      slots: [
        ...state.slots,
        {
          id: 'slot-past-test',
          offerId: 'off-10',
          startTime: hoursFromNow(-3),
          endTime: hoursFromNow(-2.5),
          occupiedByBookingId: null,
        },
      ],
    };

    expect(
      getAvailableSlots(modified, 'off-10', FIXED_NOW).some(
        (s) => s.id === 'slot-past-test'
      )
    ).toBe(false);

    const res = bookSession(modified, {
      learnerId: 'mem-aarav',
      offerId: 'off-10',
      slotId: 'slot-past-test',
      now: FIXED_NOW,
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toMatch(/past/i);
  });

  it('blocks attempting a fourth active booking', () => {
    let state = createSeedState(FIXED_NOW);
    // Aarav books 3 inexpensive non-overlapping sessions
    const r1 = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: 'off-4',
      slotId: 'slot-4-1',
      now: FIXED_NOW,
    });
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    state = r1.state;

    const r2 = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: 'off-10',
      slotId: 'slot-10-1',
      now: FIXED_NOW,
    });
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    state = r2.state;

    const r3 = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: 'off-5',
      slotId: 'slot-5-2',
      now: FIXED_NOW,
    });
    expect(r3.ok).toBe(true);
    if (!r3.ok) return;
    state = r3.state;

    // 4th active booking must be blocked
    const r4 = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: 'off-11',
      slotId: 'slot-11-2',
      now: FIXED_NOW,
    });
    expect(r4.ok).toBe(false);
    if (!r4.ok) {
      expect(r4.error).toMatch(/3 active bookings/i);
    }
  });

  it('blocks overlapping sessions while allowing back-to-back sessions', () => {
    expect(
      checkTimeOverlap(
        hoursFromNow(10),
        hoursFromNow(11),
        hoursFromNow(10.5),
        hoursFromNow(11.5)
      )
    ).toBe(true);
    // Back-to-back: 10:00-11:00 and 11:00-12:00
    expect(
      checkTimeOverlap(
        hoursFromNow(10),
        hoursFromNow(11),
        hoursFromNow(11),
        hoursFromNow(12)
      )
    ).toBe(false);

    let state = createSeedState(FIXED_NOW);
    // Create two offers with overlapping and back-to-back slots
    const createdA = createOffer(state, {
      mentorId: 'mem-priya',
      title: 'Overlap Test Offer A',
      category: 'Design',
      level: 'Beginner',
      duration: 60,
      creditCost: 1,
      description: 'Test',
      slotStartTimes: [hoursFromNow(20)],
      now: FIXED_NOW,
    });
    expect(createdA.ok).toBe(true);
    if (!createdA.ok) return;
    state = createdA.state;

    const createdB = createOffer(state, {
      mentorId: 'mem-kabir',
      title: 'Overlap Test Offer B',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 1,
      description: 'Test',
      slotStartTimes: [hoursFromNow(20.5)],
      now: FIXED_NOW,
    });
    expect(createdB.ok).toBe(true);
    if (!createdB.ok) return;
    state = createdB.state;

    const createdC = createOffer(state, {
      mentorId: 'mem-maya',
      title: 'Back-to-Back Test Offer C',
      category: 'Languages',
      level: 'Beginner',
      duration: 60,
      creditCost: 1,
      description: 'Test',
      slotStartTimes: [hoursFromNow(21)],
      now: FIXED_NOW,
    });
    expect(createdC.ok).toBe(true);
    if (!createdC.ok) return;
    state = createdC.state;

    const bookA = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: createdA.offer.id,
      slotId: createdA.slots[0].id,
      now: FIXED_NOW,
    });
    expect(bookA.ok).toBe(true);
    if (!bookA.ok) return;
    state = bookA.state;

    // Overlapping slot (+20.5h) must be blocked
    const bookOverlap = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: createdB.offer.id,
      slotId: createdB.slots[0].id,
      now: FIXED_NOW,
    });
    expect(bookOverlap.ok).toBe(false);
    if (!bookOverlap.ok) {
      expect(bookOverlap.error).toMatch(/overlaps/i);
    }

    // Back-to-back slot (+21h) must be allowed
    const bookBackToBack = bookSession(state, {
      learnerId: 'mem-aarav',
      offerId: createdC.offer.id,
      slotId: createdC.slots[0].id,
      now: FIXED_NOW,
    });
    expect(bookBackToBack.ok).toBe(true);
  });

  it('handles refunds accurately: 5h full, exact 2h full, 1h 50% rounded down, and 1-credit late 0 refund', () => {
    // Boundary unit checks
    expect(calculateRefund(3, hoursFromNow(5), FIXED_NOW)).toBe(3);
    expect(calculateRefund(3, hoursFromNow(2), FIXED_NOW)).toBe(3);
    expect(calculateRefund(3, hoursFromNow(1), FIXED_NOW)).toBe(1);
    expect(calculateRefund(1, hoursFromNow(1), FIXED_NOW)).toBe(0);

    // 5+ hours before start: Maya's SS-1004 (+6h, 3 credits)
    let state = createSeedState(FIXED_NOW);
    const mayaBefore = calculateBalance(state, 'mem-maya');
    const cancelFull = cancelSession(state, {
      bookingId: 'SS-1004',
      learnerId: 'mem-maya',
      now: FIXED_NOW,
    });
    expect(cancelFull.ok).toBe(true);
    if (!cancelFull.ok) return;
    expect(cancelFull.refund).toBe(3);
    expect(calculateBalance(cancelFull.state, 'mem-maya')).toBe(mayaBefore + 3);
    // Slot reopens
    const reopenedSlot = cancelFull.state.slots.find((s) => s.id === 'slot-6-2');
    expect(reopenedSlot?.occupiedByBookingId).toBeNull();
    expect(validateWalletReconciliation(cancelFull.state).valid).toBe(true);

    // 1 hour before start: Kabir's SS-1002 (+1h, 3 credits) -> refund 1
    state = cancelFull.state;
    const kabirBefore = calculateBalance(state, 'mem-kabir');
    const cancelLate = cancelSession(state, {
      bookingId: 'SS-1002',
      learnerId: 'mem-kabir',
      now: FIXED_NOW,
    });
    expect(cancelLate.ok).toBe(true);
    if (!cancelLate.ok) return;
    expect(cancelLate.refund).toBe(1);
    expect(cancelLate.booking.retainedForfeitedCredits).toBe(2);
    expect(calculateBalance(cancelLate.state, 'mem-kabir')).toBe(kabirBefore + 1);
    expect(validateWalletReconciliation(cancelLate.state).valid).toBe(true);

    // 1-credit session cancelled <2h before start -> 0 refund
    const createOneCr = createOffer(state, {
      mentorId: 'mem-priya',
      title: 'Quick 1-Credit Review',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description: 'Quick review',
      slotStartTimes: [hoursFromNow(1)],
      now: FIXED_NOW,
    });
    expect(createOneCr.ok).toBe(true);
    if (!createOneCr.ok) return;
    const bookedOne = bookSession(createOneCr.state, {
      learnerId: 'mem-aarav',
      offerId: createOneCr.offer.id,
      slotId: createOneCr.slots[0].id,
      now: FIXED_NOW,
    });
    expect(bookedOne.ok).toBe(true);
    if (!bookedOne.ok) return;
    const cancelOne = cancelSession(bookedOne.state, {
      bookingId: bookedOne.booking.id,
      learnerId: 'mem-aarav',
      now: FIXED_NOW,
    });
    expect(cancelOne.ok).toBe(true);
    if (!cancelOne.ok) return;
    expect(cancelOne.refund).toBe(0);
    expect(cancelOne.booking.retainedForfeitedCredits).toBe(1);
    expect(calculateBalance(cancelOne.state, 'mem-aarav')).toBe(9);
    expect(validateWalletReconciliation(cancelOne.state).valid).toBe(true);
  });

  it('keeps released past slots unavailable and blocks cancelling Completed/Cancelled sessions', () => {
    const state = createSeedState(FIXED_NOW);

    // Cancelling SS-1001 (start was -2h) releases slot-1-1, which must remain unavailable
    const cancelPast = cancelSession(state, {
      bookingId: 'SS-1001',
      learnerId: 'mem-kabir',
      now: FIXED_NOW,
    });
    expect(cancelPast.ok).toBe(true);
    if (!cancelPast.ok) return;
    expect(
      getAvailableSlots(cancelPast.state, 'off-1', FIXED_NOW).some(
        (s) => s.id === 'slot-1-1'
      )
    ).toBe(false);

    // Cancelling a Completed session (SS-1003) -> Blocked
    const cancelCompleted = cancelSession(state, {
      bookingId: 'SS-1003',
      learnerId: 'mem-priya',
      now: FIXED_NOW,
    });
    expect(cancelCompleted.ok).toBe(false);

    // Cancelling an already Cancelled session (SS-1009) -> Blocked
    const cancelTwice = cancelSession(state, {
      bookingId: 'SS-1009',
      learnerId: 'mem-maya',
      now: FIXED_NOW,
    });
    expect(cancelTwice.ok).toBe(false);
  });

  it('enforces completion rules: rejects premature/cancelled/duplicate, credits mentor after start', () => {
    const state = createSeedState(FIXED_NOW);

    // Premature completion: SS-1005 starts at +26h
    const premature = completeSession(state, {
      bookingId: 'SS-1005',
      mentorId: 'mem-aarav',
      now: FIXED_NOW,
    });
    expect(premature.ok).toBe(false);
    if (!premature.ok) {
      expect(premature.error).toMatch(/after their scheduled start time/i);
    }

    // Valid completion after start: SS-1001 started at -2h (Aarav is mentor, 3 credits)
    const aaravBefore = calculateBalance(state, 'mem-aarav');
    const completed = completeSession(state, {
      bookingId: 'SS-1001',
      mentorId: 'mem-aarav',
      now: FIXED_NOW,
    });
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;
    expect(completed.booking.status).toBe('Completed');
    expect(calculateBalance(completed.state, 'mem-aarav')).toBe(aaravBefore + 3);
    expect(
      completed.state.ledger.some(
        (e) =>
          e.bookingId === 'SS-1001' &&
          e.type === 'Earning' &&
          e.signedAmount === 3
      )
    ).toBe(true);
    expect(validateWalletReconciliation(completed.state).valid).toBe(true);

    // Repeated completion -> Blocked
    const repeat = completeSession(completed.state, {
      bookingId: 'SS-1001',
      mentorId: 'mem-aarav',
      now: FIXED_NOW,
    });
    expect(repeat.ok).toBe(false);

    // Completion of Cancelled session (SS-1009) -> Blocked
    const cancelledComp = completeSession(state, {
      bookingId: 'SS-1009',
      mentorId: 'mem-rohan',
      now: FIXED_NOW,
    });
    expect(cancelledComp.ok).toBe(false);
  });

  it('handles ratings: allows once on Completed, updates average, rejects duplicates and non-completed', () => {
    const state = createSeedState(FIXED_NOW);

    // Rate non-completed (Booked) session -> Blocked
    const rateBooked = submitRating(state, {
      bookingId: 'SS-1001',
      learnerId: 'mem-kabir',
      score: 5,
      now: FIXED_NOW,
    });
    expect(rateBooked.ok).toBe(false);

    // Rate Completed unrated session SS-1007 (off-9)
    const rateFirst = submitRating(state, {
      bookingId: 'SS-1007',
      learnerId: 'mem-priya',
      score: 4,
      comment: 'Very helpful!',
      now: FIXED_NOW,
    });
    expect(rateFirst.ok).toBe(true);
    if (!rateFirst.ok) return;
    expect(getOfferStats(rateFirst.state, 'off-9', FIXED_NOW).averageRating).toBe(4);

    // Duplicate rating on same session -> Blocked
    const rateSecond = submitRating(rateFirst.state, {
      bookingId: 'SS-1007',
      learnerId: 'mem-priya',
      score: 5,
      now: FIXED_NOW,
    });
    expect(rateSecond.ok).toBe(false);
    if (!rateSecond.ok) {
      expect(rateSecond.error).toMatch(/already rated/i);
    }
  });

  it('validates offer creation and rejects missing time slots', () => {
    const state = createSeedState(FIXED_NOW);

    const noSlot = createOffer(state, {
      mentorId: 'mem-aarav',
      title: 'GraphQL Basics',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description: 'Intro to schemas',
      slotStartTimes: [],
      now: FIXED_NOW,
    });
    expect(noSlot.ok).toBe(false);

    const validOffer = createOffer(state, {
      mentorId: 'mem-aarav',
      title: 'GraphQL Basics',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description: 'Intro to schemas',
      slotStartTimes: [hoursFromNow(15), hoursFromNow(30)],
      now: FIXED_NOW,
    });
    expect(validOffer.ok).toBe(true);
    if (!validOffer.ok) return;
    expect(validOffer.state.offers.some((o) => o.id === validOffer.offer.id)).toBe(true);
    expect(getOfferStats(validOffer.state, validOffer.offer.id, FIXED_NOW).openSlotCount).toBe(2);
  });

  it('combines search (title/mentor), category filter, level filter, and sorting', () => {
    const state = createSeedState(FIXED_NOW);

    // Search by mentor name "Kabir" + Category "Data & AI" + Level "Intermediate" + sort cost-asc
    const results = filterAndSortOffers(state, {
      search: 'Kabir',
      category: 'Data & AI',
      level: 'Intermediate',
      sortBy: 'cost-asc',
      now: FIXED_NOW,
    });

    expect(results.map((o) => o.id)).toEqual(['off-5', 'off-6']);
    expect(results[0].creditCost).toBeLessThanOrEqual(results[1].creditCost);

    // Search by title
    const guitar = filterAndSortOffers(state, {
      search: 'guitar',
      category: 'Music',
      level: 'Intermediate',
      sortBy: 'rating-desc',
      now: FIXED_NOW,
    });
    expect(guitar).toHaveLength(1);
    expect(guitar[0].id).toBe('off-11');
  });
});

