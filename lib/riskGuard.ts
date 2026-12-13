export type DrawdownType = 'static' | 'trailing';

export type InstrumentSymbol = 'XAUUSD' | 'EURUSD' | 'GBPUSD' | string;

export interface PropAccountConfig {
  accountSize?: number;
  startingBalance?: number;
  currentBalance: number;
  equity?: number;
  dailyStartBalance?: number;
  highWaterMark?: number;
  peakEquity?: number;
  dailyLossLimit: number;
  maxDrawdownLimit: number;
  drawdownType: DrawdownType;
  dailyRealizedPnl?: number;
  consecutiveLosses?: number;
  maxConsecutiveLossesBeforeTilt?: number;
  dailyProfitLockTarget?: number;
  newsLockoutActive?: boolean;
  [key: string]: unknown;
}

export interface RiskMetrics {
  dailyCushion: number;
  maxCushion: number;
  trueUsableBuffer: number;
  isTiltLocked: boolean;
  isDailyProfitLocked: boolean;
  canTrade: boolean;
  blockReasons: string[];
  statusBanner: string;
  recommendedRiskDollars: number;
  safeQuarterLot: number;
  [key: string]: unknown;
}

export interface LotSizeInput {
  accountBalance: number;
  riskPercent: number;
  stopLossPipsOrPoints: number;
  symbol: InstrumentSymbol;
  newsActive?: boolean;
  safeQuarterMode?: boolean;
}

export function getPipOrPointValuePerLot(symbol: InstrumentSymbol): number {
  const normalized = symbol.toUpperCase().replace('/', '');
  if (normalized === 'XAUUSD' || normalized === 'GOLD') {
    return 10;
  }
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
    lots *= 0.5;
  }

  if (safeQuarterMode) {
    lots *= 0.25;
  }

  const rounded = Math.floor(lots * 100) / 100;
  return Math.max(0.01, rounded);
}

export function evaluateRiskGuard(config: PropAccountConfig): RiskMetrics {
  const baseAccountSize =
    config.accountSize ?? config.startingBalance ?? config.currentBalance ?? 0;
  const currentBalance = config.currentBalance ?? baseAccountSize;
  const effectiveEquity = Math.min(
    currentBalance,
    typeof config.equity === 'number' ? config.equity : currentBalance
  );

  const inferredDailyPnl =
    typeof config.dailyRealizedPnl === 'number'
      ? config.dailyRealizedPnl
      : typeof config.dailyStartBalance === 'number'
      ? currentBalance - config.dailyStartBalance
      : 0;

  const dailyUsed = Math.max(0, -inferredDailyPnl);
  const dailyCushion = Math.max(0, (config.dailyLossLimit ?? 0) - dailyUsed);

  const trailingPeakSource =
    config.highWaterMark ?? config.peakEquity ?? currentBalance;
  const referencePeak =
    config.drawdownType === 'trailing'
      ? Math.max(baseAccountSize, trailingPeakSource)
      : baseAccountSize;

  const drawdownFloor = referencePeak - (config.maxDrawdownLimit ?? 0);
  const maxCushion = Math.max(0, effectiveEquity - drawdownFloor);

  const trueUsableBuffer = Math.max(0, Math.min(dailyCushion, maxCushion));

  const consecutiveLosses = config.consecutiveLosses ?? 0;
  const maxConsecutiveLossesBeforeTilt =
    config.maxConsecutiveLossesBeforeTilt ?? 2;

  const isTiltLocked = consecutiveLosses >= maxConsecutiveLossesBeforeTilt;
  const isDailyProfitLocked =
    typeof config.dailyProfitLockTarget === 'number' &&
    config.dailyProfitLockTarget > 0 &&
    inferredDailyPnl >= config.dailyProfitLockTarget;

  const newsLockoutActive = Boolean(config.newsLockoutActive);

  const blockReasons: string[] = [];
  if (isTiltLocked) {
    blockReasons.push(
      `Tilt-Shield active (${consecutiveLosses} consecutive losses)`
    );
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

  const statusBanner = canTrade
    ? `All Guardrails Clear — $${trueUsableBuffer.toFixed(2)} True Usable Buffer`
    : `Trading Locked — ${blockReasons[0] ?? 'Risk limit active'}`;

  const houseMoneyMultiplier = inferredDailyPnl > 0 ? 1.15 : 1;
  const baseRisk = Math.min(trueUsableBuffer * 0.25, currentBalance * 0.01);
  const recommendedRiskDollars = canTrade
    ? Math.max(0, Number((baseRisk * houseMoneyMultiplier).toFixed(2)))
    : 0;

  const safeQuarterLot = Number(
    calculateLotSize({
      accountBalance: currentBalance,
      riskPercent: 1,
      stopLossPipsOrPoints: 20,
      symbol: 'XAUUSD',
      safeQuarterMode: true,
    }).toFixed(2)
  );

  return {
    dailyCushion: Number(dailyCushion.toFixed(2)),
    maxCushion: Number(maxCushion.toFixed(2)),
    trueUsableBuffer: Number(trueUsableBuffer.toFixed(2)),
    isTiltLocked,
    isDailyProfitLocked,
    canTrade,
    blockReasons,
    statusBanner,
    recommendedRiskDollars,
    safeQuarterLot,
  };
}
