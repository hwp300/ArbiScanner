export interface CoinConfig {
  symbol: string;
  name: string;
  upbit: string;
  bithumb: string;
  binance: string;
  okx: string;
  bybit: string;
  bitget: string;
  gate: string;
}

export type ForeignExchange = 'binance' | 'okx' | 'bybit' | 'bitget' | 'gate';
export type DomesticExchange = 'upbit' | 'bithumb';

export interface GapResult {
  exchange: ForeignExchange;
  foreignKrw: number | null;
  upbitGap: number | null;    // bid 기반 (매수 후 빗썸 매도 기준)
  bithumbGap: number | null;
  maxGap: number | null;
}

export interface GapRow {
  coin: CoinConfig;
  // trade = 마지막 체결가, bid = 매수 1호가, ask = 매도 1호가
  upbitTrade: number | null;
  upbitBid: number | null;
  upbitAsk: number | null;
  bithumbTrade: number | null;
  bithumbBid: number | null;
  bithumbAsk: number | null;
  gaps: GapResult[];
  maxGap: number | null;
}

export interface WalletStatus {
  deposit: boolean;
  withdrawal: boolean;
}

export interface CoinWalletInfo {
  upbit: WalletStatus | null;    // null = 알 수 없음
  bithumb: WalletStatus | null;
}

export type CoinWalletMap = Record<string, CoinWalletInfo>;
