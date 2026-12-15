import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookSession, calculateBalance } from '../engine/skillswap';
import { STORAGE_KEY, clearAndResetState, loadInitialState, saveState } from './storage';

describe('localStorage persistence', () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });
  });

  it('persists bookings and wallet balances across reload and supports Reset Demo', () => {
    const initial = loadInitialState();
    expect(store.has(STORAGE_KEY)).toBe(true);
    expect(calculateBalance(initial, 'mem-aarav')).toBe(10);

    const openSlot = initial.slots.find(
      (s) => s.offerId === 'off-6' && s.occupiedByBookingId === null && new Date(s.startTime).getTime() > Date.now()
    );
    expect(openSlot).toBeDefined();
    if (!openSlot) return;

    const booked = bookSession(initial, {
      learnerId: 'mem-aarav',
      offerId: 'off-6',
      slotId: openSlot.id,
      now: new Date(),
    });
    expect(booked.ok).toBe(true);
    if (!booked.ok) return;

    saveState(booked.state);

    // Simulate page refresh
    const reloaded = loadInitialState();
    expect(calculateBalance(reloaded, 'mem-aarav')).toBe(7);
    expect(reloaded.bookings.some((b) => b.id === booked.booking.id)).toBe(true);

    // Reset Demo restores initial state
    const reset = clearAndResetState();
    expect(calculateBalance(reset, 'mem-aarav')).toBe(10);
    expect(reset.bookings.some((b) => b.id === booked.booking.id)).toBe(false);
  });
});
