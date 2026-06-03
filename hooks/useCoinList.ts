'use client';

import { useState, useEffect } from 'react';
import { COINS as FALLBACK } from '@/lib/coins';
import type { CoinConfig } from '@/lib/types';

export function useCoinList(): CoinConfig[] {
  const [coins, setCoins] = useState<CoinConfig[]>(FALLBACK);

  useEffect(() => {
    fetch('https://api.upbit.com/v1/market/all?isDetails=false')
      .then(r => r.json())
      .then((markets: { market: string; korean_name: string }[]) => {
        const krw = markets
          .filter(m => m.market.startsWith('KRW-'))
          .map(m => {
            const sym = m.market.slice(4); // 'KRW-' 제거
            return {
              symbol: sym,
              name: m.korean_name,
              upbit: m.market,
              bithumb: `${sym}_KRW`,
              binance: `${sym}USDT`,
              okx: `${sym}-USDT`,
              bybit: `${sym}USDT`,
              bitget: `${sym}USDT`,
              gate: `${sym}_USDT`,
            } satisfies CoinConfig;
          });
        if (krw.length > 0) setCoins(krw);
      })
      .catch(() => {});
  }, []);

  return coins;
}
