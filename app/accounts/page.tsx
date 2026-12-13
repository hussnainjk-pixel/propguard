'use client';

import React, { useState } from 'react';
import { DrawdownType } from '@/lib/riskGuard';

export default function AccountsPage() {
  const [firmName, setFirmName] = useState('Funding Pips 25K');
  const [drawdownType, setDrawdownType] = useState<DrawdownType>('static');
  const [dailyLossPct, setDailyLossPct] = useState(5);
  const [maxLossPct, setMaxLossPct] = useState(10);
  const [savedMessage, setSavedMessage] = useState('');

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">Prop Account Rules</h1>
        <p className="text-sm text-zinc-400">
          Configure firm drawdown rules and daily loss limits
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <label className="block text-xs text-zinc-400">
          Account Label
          <input
            type="text"
            value={firmName}
            onChange={(e) => setFirmName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="block text-xs text-zinc-400">
            Drawdown Model
            <select
              value={drawdownType}
              onChange={(e) => setDrawdownType(e.target.value as DrawdownType)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            >
              <option value="static">Static</option>
              <option value="trailing">Trailing</option>
            </select>
          </label>

          <label className="block text-xs text-zinc-400">
            Daily Loss Limit (%)
            <input
              type="number"
              value={dailyLossPct}
              onChange={(e) => setDailyLossPct(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
          </label>

          <label className="block text-xs text-zinc-400">
            Max Drawdown (%)
            <input
              type="number"
              value={maxLossPct}
              onChange={(e) => setMaxLossPct(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() =>
            setSavedMessage(
              `Saved rules for ${firmName} (${drawdownType.toUpperCase()} ${dailyLossPct}%/${maxLossPct}%)`
            )
          }
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          Save Account Profile
        </button>

        {savedMessage && (
          <p className="text-xs text-emerald-400">{savedMessage}</p>
        )}
      </section>
    </main>
  );
}
