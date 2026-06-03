import type { CoinConfig } from './types';

export const COINS: CoinConfig[] = [
  { symbol: 'BTC',  name: '비트코인',     upbit: 'KRW-BTC',  bithumb: 'BTC_KRW',  binance: 'BTCUSDT',  okx: 'BTC-USDT',  bybit: 'BTCUSDT',  bitget: 'BTCUSDT',  gate: 'BTC_USDT'  },
  { symbol: 'ETH',  name: '이더리움',     upbit: 'KRW-ETH',  bithumb: 'ETH_KRW',  binance: 'ETHUSDT',  okx: 'ETH-USDT',  bybit: 'ETHUSDT',  bitget: 'ETHUSDT',  gate: 'ETH_USDT'  },
  { symbol: 'XRP',  name: '리플',        upbit: 'KRW-XRP',  bithumb: 'XRP_KRW',  binance: 'XRPUSDT',  okx: 'XRP-USDT',  bybit: 'XRPUSDT',  bitget: 'XRPUSDT',  gate: 'XRP_USDT'  },
  { symbol: 'SOL',  name: '솔라나',      upbit: 'KRW-SOL',  bithumb: 'SOL_KRW',  binance: 'SOLUSDT',  okx: 'SOL-USDT',  bybit: 'SOLUSDT',  bitget: 'SOLUSDT',  gate: 'SOL_USDT'  },
  { symbol: 'DOGE', name: '도지코인',    upbit: 'KRW-DOGE', bithumb: 'DOGE_KRW', binance: 'DOGEUSDT', okx: 'DOGE-USDT', bybit: 'DOGEUSDT', bitget: 'DOGEUSDT', gate: 'DOGE_USDT' },
  { symbol: 'ADA',  name: '에이다',      upbit: 'KRW-ADA',  bithumb: 'ADA_KRW',  binance: 'ADAUSDT',  okx: 'ADA-USDT',  bybit: 'ADAUSDT',  bitget: 'ADAUSDT',  gate: 'ADA_USDT'  },
  { symbol: 'AVAX', name: '아발란체',    upbit: 'KRW-AVAX', bithumb: 'AVAX_KRW', binance: 'AVAXUSDT', okx: 'AVAX-USDT', bybit: 'AVAXUSDT', bitget: 'AVAXUSDT', gate: 'AVAX_USDT' },
  { symbol: 'LINK', name: '체인링크',    upbit: 'KRW-LINK', bithumb: 'LINK_KRW', binance: 'LINKUSDT', okx: 'LINK-USDT', bybit: 'LINKUSDT', bitget: 'LINKUSDT', gate: 'LINK_USDT' },
  { symbol: 'DOT',  name: '폴카닷',      upbit: 'KRW-DOT',  bithumb: 'DOT_KRW',  binance: 'DOTUSDT',  okx: 'DOT-USDT',  bybit: 'DOTUSDT',  bitget: 'DOTUSDT',  gate: 'DOT_USDT'  },
  { symbol: 'TRX',  name: '트론',        upbit: 'KRW-TRX',  bithumb: 'TRX_KRW',  binance: 'TRXUSDT',  okx: 'TRX-USDT',  bybit: 'TRXUSDT',  bitget: 'TRXUSDT',  gate: 'TRX_USDT'  },
  { symbol: 'LTC',  name: '라이트코인',  upbit: 'KRW-LTC',  bithumb: 'LTC_KRW',  binance: 'LTCUSDT',  okx: 'LTC-USDT',  bybit: 'LTCUSDT',  bitget: 'LTCUSDT',  gate: 'LTC_USDT'  },
  { symbol: 'BCH',  name: '비트코인캐시', upbit: 'KRW-BCH', bithumb: 'BCH_KRW',  binance: 'BCHUSDT',  okx: 'BCH-USDT',  bybit: 'BCHUSDT',  bitget: 'BCHUSDT',  gate: 'BCH_USDT'  },
  { symbol: 'ETC',  name: '이더리움클래식', upbit: 'KRW-ETC', bithumb: 'ETC_KRW', binance: 'ETCUSDT', okx: 'ETC-USDT',  bybit: 'ETCUSDT',  bitget: 'ETCUSDT',  gate: 'ETC_USDT'  },
  { symbol: 'NEAR', name: '니어프로토콜', upbit: 'KRW-NEAR', bithumb: 'NEAR_KRW', binance: 'NEARUSDT', okx: 'NEAR-USDT', bybit: 'NEARUSDT', bitget: 'NEARUSDT', gate: 'NEAR_USDT' },
  { symbol: 'SAND', name: '샌드박스',    upbit: 'KRW-SAND', bithumb: 'SAND_KRW', binance: 'SANDUSDT', okx: 'SAND-USDT', bybit: 'SANDUSDT', bitget: 'SANDUSDT', gate: 'SAND_USDT' },
  { symbol: 'MANA', name: '디센트럴랜드', upbit: 'KRW-MANA', bithumb: 'MANA_KRW', binance: 'MANAUSDT', okx: 'MANA-USDT', bybit: 'MANAUSDT', bitget: 'MANAUSDT', gate: 'MANA_USDT' },
  { symbol: 'ATOM', name: '코스모스',    upbit: 'KRW-ATOM', bithumb: 'ATOM_KRW', binance: 'ATOMUSDT', okx: 'ATOM-USDT', bybit: 'ATOMUSDT', bitget: 'ATOMUSDT', gate: 'ATOM_USDT' },
  { symbol: 'ALGO', name: '알고랜드',    upbit: 'KRW-ALGO', bithumb: 'ALGO_KRW', binance: 'ALGOUSDT', okx: 'ALGO-USDT', bybit: 'ALGOUSDT', bitget: 'ALGOUSDT', gate: 'ALGO_USDT' },
  { symbol: 'AXS',  name: '엑시인피니티', upbit: 'KRW-AXS', bithumb: 'AXS_KRW',  binance: 'AXSUSDT',  okx: 'AXS-USDT',  bybit: 'AXSUSDT',  bitget: 'AXSUSDT',  gate: 'AXS_USDT'  },
  { symbol: 'UNI',  name: '유니스왑',    upbit: 'KRW-UNI',  bithumb: 'UNI_KRW',  binance: 'UNIUSDT',  okx: 'UNI-USDT',  bybit: 'UNIUSDT',  bitget: 'UNIUSDT',  gate: 'UNI_USDT'  },
];
