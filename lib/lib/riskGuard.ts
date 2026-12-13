export type DrawdownType = 'static' | 'trailing';

export type InstrumentSymbol = 'XAUUSD' | 'EURUSD' | 'GBPUSD' | string;

export interface PropAccountConfig {
  accountSize: number;
  currentBalance: number;
  equity: number;
  dailyLossLimit: number; // Dollar amount or % converted to dollars
  maxDrawdownLimit: number; // Dollar amount or % converted to dollars
  drawdownType: DrawdownType;
  peakEquity?: number;
  dailyRealizedPnl: number;
  consecutiveLosses: number;
  maxConsecutiveLossesBeforeTilt: number; // e.g., 2
  dailyProfitLockTarget?: number; // Optional dollar target to lock gains
  newsLockoutActive?: boolean;
}

export interface RiskMetrics {
  dailyCushion: number;
  maxCushion: number;
  trueUsableBuffer: number;
  isTiltLocked: boolean;
  isDailyProfitLocked: boolean;
  canTrade: boolean;
  blockReasons: string[];
  recommendedRiskDollars: number;
  safeQuarterLot: number;
}

export interface LotSizeInput {
  accountBalance: number;
  riskPercent: number; // e.g., 1 for 1%
  stopLossPipsOrPoints: number;
  symbol: InstrumentSymbol;
  newsActive?: boolean;
  safeQuarterMode?: boolean; // 25% of calculated lot size
}

export function getPipOrPointValuePerLot(symbol: InstrumentSymbol): number {
  const normalized = symbol.toUpperCase().replace('/', '');
  // Standard Gold (XAUUSD): 100 oz/lot -> $1.00 per $0.01 move (or $10 per $0.10 / 10 pips)
  if (normalized === 'XAUUSD' || normalized === 'GOLD') {
    return 10; // $10 per 1.00 dollar/10-pip unit on 1.00 standard lot
  }
  // Standard 5-digit USD quote Forex pairs (EURUSD, GBPUSD): ~$10 per pip on 1.00 standard lot
  return 10;
}

export function calculateLotSize(input: LotSizeInput): number {
  const {
    accountBalance,
    riskPercent,
    stopLossPipsOrPoints,
    symbol,
    newsActive = false,
    safeQuarterMode = false,
  } = input;

  if (accountBalance <= 0 || riskPercent <= 0 || stopLossPipsOrPoints <= 0) {
    return 0.01;
  }

  const riskDollars = (accountBalance * riskPercent) / 100;
  const valuePerUnitPerLot = getPipOrPointValuePerLot(symbol);
  let lots = riskDollars / (stopLossPipsOrPoints * valuePerUnitPerLot);

  if (newsActive) {
    lots *= 0.5; // Halve exposure during high-impact news
  }

  if (safeQuarterMode) {
    lots *= 0.25; // 25% conservative buffer sizing
  }

  const rounded = Math.floor(lots * 100) / 100;
  return Math.max(0.01, rounded);
}

export function evaluateRiskGuard(config: PropAccountConfig): RiskMetrics {
  const {
    accountSize,
    currentBalance,
    equity,
    dailyLossLimit,
    maxDrawdownLimit,
    drawdownType,
    peakEquity,
    dailyRealizedPnl,
    consecutiveLosses,
    maxConsecutiveLossesBeforeTilt = 2,
    dailyProfitLockTarget,
    newsLockoutActive = false,
  } = config;

  const effectiveEquity = Math.min(currentBalance, equity);

  // Remaining buffer before hitting daily loss limit
  const dailyUsed = Math.max(0, -dailyRealizedPnl);
  const dailyCushion = Math.max(0, dailyLossLimit - dailyUsed);

  // Remaining buffer before hitting static or trailing max drawdown floor
  const referencePeak =
    drawdownType === 'trailing'
      ? Math.max(accountSize, peakEquity ?? currentBalance)
      : accountSize;
  const drawdownFloor = referencePeak - maxDrawdownLimit;
  const maxCushion = Math.max(0, effectiveEquity - drawdownFloor);

  const trueUsableBuffer = Math.max(0, Math.min(dailyCushion, maxCushion));

  const isTiltLocked = consecutiveLosses >= maxConsecutiveLossesBeforeTilt;
  const isDailyProfitLocked =
    typeof dailyProfitLockTarget === 'number' &&
    dailyProfitLockTarget > 0 &&
    dailyRealizedPnl >= dailyProfitLockTarget;

  const blockReasons: string[] = [];
  if (isTiltLocked) {
    blockReasons.push(`Tilt-Shield active (${consecutiveLosses} consecutive losses)`);
  }
  if (isDailyProfitLocked) {
    blockReasons.push('Daily Profit Lock reached');
  }
  if (newsLockoutActive) {
    blockReasons.push('High-impact news lockout enabled');
  }
  if (trueUsableBuffer <= 0) {
    blockReasons.push('Drawdown buffer exhausted');
  }

  const canTrade =
    !isTiltLocked &&
    !isDailyProfitLocked &&
    !newsLockoutActive &&
    trueUsableBuffer > 0;

  // House Money Ladder: slightly scale risk after green days, cap inside remaining buffer
  const houseMoneyMultiplier = dailyRealizedPnl > 0 ? 1.15 : 1;
  const baseRisk = Math.min(trueUsableBuffer * 0.25, currentBalance * 0.01);
  const recommendedRiskDollars = canTrade
    ? Math.max(0, Number((baseRisk * houseMoneyMultiplier).toFixed(2)))
    : 0;

  const safeQuarterLot = Number(
    (calculateLotSize({
      accountBalance: currentBalance,
      riskPercent: 1,
      stopLossPipsOrPoints: 20,
      symbol: 'XAUUSD',
      safeQuarterMode: true,
    })).toFixed(2)
  );

  return {
    dailyCushion: Number(dailyCushion.toFixed(2)),
    maxCushion: Number(maxCushion.toFixed(2)),
    trueUsableBuffer: Number(trueUsableBuffer.toFixed(2)),
    isTiltLocked,
    isDailyProfitLocked,
    canTrade,
    blockReasons,
    recommendedRiskDollars,
    safeQuarterLot,
  };
}
