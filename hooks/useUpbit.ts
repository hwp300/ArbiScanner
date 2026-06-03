'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { CoinConfig } from '@/lib/types';

const MAX_CODES = 200; // 업비트 구독 제한

interface UpbitState {
  trade: Record<string, number | null>;
  bid: Record<string, number | null>;
  ask: Record<string, number | null>;
  usdtKrw: number | null;
  connected: boolean;
}

export function useUpbit(coins: CoinConfig[]) {
  const [state, setState] = useState<UpbitState>({
    trade: {}, bid: {}, ask: {}, usdtKrw: null, connected: false,
  });
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 최대 200개 제한
  const limited = coins.slice(0, MAX_CODES);
  const tickerCodes = ['KRW-USDT', ...limited.map(c => c.upbit)];
  const orderbookCodes = limited.map(c => c.upbit);

  const tickerCodesRef = useRef(tickerCodes);
  tickerCodesRef.current = tickerCodes;
  const orderbookCodesRef = useRef(orderbookCodes);
  orderbookCodesRef.current = orderbookCodes;

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket('wss://api.upbit.com/websocket/v1');
    wsRef.current = ws;

    ws.onopen = () => {
      setState(prev => ({ ...prev, connected: true }));
      ws.send(JSON.stringify([
        { ticket: 'arbi-scanner' },
        { type: 'ticker', codes: tickerCodesRef.current },
        { type: 'orderbook', codes: orderbookCodesRef.current },
      ]));
    };

    ws.onmessage = async (event) => {
      const text = event.data instanceof Blob
        ? await (event.data as Blob).text()
        : String(event.data);
      try {
        const msg = JSON.parse(text);

        if (msg.type === 'ticker') {
          const symbol = msg.code === 'KRW-USDT' ? '__USDT__' : msg.code.replace('KRW-', '');
          setState(prev => ({
            ...prev,
            trade: { ...prev.trade, [symbol]: msg.trade_price },
            usdtKrw: msg.code === 'KRW-USDT' ? msg.trade_price : prev.usdtKrw,
          }));
        } else if (msg.type === 'orderbook' && msg.orderbook_units?.length) {
          const symbol = msg.code.replace('KRW-', '');
          setState(prev => ({
            ...prev,
            bid: { ...prev.bid, [symbol]: msg.orderbook_units[0].bid_price },
            ask: { ...prev.ask, [symbol]: msg.orderbook_units[0].ask_price },
          }));
        }
      } catch {}
    };

    ws.onclose = () => {
      setState(prev => ({ ...prev, connected: false }));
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

  return state;
}
