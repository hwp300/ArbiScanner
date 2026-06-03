'use client';

import { useEffect, useRef, useState } from 'react';
import type { CoinConfig } from '@/lib/types';

export function useBybit(coins: CoinConfig[]) {
  const [prices, setPrices] = useState<Record<string, number | null>>({});
  const [connected, setConnected] = useState(false);
  const symbolSetRef = useRef<Set<string>>(new Set());
  symbolSetRef.current = new Set(coins.map(c => c.symbol));

  useEffect(() => {
    let cancelled = false;

    const fetchPrices = async () => {
      try {
        const res = await fetch('https://api.bybit.com/v5/market/tickers?category=spot');
        if (!res.ok) throw new Error('fetch failed');
        const json = await res.json();
        if (json.retCode !== 0 || !Array.isArray(json.result?.list)) throw new Error('bad response');

        const next: Record<string, number | null> = {};
        for (const ticker of json.result.list) {
          const symbol = (ticker.symbol as string).replace('USDT', '');
          if (symbolSetRef.current.has(symbol)) {
            const price = parseFloat(ticker.lastPrice);
            if (!isNaN(price)) next[symbol] = price;
          }
        }
        if (!cancelled) {
          setPrices(next);
          setConnected(true);
        }
      } catch {
        if (!cancelled) setConnected(false);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 3000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { prices, connected };
}
