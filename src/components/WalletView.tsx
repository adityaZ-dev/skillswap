import React, { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { INITIAL_CREDITS, validateWalletReconciliation } from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { formatLedgerDate } from '../utils/format';
import { AnimatedCounter } from './AnimatedCounter';
import { BentoGrid, BentoGridItem } from './ui/bento-grid';
import { GlowingEffect } from './ui/glowing-effect';

export const WalletView: React.FC = () => {
  const { state, currentMember, currentBalance } = useSkillSwap();

  const memberLedger = useMemo(
    () =>
      state.ledger
        .filter((e) => e.memberId === currentMember.id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [state.ledger, currentMember.id]
  );

  const summary = useMemo(() => {
    let earned = 0;
    let spent = 0;
    let refunded = 0;
    for (const entry of memberLedger) {
      if (entry.type === 'Earning') earned += entry.signedAmount;
      if (entry.type === 'Booking') spent += Math.abs(entry.signedAmount);
      if (entry.type === 'Refund') refunded += entry.signedAmount;
    }
    const ledgerNet = memberLedger.reduce((acc, e) => acc + e.signedAmount, 0);
    return { earned, spent, refunded, ledgerNet };
  }, [memberLedger]);

  const reconciliation = useMemo(() => validateWalletReconciliation(state), [state]);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className="font-mono text-xs font-semibold uppercase tracking-[0.16em]"
            style={{ color: 'var(--accent)' }}
          >
            Time-Credit Vault
          </p>
          <h1
            className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Credit Wallet
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Derived ledger balance for {currentMember.name}. Every entry reconciles
            deterministically.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full px-3 py-1 text-xs font-semibold border ${
            reconciliation.valid
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {reconciliation.valid ? 'Wallet Reconciled' : 'Reconciliation Warning'}
        </div>
      </div>

      {/* Asymmetric Bento Grid */}
      <BentoGrid>
        {/* Primary Futuristic Balance Card with Orbital Energy Rings */}
        <BentoGridItem
          className="md:col-span-6 overflow-hidden border-0 text-white"
          style={{
            backgroundImage:
              'linear-gradient(135deg, #071F1B 0%, #0A3830 50%, #0D5749 100%)',
          }}
        >
          <GlowingEffect
            spread={40}
            glow
            proximity={72}
            inactiveZone={0.25}
            borderWidth={1.5}
          />

          {/* Orbital Energy Rings SVG */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 opacity-45"
          >
            <svg viewBox="0 0 240 240" fill="none" className="h-full w-full">
              <circle
                cx="120"
                cy="120"
                r="92"
                stroke="#00E5A0"
                strokeOpacity="0.32"
                strokeDasharray="6 6"
                className="animate-orbit-slow origin-center"
              />
              <circle
                cx="120"
                cy="120"
                r="66"
                stroke="#B8F36B"
                strokeOpacity="0.35"
                strokeDasharray="4 8"
                className="animate-orbit-reverse origin-center"
              />
              <circle cx="120" cy="120" r="38" stroke="#00E5A0" strokeOpacity="0.2" />
            </svg>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between gap-7">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-200/90">
                Available Balance
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
                <Coins className="h-4 w-4 text-[#00E5A0]" />
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-5xl sm:text-6xl font-bold tracking-tight tabular-nums text-white">
                  <AnimatedCounter value={currentBalance} />
                </span>
                <span className="text-base font-medium text-emerald-100/80">
                  credits
                </span>
              </div>
              <p className="mt-2 font-mono text-xs text-emerald-100/75 tabular-nums">
                {INITIAL_CREDITS} base + (
                {summary.ledgerNet >= 0 ? `+${summary.ledgerNet}` : summary.ledgerNet}{' '}
                ledger sum)
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-3 text-xs text-emerald-100/80">
              <span className="font-medium">{currentMember.name}</span>
              <span className="font-mono">1 credit = 1 peer unit</span>
            </div>
          </div>
        </BentoGridItem>

        {/* Supporting Metrics Bento Tile (Typography & Surface Contrast, no heavy sub-borders) */}
        <BentoGridItem className="md:col-span-6 flex flex-col justify-between">
          <GlowingEffect
            spread={36}
            proximity={64}
            inactiveZone={0.25}
            borderWidth={1.5}
          />
          <div className="relative z-10">
            <p
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: 'var(--text-muted)' }}
            >
              Account Activity Summary
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                className="rounded-2xl p-4"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Teaching Earned
                  </span>
                  <ArrowDownLeft
                    className="h-4 w-4"
                    style={{ color: 'var(--accent)' }}
                  />
                </div>
                <p
                  className="mt-3 font-mono text-3xl font-bold tabular-nums"
                  style={{ color: 'var(--accent)' }}
                >
                  +{summary.earned}
                </p>
              </div>

              <div
                className="rounded-2xl p-4"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Credits Spent
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4"
                    style={{ color: 'var(--text-muted)' }}
                  />
                </div>
                <p
                  className="mt-3 font-mono text-3xl font-bold tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  -{summary.spent}
                </p>
              </div>

              <div
                className="rounded-2xl p-4"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Refunds Received
                  </span>
                  <RotateCcw
                    className="h-4 w-4"
                    style={{ color: 'var(--accent-lime)' }}
                  />
                </div>
                <p
                  className="mt-3 font-mono text-3xl font-bold tabular-nums"
                  style={{ color: 'var(--accent-lime)' }}
                >
                  +{summary.refunded}
                </p>
              </div>
            </div>
          </div>

          <div
            className="relative z-10 mt-5 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-muted)',
              color: 'var(--text-secondary)',
            }}
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent)' }}
            />
            <span>
              Balance = 10 + Sum of Signed Ledger Entries. Zero negative balances or
              duplicate transactions permitted.
            </span>
          </div>
        </BentoGridItem>

        {/* Full-width Transaction Ledger Bento Tile */}
        <BentoGridItem className="md:col-span-12 p-0 overflow-hidden">
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-6 py-4"
            style={{ borderColor: 'var(--border)' }}
          >
            <h2
              className="text-base font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Transaction Ledger ({memberLedger.length})
            </h2>
            <span
              className="font-mono text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              Real-time chronological audit trail
            </span>
          </div>

          {memberLedger.length === 0 ? (
            <div className="p-10 text-center">
              <p
                className="text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                No transactions yet
              </p>
              <p
                className="mt-1 text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {currentMember.name} starts with {INITIAL_CREDITS} credits. Book or
                teach a session to record ledger entries.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead
                  className="text-xs font-semibold uppercase tracking-wider border-b"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Related Session</th>
                    <th className="px-6 py-3 text-right">Signed Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {memberLedger.map((entry, idx) => {
                    const isPositive = entry.signedAmount > 0;
                    const isZero = entry.signedAmount === 0;
                    return (
                      <motion.tr
                        key={entry.id}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: Math.min(idx, 10) * 0.03,
                        }}
                        style={{ borderColor: 'var(--border)' }}
                        className="transition-colors hover:bg-white/[0.03]"
                      >
                        <td
                          className="whitespace-nowrap px-6 py-3.5 text-xs sm:text-sm"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {formatLedgerDate(entry.date)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              entry.type === 'Earning'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                : entry.type === 'Refund'
                                ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300'
                                : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {entry.type === 'Earning' && (
                              <ArrowDownLeft className="h-3 w-3" />
                            )}
                            {entry.type === 'Refund' && (
                              <RotateCcw className="h-3 w-3" />
                            )}
                            {entry.type === 'Booking' && (
                              <ArrowUpRight className="h-3 w-3" />
                            )}
                            {entry.type}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {entry.bookingId}
                            </span>
                            <span style={{ color: 'var(--text-primary)' }}>
                              {entry.description}
                            </span>
                          </div>
                        </td>
                        <td
                          className={`whitespace-nowrap px-6 py-3.5 text-right font-mono font-bold tabular-nums ${
                            isPositive
                              ? 'text-emerald-600 dark:text-[#00E5A0]'
                              : isZero
                              ? 'opacity-60'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isPositive ? `+${entry.signedAmount}` : entry.signedAmount}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </BentoGridItem>
      </BentoGrid>
    </section>
  );
};
