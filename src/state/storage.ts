import { createSeedState } from '../data/seed';
import { validateWalletReconciliation } from '../engine/skillswap';
import { AppState } from '../types/domain';

export const STORAGE_KEY = 'skillswap_app_state_v1';

function isValidAppState(candidate: unknown): candidate is AppState {
  if (!candidate || typeof candidate !== 'object') return false;
  const s = candidate as Partial<AppState>;
  return (
    Array.isArray(s.members) &&
    s.members.length > 0 &&
    Array.isArray(s.offers) &&
    Array.isArray(s.slots) &&
    Array.isArray(s.bookings) &&
    Array.isArray(s.ledger) &&
    Array.isArray(s.ratings) &&
    typeof s.selectedMemberId === 'string' &&
    typeof s.nextBookingSeq === 'number' &&
    typeof s.heldCreditsByBooking === 'object' &&
    s.heldCreditsByBooking !== null
  );
}

export function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidAppState(parsed)) {
        const check = validateWalletReconciliation(parsed);
        if (check.valid) {
          return parsed;
        }
      }
    }
  } catch {
    // Fallback to clean seed state if storage is unavailable or corrupted
  }
  const seed = createSeedState(new Date());
  saveState(seed);
  return seed;
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/storage errors in restricted browser modes
  }
}

export function clearAndResetState(): AppState {
  const seed = createSeedState(new Date());
  saveState(seed);
  return seed;
}
