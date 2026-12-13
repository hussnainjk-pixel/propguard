'use client';

import React, { useMemo, useState } from 'react';
import { evaluateRiskGuard } from '@/lib/riskGuard';

export default function DashboardPage() {
  const [startingBalance, setStartingBalance] = useState(25000);
  const [currentBalance, setCurrentBalance] = useState(25850);
  const [profitTarget, setProfitTarget] = useState(2000);

  const metrics = useMemo(
    () =>
      evaluateRiskGuard({
        startingBalance,
        currentBalance,
        dailyStartBalance: currentBalance,
        highWaterMark: Math.max(startingBalance, currentBalance),
        dailyLossLimit: startingBalance * 0.05,
        maxDrawdownLimit: startingBalance * 0.1,
        drawdownType: 'static',
      }),
    [startingBalance, currentBalance]
  );

  const netProfit = currentBalance - startingBalance;
  const progressPct = Math.min(100, Math.max(0, (netProfit / profitTarget) * 100));

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">Path-to-Pass Dashboard</h1>
        <p className="text-sm text-zinc-400">
          Live drawdown cushions and phase target progress
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="text-xs text-zinc-400">True Usable Buffer</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">
            ${metrics.trueUsableBuffer.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="text-xs text-zinc-400">Net Profit</div>
          <div className="mt-1 text-2xl font-semibold">
            {netProfit >= 0 ? '+' : ''}${netProfit.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="text-xs text-zinc-400">Phase Target Progress</div>
          <div className="mt-1 text-2xl font-semibold">{progressPct.toFixed(1)}%</div>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="block text-xs text-zinc-400">
            Account Size ($)
            <input
              type="number"
              value={startingBalance}
              onChange={(e) => setStartingBalance(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            Current Balance ($)
            <input
              type="number"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            Profit Target ($)
            <input
              type="number"
              value={profitTarget}
              onChange={(e) => setProfitTarget(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
          </label>
        </div>
      </section>
    </main>
  );
}
