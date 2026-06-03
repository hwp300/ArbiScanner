'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CoinConfig } from '@/lib/types';

// !miniTicker@arr: 바이낸스 전체 코인 한 번에 수신 (구독 목록 불필요)
export function useBinance(coins: CoinConfig[]) {
  const [prices, setPrices] = useState<Record<string, number | null>>({});
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const symbolSetRef = useRef<Set<string>>(new Set());
  symbolSetRef.current = new Set(coins.map(c => c.symbol));

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    const ws = new WebSocket('wss://stream.binance.com:9443/ws/!miniTicker@arr');
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onmessage = (event) => {
      try {
        const arr = JSON.parse(event.data as string);
        if (!Array.isArray(arr)) return;
        const next: Record<string, number> = {};
        for (const t of arr) {
          if (!t.s || !t.c || !t.s.endsWith('USDT')) continue;
          const sym = (t.s as string).slice(0, -4);
          if (!symbolSetRef.current.has(sym)) continue;
          const p = parseFloat(t.c);
          if (!isNaN(p)) next[sym] = p;
        }
        if (Object.keys(next).length) setPrices(prev => ({ ...prev, ...next }));
      } catch {}
    };

    ws.onclose = () => {
      setConnected(false);
      timerRef.current = setTimeout(connect, 3000);
    };
    ws.onerror = () => ws.close();
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { prices, connected };
}
