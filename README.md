# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> **Teach one hour. Learn one hour. Keep every credit honest.**  
> **Roll No. 2601030059**

SkillSwap is a client-side peer skill exchange web application built with React, TypeScript, Vite, and Tailwind CSS. Students exchange skills using time credits instead of money, with strict ledger reconciliation, interval overlap checks, and deterministic validation across every user action.

## Implemented Modules

1. **Skill Marketplace** ([src/components/MarketplaceView.tsx](file:///Users/adi/Desktop/skillswap%20project/src/components/MarketplaceView.tsx)):
   - Displays 14 fictional peer-learning offers across 6 categories (`Programming`, `Design`, `Data & AI`, `Languages`, `Music`, `Career & Writing`) and 3 levels (`Beginner`, `Intermediate`, `Advanced`), with 30 or 60-minute durations and 1–5 credit costs.
   - Combined search (by skill title or mentor name), category & level filtering, and sorting (highest rating, credit cost ascending/descending).
   - Dynamic open-slot counts, `Fully Booked` status protection, and self-booking prevention.
2. **Credit Wallet** ([src/components/WalletView.tsx](file:///Users/adi/Desktop/skillswap%20project/src/components/WalletView.tsx)):
   - Every member starts with `10` credits.
   - Balance is always derived using `Balance = 10 + Sum of Signed Ledger Entries`.
   - Full transaction ledger (`Booking`, `Refund`, `Earning`) with date, signed amount, type, and booking ID, plus live wallet reconciliation checks.
3. **Session Booking** ([src/components/BookingModal.tsx](file:///Users/adi/Desktop/skillswap%20project/src/components/BookingModal.tsx)):
   - Enforces sufficient credits, open future slots, max 3 active learner bookings, interval overlap detection (allowing back-to-back sessions), and self-booking prevention.
   - Atomically deducts credits, creates a unique `SS-XXXX` booking ID, reserves the slot, and records the ledger entry without crediting the mentor prematurely.
4. **My Sessions** ([src/components/MySessionsView.tsx](file:///Users/adi/Desktop/skillswap%20project/src/components/MySessionsView.tsx)):
   - Displays booking ID, skill title, mentor, date/time, credit cost, and status (`Booked`, `Completed`, `Cancelled`).
   - Cancellation while `Booked`: full refund when cancelled `>= 2` hours before start; `50%` rounded down when `< 2` hours before start. Reopens future slots while keeping past slots unavailable.
   - One-time integer rating (`1–5`) on `Completed` sessions that immediately updates offer average ratings.
5. **Mentor Desk** ([src/components/MentorDeskView.tsx](file:///Users/adi/Desktop/skillswap%20project/src/components/MentorDeskView.tsx)):
   - Create and validate new skill offers with one or more future time slots; newly published offers appear immediately in the marketplace.
   - View incoming teaching bookings sorted chronologically by start time and mark `Booked` sessions complete after their start time to credit the mentor.

## Architecture & Key Files

- **Domain & Business Engine**: [src/engine/skillswap.ts](file:///Users/adi/Desktop/skillswap%20project/src/engine/skillswap.ts) — Pure, centralized operations (`bookSession`, `cancelSession`, `completeSession`, `createOffer`, `submitRating`, `calculateBalance`, `calculateRefund`, `checkTimeOverlap`, `getAvailableSlots`, `validateWalletReconciliation`).
- **Seed Data**: [src/data/seed.ts](file:///Users/adi/Desktop/skillswap%20project/src/data/seed.ts) — Internally consistent fictional members, offers, relative 7-day slots, bookings, ledger entries, and ratings.
- **State & Persistence**: [src/state/SkillSwapContext.tsx](file:///Users/adi/Desktop/skillswap%20project/src/state/SkillSwapContext.tsx) and [src/state/storage.ts](file:///Users/adi/Desktop/skillswap%20project/src/state/storage.ts) — React Context state synced to browser `localStorage` (`skillswap_app_state_v1`) with a `Reset Demo` control.

## Local Execution Commands

```bash
npm install
npm run dev       # Start local dev server
npm test          # Run Vitest unit & acceptance test suite
npm run build     # Type-check and build production bundle (dist/)
npm run preview   # Preview production build locally
```
