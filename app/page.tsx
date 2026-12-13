'use client';

import React, { useMemo, useState } from 'react';
import {
  calculateLotSize,
  DrawdownType,
  evaluateRiskGuard,
  InstrumentSymbol,
  PropAccountConfig,
} from '@/lib/riskGuard';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabaseClient';

function parseSafeNumber(raw: string, fallback: number, min = 0): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, parsed);
}

export default function PropGuardHomePage() {
  const [startingBalance, setStartingBalance] = useState<number>(25000);
  const [currentBalance, setCurrentBalance] = useState<number>(25000);
  const [dailyStartBalance, setDailyStartBalance] = useState<number>(25000);
  const [highWaterMark, setHighWaterMark] = useState<number>(25000);
  const [dailyLossLimit, setDailyLossLimit] = useState<number>(1250);
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState<number>(2500);
  const [drawdownType, setDrawdownType] = useState<DrawdownType>('static');
  const [consecutiveLosses, setConsecutiveLosses] = useState<number>(0);
  const [maxConsecutiveLossesBeforeTilt, setMaxConsecutiveLossesBeforeTilt] =
    useState<number>(2);
  const [dailyProfitLockTarget, setDailyProfitLockTarget] =
    useState<number>(1500);
  const [newsLockoutActive, setNewsLockoutActive] = useState<boolean>(false);
  const [symbol, setSymbol] = useState<InstrumentSymbol>('XAUUSD');
  const [riskPercent, setRiskPercent] = useState<number>(1);
  const [stopLossPips, setStopLossPips] = useState<number>(20);
  const [safeQuarterMode, setSafeQuarterMode] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<string>('Ready');

  const dailyRealizedPnl = useMemo(
    () => Number((currentBalance - dailyStartBalance).toFixed(2)),
    [currentBalance, dailyStartBalance]
  );

  const metrics = useMemo(() => {
    const config: PropAccountConfig = {
      accountSize: startingBalance,
      startingBalance,
      currentBalance,
      equity: currentBalance,
      dailyStartBalance,
      highWaterMark,
      peakEquity: highWaterMark,
      dailyLossLimit,
      maxDrawdownLimit,
      drawdownType,
      dailyRealizedPnl,
      consecutiveLosses,
      maxConsecutiveLossesBeforeTilt,
      dailyProfitLockTarget,
      newsLockoutActive,
    };

    return evaluateRiskGuard(config);
  }, [
    startingBalance,
    currentBalance,
    dailyStartBalance,
    highWaterMark,
    dailyLossLimit,
    maxDrawdownLimit,
    drawdownType,
    dailyRealizedPnl,
    consecutiveLosses,
    maxConsecutiveLossesBeforeTilt,
    dailyProfitLockTarget,
    newsLockoutActive,
  ]);

  const computedLotSize = useMemo(
    () =>
      calculateLotSize({
        accountBalance: currentBalance,
        riskPercent,
        stopLossPipsOrPoints: stopLossPips,
        symbol,
        newsActive: newsLockoutActive,
        safeQuarterMode,
      }),
    [
      currentBalance,
      riskPercent,
      stopLossPips,
      symbol,
      newsLockoutActive,
      safeQuarterMode,
    ]
  );

  const handleCheckSupabase = async () => {
    const client = getSupabaseClient();
    if (!client) {
      setSyncStatus('Local mode (Supabase env keys not set)');
      return;
    }

    setSyncStatus('Checking Supabase connection...');
    const { error } = await client.auth.getSession();
    setSyncStatus(
      error
        ? `Supabase check warning: ${error.message}`
        : 'Supabase Env Connected'
    );
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            PropGuard
          </h1>
          <p className="text-sm text-zinc-400">
            Drawdown Buffer, Tilt-Shield &amp; Lot Size Guard
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
            {isSupabaseConfigured ? 'Supabase Env Connected' : 'Local Mode'}
          </span>
          <button
            type="button"
            onClick={handleCheckSupabase}
            className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
          >
            Verify Connection
          </button>
        </div>
      </header>

      <p className="text-xs text-zinc-400">{syncStatus}</p>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-zinc-400">True Usable Buffer</div>
          <div className="mt-1 text-2xl font-semibold text-white">
            ${metrics.trueUsableBuffer.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            Daily ${metrics.dailyCushion.toFixed(2)} · Max $
            {metrics.maxCushion.toFixed(2)}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Trade Permission</div>
          <div
            className={`mt-1 text-2xl font-semibold ${
              metrics.canTrade ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {metrics.canTrade ? 'ALLOWED' : 'LOCKED'}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            {metrics.blockReasons.length > 0
              ? metrics.blockReasons.join(', ')
              : 'All guardrails clear'}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Recommended Risk</div>
          <div className="mt-1 text-2xl font-semibold text-white">
            ${metrics.recommendedRiskDollars.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            Daily P&amp;L: {dailyRealizedPnl >= 0 ? '+' : ''}$
            {dailyRealizedPnl.toFixed(2)}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Calculated Lot Size</div>
          <div className="mt-1 text-2xl font-semibold text-white">
            {computedLotSize.toFixed(2)} lots
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            Safe Quarter ref: {metrics.safeQuarterLot.toFixed(2)} lots
          </div>
        </div>
      </section>

      <section className="glass-panel grid grid-cols-1 gap-6 rounded-2xl p-5 md:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100">
            Account &amp; Drawdown Limits
          </h2>

          <label className="block text-xs text-zinc-400">
            Starting Balance ($)
            <input
              type="number"
              min={0}
              value={startingBalance}
              onChange={(e) =>
                setStartingBalance(
                  parseSafeNumber(e.target.value, startingBalance)
                )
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
                const val = parseSafeNumber(e.target.value, currentBalance);
                setCurrentBalance(val);
                if (val > highWaterMark) setHighWaterMark(val);
              }}
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
            />
          </label>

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

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-400">
              Daily Loss Limit ($)
              <input
                type="number"
                min={0}
                value={dailyLossLimit}
                onChange={(e) =>
                  setDailyLossLimit(
                    parseSafeNumber(e.target.value, dailyLossLimit)
                  )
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

          <label className="block text-xs text-zinc-400">
            Drawdown Type
            <select
              value={drawdownType}
              onChange={(e) =>
                setDrawdownType(e.target.value as DrawdownType)
              }
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
            >
              <option value="static">Static</option>
              <option value="trailing">Trailing</option>
            </select>
          </label>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100">
            Position Sizing &amp; Guardrails
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-400">
              Symbol
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              >
                <option value="XAUUSD">XAUUSD (Gold)</option>
                <option value="EURUSD">EURUSD</option>
                <option value="GBPUSD">GBPUSD</option>
              </select>
            </label>

            <label className="block text-xs text-zinc-400">
              Risk (%)
              <input
                type="number"
                min={0}
                step="0.1"
                value={riskPercent}
                onChange={(e) =>
                  setRiskPercent(parseSafeNumber(e.target.value, riskPercent))
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-400">
              Stop Loss (Pips/Pts)
              <input
                type="number"
                min={0}
                value={stopLossPips}
                onChange={(e) =>
                  setStopLossPips(parseSafeNumber(e.target.value, stopLossPips))
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Consecutive Losses
              <input
                type="number"
                min={0}
                value={consecutiveLosses}
                onChange={(e) =>
                  setConsecutiveLosses(
                    Math.floor(
                      parseSafeNumber(e.target.value, consecutiveLosses)
                    )
                  )
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-400">
              Tilt Loss Limit
              <input
                type="number"
                min={1}
                value={maxConsecutiveLossesBeforeTilt}
                onChange={(e) =>
                  setMaxConsecutiveLossesBeforeTilt(
                    Math.floor(
                      parseSafeNumber(
                        e.target.value,
                        maxConsecutiveLossesBeforeTilt,
                        1
                      )
                    )
                  )
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Daily Profit Lock ($)
              <input
                type="number"
                min={0}
                value={dailyProfitLockTarget}
                onChange={(e) =>
                  setDailyProfitLockTarget(
                    parseSafeNumber(e.target.value, dailyProfitLockTarget)
                  )
                }
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-4 pt-2 text-xs text-zinc-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newsLockoutActive}
                onChange={(e) => setNewsLockoutActive(e.target.checked)}
              />
              High-Impact News Lockout (50% Lot)
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={safeQuarterMode}
                onChange={(e) => setSafeQuarterMode(e.target.checked)}
              />
              Safe Quarter Lot (25%)
            </label>
          </div>
        </div>
      </section>
    </main>
  );
}
