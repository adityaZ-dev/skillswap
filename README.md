# SkillSwap Aurora — Peer Skill Exchange & Time-Credit Platform

> **Knowledge has no price. Exchange skills. Unlock possibilities.**  
> *Teach one hour. Learn one hour. Keep every credit honest.*  
> **Roll No. 2601030059**

SkillSwap Aurora is a peer-to-peer skill exchange platform built with React, TypeScript, Vite, Tailwind CSS, and Motion for React. Students teach and learn skills using time credits instead of money, backed by deterministic credit accounting, interval overlap checks, an Obsidian Black × Midnight Blue dark/light theme system, and Web Audio microinteraction sound cues.

---

## Core Modules

1. **Skill Marketplace** ([src/components/MarketplaceView.tsx](src/components/MarketplaceView.tsx), [src/components/MarketplaceHero.tsx](src/components/MarketplaceHero.tsx))
   - Split-layout hero with animated text reveal, spotlight illumination, and an interlocking orbital knowledge-exchange graphic.
   - 14 peer skill offers across 6 categories (`Programming`, `Design`, `Data & AI`, `Languages`, `Music`, `Career & Writing`) and 3 levels (`Beginner`, `Intermediate`, `Advanced`), 30/60-minute durations, and 1–5 credit costs.
   - Combined search (skill title or mentor name), category filter, level filter, and sorting (highest rating, credit cost ascending/descending).
   - Interactive 3D perspective cards with category-specific SVG motifs, dynamic open-slot counts, `Fully Booked` disabling, and self-booking protection.

2. **Credit Wallet** ([src/components/WalletView.tsx](src/components/WalletView.tsx))
   - Asymmetric Bento Grid vault with an orbital-ring primary balance card and animated counter.
   - Every member starts with `10` credits; balances are strictly derived using:
     $$\text{Balance} = 10 + \sum \text{Signed Ledger Entries}$$
   - Tracks `Teaching Earned`, `Credits Spent`, `Refunds Received`, and a complete chronological audit ledger (`Booking`, `Refund`, `Earning`) with live wallet reconciliation.

3. **Session Booking** ([src/components/BookingModal.tsx](src/components/BookingModal.tsx))
   - Animated modal with slot selection over the next 7 days.
   - Enforces sufficient credits, open future slots, max 3 active learner bookings, interval-based overlap prevention (allowing back-to-back sessions), and self-booking prevention.
   - Deducts learner credits atomically upon booking without crediting mentors prematurely.

4. **My Sessions** ([src/components/MySessionsView.tsx](src/components/MySessionsView.tsx))
   - Chronological learning timeline with animated status filter tabs (`All`, `Booked`, `Completed`, `Cancelled`).
   - Cancellation rules while `Booked`: `100%` refund if cancelled `>= 2` hours before start; `50%` rounded down if `< 2` hours before start. Reopens future slots while keeping past slots unavailable.
   - One-time integer rating (`1–5`) on `Completed` sessions that updates offer averages immediately.

5. **Mentor Desk** ([src/components/MentorDeskView.tsx](src/components/MentorDeskView.tsx))
   - Bento Grid teaching workspace to publish validated skill offers with at least one future time slot (immediately visible in the Marketplace).
   - Displays incoming teaching bookings sorted by start time and enforces completion only after scheduled start time to credit the mentor.

---

## Visual, Motion & Audio System

- **Themes** ([src/index.css](src/index.css), [src/state/ThemeContext.tsx](src/state/ThemeContext.tsx)): Default **Obsidian Black × Midnight Blue** dark theme (`#030407` canvas, `#0D111B` cards, `#141925` elevated surfaces, `#00E5A0` emerald + `#2563EB` midnight blue accents) and a full light theme, persisted in `localStorage`.
- **Navigation & Atmosphere**: Bottom-centered `FloatingDock` with icon magnification, `AuroraBackground`, `BackgroundBeams`, `GlowingEffect`, `CardContainer` 3D tilt, `AnimatedTabs`, `AnimatedModal`, `BentoGrid`, and a session-once `StartupReveal`.
- **Audio Microinteractions** ([src/utils/sound.ts](src/utils/sound.ts), [src/state/SoundContext.tsx](src/state/SoundContext.tsx)): Native Web Audio API synthesizer at ~12% volume (muted by default, toggled via the top-bar Volume button and persisted in `localStorage`), triggering only on valid user gestures and post-update state outcomes.

---

## Architecture

- **Pure Domain Engine**: [src/engine/skillswap.ts](src/engine/skillswap.ts) — `bookSession`, `cancelSession`, `completeSession`, `createOffer`, `submitRating`, `calculateBalance`, `calculateRefund`, `checkTimeOverlap`, `getAvailableSlots`, `getOfferStats`, `filterAndSortOffers`, and `validateWalletReconciliation`.
- **Domain Types**: [src/types/domain.ts](src/types/domain.ts)
- **Seed Dataset**: [src/data/seed.ts](src/data/seed.ts) — Relative 7-day sample schedules, occupied/fully booked states, and reconciled initial ledgers across 5 demo members (`Aarav Mehta`, `Priya Nair`, `Kabir Sharma`, `Maya Lin`, `Rohan Verma`).
- **Persistence**: [src/state/storage.ts](src/state/storage.ts) & [src/state/SkillSwapContext.tsx](src/state/SkillSwapContext.tsx) — `localStorage` (`skillswap_app_state_v1`) with `Reset Demo` support.

---

## Local Development & Verification

```bash
npm install
npm run dev       # Start local Vite dev server
npm test          # Run Vitest unit, storage & render tests (18 tests)
npm run build     # Type-check with TypeScript and build dist/
npm run preview   # Preview production bundle locally
```

## Deployment

Includes [vercel.json](vercel.json) configured for Vite static builds (`npm run build` → `dist/`). Deploy via Vercel (`npx vercel --prod`) or connect the GitHub repository to Vercel/Netlify for automatic production builds.
