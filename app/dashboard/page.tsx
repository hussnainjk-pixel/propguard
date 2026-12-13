'use client';

import React, { useMemo, useState } from 'react';
import { DrawdownType, evaluateRiskGuard } from '@/lib/riskGuard';

function parseSafeNumber(raw: string, fallback: number, min = 0, max = Infinity): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export default function DashboardPage() {
  const [startingBalance, setStartingBalance] = useState<number>(25000);
  const [currentBalance, setCurrentBalance] = useState<number>(26450);
  const [dailyStartBalance, setDailyStartBalance] = useState<number>(26100);
  const [profitTarget, setProfitTarget] = useState<number>(2000);
  const [drawdownType, setDrawdownType] = useState<DrawdownType>('static');
  const [dailyLossLimit, setDailyLossLimit] = useState<number>(1250);
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState<number>(2500);
  const [highWaterMark, setHighWaterMark] = useState<number>(26450);

  // Payout & profit split controls
  const [profitSplitPct, setProfitSplitPct] = useState<number>(80);
  const [minimumBufferRequired, setMinimumBufferRequired] = useState<number>(500);

  const dailyRealizedPnl = useMemo(
    () => Number((currentBalance - dailyStartBalance).toFixed(2)),
    [currentBalance, dailyStartBalance]
  );

  const effectivePeak = Math.max(startingBalance, currentBalance, highWaterMark);

  const metrics = useMemo(
    () =>
      evaluateRiskGuard({
        accountSize: startingBalance,
        startingBalance,
        currentBalance,
        equity: currentBalance,
        dailyStartBalance,
        highWaterMark: effectivePeak,
        peakEquity: effectivePeak,
        dailyLossLimit,
        maxDrawdownLimit,
        drawdownType,
        dailyRealizedPnl,
      }),
    [
      startingBalance,
      currentBalance,
      dailyStartBalance,
      effectivePeak,
      dailyLossLimit,
      maxDrawdownLimit,
      drawdownType,
      dailyRealizedPnl,
    ]
  );

  const netProfit = Number((currentBalance - startingBalance).toFixed(2));
  const safeTarget = Math.max(1, profitTarget);
  const progressPct = Math.min(100, Math.max(0, (netProfit / safeTarget) * 100));

  // Withdrawable profit keeps a buffer above starting balance and respects remaining cushion
  const withdrawableProfit = useMemo(() => {
    if (netProfit <= 0) return 0;
    const bufferCap = Math.max(0, metrics.trueUsableBuffer - minimumBufferRequired);
    return Number(Math.min(netProfit, bufferCap).toFixed(2));
  }, [netProfit, metrics.trueUsableBuffer, minimumBufferRequired]);

  const estimatedTraderPayout = useMemo(
    () => Number(((withdrawableProfit * profitSplitPct) / 100).toFixed(2)),
    [withdrawableProfit, profitSplitPct]
  );

  const payoutEligible =
    metrics.canTrade && netProfit > 0 && metrics.trueUsableBuffer >= minimumBufferRequired;

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="glass-panel glass-panel-3d flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Path-to-Pass &amp; Payout Dashboard
          </h1>
          <p className="text-sm text-zinc-400">
            Live drawdown buffer, profit target progress, and estimated payout split
          </p>
        </div>

        <span
          className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${
            payoutEligible
              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-400/30 bg-amber-500/15 text-amber-300'
          }`}
        >
          {payoutEligible ? 'PAYOUT READY' : 'BUILD BUFFER FIRST'}
        </span>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="glass-panel glass-panel-3d rounded-2xl p-4">
          <div className="text-xs text-zinc-400">True Usable Buffer</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">
            ${metrics.trueUsableBuffer.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            Daily ${metrics.dailyCushion.toFixed(2)} · Max ${metrics.maxCushion.toFixed(2)}
          </div>
        </div>

        <div className="glass-panel glass-panel-3d rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Net Profit</div>
          <div
            className={`mt-1 text-2xl font-semibold ${
              netProfit >= 0 ? 'text-white' : 'text-rose-400'
            }`}
          >
            {netProfit >= 0 ? '+' : ''}${netProfit.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            Target progress: {progressPct.toFixed(1)}%
          </div>
        </div>

        <div className="glass-panel glass-panel-3d rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Withdrawable Profit</div>
          <div className="mt-1 text-2xl font-semibold text-sky-300">
            ${withdrawableProfit.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            Keeps ${minimumBufferRequired.toFixed(2)} min buffer
          </div>
        </div>

        <div className="glass-panel glass-panel-3d rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Est. Payout ({profitSplitPct}%)</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-300">
            ${estimatedTraderPayout.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            {metrics.canTrade ? 'Guardrails clear' : 'Guardrail lock active'}
          </div>
        </div>
      </section>

      <section className="glass-panel glass-panel-3d space-y-3 rounded-2xl p-5">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>Phase Profit Target (${safeTarget.toFixed(2)})</span>
          <span className="font-mono text-zinc-200">{progressPct.toFixed(1)}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-900/90 p-0.5 border border-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      <section className="glass-panel grid grid-cols-1 gap-6 rounded-2xl p-5 md:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100">
            Balance, Target &amp; Drawdown Inputs
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-400">
              Account Size ($)
              <input
                type="number"
                min={0}
                value={startingBalance}
                onChange={(e) =>
                  setStartingBalance(parseSafeNumber(e.target.value, startingBalance))
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Current Balance ($)
              <input
                type="number"
                min={0}
                value={currentBalance}
                onChange={(e) => {
                  const nextBal = parseSafeNumber(e.target.value, currentBalance);
                  setCurrentBalance(nextBal);
                  if (nextBal > highWaterMark) setHighWaterMark(nextBal);
                }}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-400">
              Daily Start Balance ($)
              <input
                type="number"
                min={0}
                value={dailyStartBalance}
                onChange={(e) =>
                  setDailyStartBalance(
                    parseSafeNumber(e.target.value, dailyStartBalance)
                  )
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Phase Profit Target ($)
              <input
                type="number"
                min={1}
                value={profitTarget}
                onChange={(e) =>
                  setProfitTarget(parseSafeNumber(e.target.value, profitTarget, 1))
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="block text-xs text-zinc-400">
              Drawdown Model
              <select
                value={drawdownType}
                onChange={(e) => setDrawdownType(e.target.value as DrawdownType)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              >
                <option value="static">Static</option>
                <option value="trailing">Trailing</option>
              </select>
            </label>

            <label className="block text-xs text-zinc-400">
              Daily Loss Limit ($)
              <input
                type="number"
                min={0}
                value={dailyLossLimit}
                onChange={(e) =>
                  setDailyLossLimit(parseSafeNumber(e.target.value, dailyLossLimit))
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Max Drawdown ($)
              <input
                type="number"
                min={0}
                value={maxDrawdownLimit}
                onChange={(e) =>
                  setMaxDrawdownLimit(
                    parseSafeNumber(e.target.value, maxDrawdownLimit)
                  )
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100">
            Payout Split &amp; Buffer Rules
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-400">
              Trader Profit Split (%)
              <input
                type="number"
                min={0}
                max={100}
                value={profitSplitPct}
                onChange={(e) =>
                  setProfitSplitPct(
                    parseSafeNumber(e.target.value, profitSplitPct, 0, 100)
                  )
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Min Buffer to Keep ($)
              <input
                type="number"
                min={0}
                value={minimumBufferRequired}
                onChange={(e) =>
                  setMinimumBufferRequired(
                    parseSafeNumber(e.target.value, minimumBufferRequired)
                  )
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {[70, 80, 90].map((split) => (
              <button
                key={split}
                type="button"
                onClick={() => setProfitSplitPct(split)}
                className={`liquid-press rounded-xl border px-3 py-1.5 text-xs font-medium ${
                  profitSplitPct === split
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                {split}% Split
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-3.5 text-xs text-zinc-300 space-y-1">
            <div>
              Status: <span className="font-mono text-white">{metrics.statusBanner}</span>
            </div>
            <div>
              Net Profit: <span className="font-mono">${netProfit.toFixed(2)}</span> ·
              Withdrawable Profit: <span className="font-mono">${withdrawableProfit.toFixed(2)}</span> ·
              Est. Payout: <span className="font-mono text-emerald-300">${estimatedTraderPayout.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
