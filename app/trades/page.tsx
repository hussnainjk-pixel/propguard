'use client';

import React, { useState } from 'react';

interface TradeEntry {
  id: number;
  symbol: string;
  pnl: number;
  setup: string;
}

export default function TradesPage() {
  const [trades, setTrades] = useState<TradeEntry[]>([
    { id: 1, symbol: 'XAUUSD', pnl: 320, setup: 'London Liquidity Sweep + FVG' },
    { id: 2, symbol: 'XAUUSD', pnl: -150, setup: 'NY Silver Bullet' },
  ]);
  const [symbol, setSymbol] = useState('XAUUSD');
  const [pnl, setPnl] = useState(0);
  const [setup, setSetup] = useState('IFVG + Volume Profile POC');

  const addTrade = (e: React.FormEvent) => {
    e.preventDefault();
    setTrades([{ id: Date.now(), symbol, pnl, setup }, ...trades]);
    setPnl(0);
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">Trade Journal &amp; Tilt Log</h1>
        <p className="text-sm text-zinc-400">
          Log executed trades to track daily P&amp;L and consecutive losses
        </p>
      </header>

      <form
        onSubmit={addTrade}
        className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 md:grid-cols-4"
      >
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          placeholder="XAUUSD"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
        />
        <input
          type="number"
          value={pnl}
          onChange={(e) => setPnl(Number(e.target.value) || 0)}
          placeholder="P&L ($)"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
        />
        <input
          type="text"
          value={setup}
          onChange={(e) => setSetup(e.target.value)}
          placeholder="Setup notes"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
        />
        <button
          type="submit"
          className="rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-white"
        >
          Log Trade
        </button>
      </form>

      <div className="space-y-2">
        {trades.map((trade) => (
          <div
            key={trade.id}
            className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm"
          >
            <div>
              <span className="font-semibold">{trade.symbol}</span>
              <span className="ml-3 text-xs text-zinc-400">{trade.setup}</span>
            </div>
            <span
              className={`font-mono font-semibold ${
                trade.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
