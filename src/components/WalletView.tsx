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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Credit Wallet
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Transparent ledger for {currentMember.name}. Every credit is derived directly
            from recorded transactions.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full px-3 py-1 text-xs font-medium border ${
            reconciliation.valid
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {reconciliation.valid ? 'Wallet Reconciled' : 'Reconciliation Warning'}
        </div>
      </div>

      {/* Balance & Breakdown */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Current Balance
            </span>
            <Coins className="h-4 w-4 text-teal-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {currentBalance}{' '}
            <span className="text-base font-medium text-slate-600">credits</span>
          </p>
          <p className="mt-2 text-xs text-teal-900/80">
            {INITIAL_CREDITS} base + ({summary.ledgerNet >= 0 ? `+${summary.ledgerNet}` : summary.ledgerNet}{' '}
            ledger sum)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Teaching Earned
          </span>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            +{summary.earned}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Credited upon completed mentoring sessions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Sessions Booked
          </span>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            -{summary.spent}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Total credits spent on learning bookings
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Refunds Received
          </span>
          <p className="mt-2 text-2xl font-bold text-sky-700">
            +{summary.refunded}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            100% if ≥ 2h before start; 50% rounded down if &lt; 2h
          </p>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Transaction Ledger ({memberLedger.length})
          </h2>
          <span className="text-xs text-slate-500 font-mono">
            Balance = 10 + Sum(Signed Ledger Entries)
          </span>
        </div>

        {memberLedger.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-900">
              No transactions yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {currentMember.name} starts with {INITIAL_CREDITS} credits. Book or teach a
              session to see ledger entries here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Related Session</th>
                  <th className="px-5 py-3 text-right">Signed Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {memberLedger.map((entry) => {
                  const isPositive = entry.signedAmount > 0;
                  const isZero = entry.signedAmount === 0;
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                        {formatLedgerDate(entry.date)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                            entry.type === 'Earning'
                              ? 'bg-emerald-50 text-emerald-800'
                              : entry.type === 'Refund'
                              ? 'bg-sky-50 text-sky-800'
                              : 'bg-slate-100 text-slate-800'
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
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                            {entry.bookingId}
                          </span>
                          <span className="text-slate-800">{entry.description}</span>
                        </div>
                      </td>
                      <td
                        className={`whitespace-nowrap px-5 py-3.5 text-right font-mono font-semibold ${
                          isPositive
                            ? 'text-emerald-700'
                            : isZero
                            ? 'text-slate-500'
                            : 'text-rose-700'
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

        <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
          <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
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
