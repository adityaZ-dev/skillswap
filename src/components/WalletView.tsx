import React, { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { INITIAL_CREDITS, validateWalletReconciliation } from '../engine/skillswap';
import { useSkillSwap } from '../state/SkillSwapContext';
import { formatLedgerDate } from '../utils/format';
import { AnimatedCounter } from './AnimatedCounter';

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
      <div
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b pb-5"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <h1
            className="text-2xl font-extrabold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Credit Wallet
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Transparent time-credit ledger for {currentMember.name}. Every balance is
            derived directly from recorded transactions.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full px-3 py-1 text-xs font-semibold border ${
            reconciliation.valid
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {reconciliation.valid ? 'Wallet Reconciled' : 'Reconciliation Warning'}
        </div>
      </div>

      {/* Primary Digital Wallet Card + Metrics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Hero Digital Balance Card */}
        <div
          className="animate-wallet-gradient relative overflow-hidden rounded-3xl p-6 text-white shadow-lg lg:col-span-5"
          style={{
            backgroundImage:
              'linear-gradient(135deg, #064E46 0%, #075E54 45%, #0D7A6C 100%)',
          }}
        >
          {/* Decorative geometric circles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-10 h-40 w-40 rounded-full bg-emerald-300/15 blur-2xl"
          />

          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-100/90">
                Available Time Credits
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                <Coins className="h-4 w-4 text-emerald-100" />
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-5xl font-bold tracking-tight text-white">
                  <AnimatedCounter value={currentBalance} />
                </span>
                <span className="text-base font-medium text-emerald-100/90">
                  credits
                </span>
              </div>
              <p className="mt-2 font-mono text-xs text-emerald-100/80">
                {INITIAL_CREDITS} base + (
                {summary.ledgerNet >= 0 ? `+${summary.ledgerNet}` : summary.ledgerNet}{' '}
                ledger sum)
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-3 text-xs text-emerald-50/90">
              <span>{currentMember.name}</span>
              <span className="font-mono opacity-85">1 credit = 1 peer unit</span>
            </div>
          </div>
        </div>

        {/* Earning / Spent / Refunded Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          <div
            className="flex flex-col justify-between rounded-2xl border p-5 theme-surface"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Teaching Earned
              </span>
              <ArrowDownLeft className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-emerald-700 dark:text-emerald-400">
              +{summary.earned}
            </p>
            <p
              className="mt-2 text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              Credited upon completed mentoring sessions
            </p>
          </div>

          <div
            className="flex flex-col justify-between rounded-2xl border p-5 theme-surface"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Sessions Booked
              </span>
              <ArrowUpRight
                className="h-4 w-4"
                style={{ color: 'var(--text-secondary)' }}
              />
            </div>
            <p
              className="mt-3 font-mono text-3xl font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              -{summary.spent}
            </p>
            <p
              className="mt-2 text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              Total credits committed to bookings
            </p>
          </div>

          <div
            className="flex flex-col justify-between rounded-2xl border p-5 theme-surface"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Refunds Received
              </span>
              <RotateCcw className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-sky-700 dark:text-sky-400">
              +{summary.refunded}
            </p>
            <p
              className="mt-2 text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              100% ≥ 2h before start; 50% rounded down &lt; 2h
            </p>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div
        className="rounded-2xl border overflow-hidden theme-surface"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4"
          style={{ borderColor: 'var(--border)' }}
        >
          <h2
            className="text-base font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            Transaction Ledger ({memberLedger.length})
          </h2>
          <span
            className="text-xs font-mono"
            style={{ color: 'var(--text-muted)' }}
          >
            Balance = 10 + Sum(Signed Ledger Entries)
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
              {currentMember.name} starts with {INITIAL_CREDITS} credits. Book or teach a
              session to see ledger entries here.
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
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Related Session</th>
                  <th className="px-5 py-3 text-right">Signed Amount</th>
                </tr>
              </thead>
              <tbody
                className="divide-y"
                style={{ borderColor: 'var(--border)' }}
              >
                {memberLedger.map((entry, idx) => {
                  const isPositive = entry.signedAmount > 0;
                  const isZero = entry.signedAmount === 0;
                  return (
                    <tr
                      key={entry.id}
                      style={{
                        animationDelay: `${Math.min(idx, 10) * 25}ms`,
                        borderColor: 'var(--border)',
                      }}
                      className="animate-card-enter transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                    >
                      <td
                        className="whitespace-nowrap px-5 py-3.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {formatLedgerDate(entry.date)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                            entry.type === 'Earning'
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : entry.type === 'Refund'
                              ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                              : 'bg-slate-500/12 text-slate-700 dark:text-slate-300'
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
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold"
                            style={{
                              backgroundColor: 'var(--bg-muted)',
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
                        className={`whitespace-nowrap px-5 py-3.5 text-right font-mono font-semibold ${
                          isPositive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isZero
                            ? 'opacity-60'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPositive ? `+${entry.signedAmount}` : entry.signedAmount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div
          className="flex items-center gap-2 border-t px-5 py-3 text-xs"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--text-secondary)',
          }}
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--accent)' }}
          />
          <span>
            Opening balance: {INITIAL_CREDITS} credits. Net ledger entries:{' '}
            {summary.ledgerNet >= 0 ? `+${summary.ledgerNet}` : summary.ledgerNet}. Current
            balance: {currentBalance} credits.
          </span>
        </div>
      </div>
    </section>
  );
};
