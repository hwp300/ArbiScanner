import type { DomesticExchange, ForeignExchange } from './types';

// Trading fee rates (taker, %)
export const TRADING_FEES: Record<DomesticExchange | ForeignExchange, number> = {
  upbit:   0.05,
  bithumb: 0.04,
  binance: 0.10,
  okx:     0.08,
  bybit:   0.10,
  bitget:  0.10,
  gate:    0.20,
};

export function calcNetProfit(
  gapPct: number,
  domestic: DomesticExchange,
  foreign: ForeignExchange
): number {
  return gapPct - TRADING_FEES[domestic] - TRADING_FEES[foreign];
}
