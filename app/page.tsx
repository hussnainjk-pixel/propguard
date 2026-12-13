"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Calculator,
  Flame,
  Newspaper,
  Trophy,
  Database,
} from "lucide-react";
import {
  DrawdownType,
  evaluateRiskGuard,
  InstrumentSymbol,
} from "@/lib/riskGuard";
import { getSupabaseClient } from "@/lib/supabaseClient";

export default function PropGuardHomePage() {
  const [startingBalance, setStartingBalance] = useState<number>(25000);
  const [currentBalance, setCurrentBalance] = useState<number>(24750);
  const [dailyStartBalance, setDailyStartBalance] = useState<number>(24950);
  const [highWaterMark, setHighWaterMark] = useState<number>(25150);
  const [dailyLossLimit, setDailyLossLimit] = useState<number>(1250);
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState<number>(2500);
  const [drawdownType, setDrawdownType] = useState<DrawdownType>("static");
  const [plannedRiskUsd, setPlannedRiskUsd] = useState<number>(150);
  const [consecutiveLosses, setConsecutiveLosses] = useState<number>(0);
  const [newsMode, setNewsMode] = useState<boolean>(false);
  const [dailyProfitUsd, setDailyProfitUsd] = useState<number>(0);
  const [dailyProfitTargetUsd, setDailyProfitTargetUsd] = useState<number>(600);
  const [instrument, setInstrument] = useState<InstrumentSymbol>("XAUUSD");
  const [stopLossPips, setStopLossPips] = useState<number>(30);

  const supabaseConnected = Boolean(getSupabaseClient());

  const guard = useMemo(
    () =>
      evaluateRiskGuard({
        startingBalance,
        currentBalance,
        dailyStartBalance,
        highWaterMark,
        dailyLossLimit,
        maxDrawdownLimit,
        drawdownType,
        plannedRiskUsd,
        consecutiveLosses,
        newsMode,
        dailyProfitUsd,
        dailyProfitTargetUsd,
        instrument,
        stopLossPips,
      }),
    [
      startingBalance,
      currentBalance,
      dailyStartBalance,
      highWaterMark,
      dailyLossLimit,
      maxDrawdownLimit,
      drawdownType,
      plannedRiskUsd,
      consecutiveLosses,
      newsMode,
      dailyProfitUsd,
      dailyProfitTargetUsd,
      instrument,
      stopLossPips,
    ]
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            PropGuard • Vercel Ready
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Prop-Firm Risk & Drawdown Guard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Real-time drawdown buffer, lot sizing, and session lockouts for XAU/USD & FX.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0E1015] px-3.5 py-2 text-xs text-zinc-300">
          <Database className="h-4 w-4 text-emerald-400" />
          <span>{supabaseConnected ? "Supabase Env Connected" : "Local Demo Mode (No Env Keys Set)"}</span>
        </div>
      </header>

      <section
        className={`mb-6 flex items-center justify-between rounded-2xl border px-4 py-3.5 text-sm ${
          guard.canTrade
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
            : "border-rose-500/30 bg-rose-500/10 text-rose-200"
        }`}
      >
        <div className="flex items-center gap-2.5 font-medium">
          {guard.canTrade ? (
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400" />
          )}
          <span>{guard.statusBanner}</span>
        </div>
        <span className="hidden font-mono text-xs uppercase tracking-wider sm:inline">
          {guard.canTrade ? "STATUS: CLEAR" : "STATUS: LOCKED"}
        </span>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0E1015] p-4">
          <p className="text-xs text-zinc-400">Daily Buffer Left</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white">
            ${guard.dailyBufferRemaining.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Daily Limit: ${dailyLossLimit.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0E1015] p-4">
          <p className="text-xs text-zinc-400">Max Buffer Left ({drawdownType})</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white">
            ${guard.maxBufferRemaining.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Floor: ${guard.maxDrawdownFloor.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0E1015] p-4">
          <p className="text-xs text-zinc-400">True Usable Buffer</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-400">
            ${guard.trueUsableBuffer.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Min of Daily & Max cushion</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0E1015] p-4">
          <p className="text-xs text-zinc-400">Recommended Lot ({instrument})</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-sky-400">
            {guard.recommendedLotSize.toFixed(2)} lots
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            25% Safe Lot: {guard.safe25PctLotSize.toFixed(2)} lots
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#0E1015] p-5">
          <h2 className="flex items-center gap-2 text-base font-medium text-white">
            <Calculator className="h-4 w-4 text-sky-400" />
            Account & Drawdown Inputs
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs text-zinc-400">
              Starting Balance ($)
              <input
                type="number"
                value={startingBalance}
                onChange={(e) => setStartingBalance(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Current Balance ($)
              <input
                type="number"
                value={currentBalance}
                onChange={(e) => setCurrentBalance(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Daily Start Balance ($)
              <input
                type="number"
                value={dailyStartBalance}
                onChange={(e) => setDailyStartBalance(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              High Water Mark ($)
              <input
                type="number"
                value={highWaterMark}
                onChange={(e) => setHighWaterMark(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Daily Loss Limit ($)
              <input
                type="number"
                value={dailyLossLimit}
                onChange={(e) => setDailyLossLimit(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Max Drawdown Limit ($)
              <input
                type="number"
                value={maxDrawdownLimit}
                onChange={(e) => setMaxDrawdownLimit(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Drawdown Type
              <select
                value={drawdownType}
                onChange={(e) => setDrawdownType(e.target.value as DrawdownType)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
              >
                <option value="static">Static</option>
                <option value="trailing">Trailing</option>
              </select>
            </label>

            <label className="block text-xs text-zinc-400">
              Instrument
              <select
                value={instrument}
                onChange={(e) => setInstrument(e.target.value as InstrumentSymbol)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
              >
                <option value="XAUUSD">XAU/USD (Gold)</option>
                <option value="EURUSD">EUR/USD</option>
                <option value="GBPUSD">GBP/USD</option>
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0E1015] p-5">
          <h2 className="flex items-center gap-2 text-base font-medium text-white">
            <Flame className="h-4 w-4 text-amber-400" />
            Trade Risk & Lockout Controls
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs text-zinc-400">
              Planned Trade Risk ($)
              <input
                type="number"
                value={plannedRiskUsd}
                onChange={(e) => setPlannedRiskUsd(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Stop Loss (Pips / Units)
              <input
                type="number"
                value={stopLossPips}
                onChange={(e) => setStopLossPips(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Consecutive Losses (Tilt ≥ 2)
              <input
                type="number"
                min={0}
                value={consecutiveLosses}
                onChange={(e) => setConsecutiveLosses(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              />
            </label>

            <label className="block text-xs text-zinc-400">
              Daily Profit ($) / Target ($)
              <div className="mt-1.5 flex gap-2">
                <input
                  type="number"
                  value={dailyProfitUsd}
                  onChange={(e) => setDailyProfitUsd(Number(e.target.value) || 0)}
                  placeholder="Profit"
                  className="w-1/2 rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
                />
                <input
                  type="number"
                  value={dailyProfitTargetUsd}
                  onChange={(e) => setDailyProfitTargetUsd(Number(e.target.value) || 0)}
                  placeholder="Target"
                  className="w-1/2 rounded-xl border border-white/10 bg-[#13161E] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setNewsMode((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                newsMode
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/10 bg-[#13161E] text-zinc-300 hover:border-white/20"
              }`}
            >
              <Newspaper className="h-4 w-4" />
              News Lockout / Half-Risk: {newsMode ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => setDailyProfitUsd(dailyProfitTargetUsd)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#13161E] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/20"
            >
              <Trophy className="h-4 w-4 text-emerald-400" />
              Simulate Hit Daily Target
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
