'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { CoinConfig } from '@/lib/types';

const MAX_REST_COINS = 30; // 빗썸 REST 호가 조회는 상위 30개만

interface BithumbState {
  trade: Record<string, number | null>;
  bid: Record<string, number | null>;
  ask: Record<string, number | null>;
  connected: boolean;
}

export function useBithumb(coins: CoinConfig[]) {
  const [state, setState] = useState<BithumbState>({
    trade: {}, bid: {}, ask: {}, connected: false,
  });
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const symbolsRef = useRef(coins.map(c => c.bithumb));
  symbolsRef.current = coins.map(c => c.bithumb);

  // WebSocket: 현재가(trade) 수신
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket('wss://pubwss.bithumb.com/pub/ws');
    wsRef.current = ws;

    ws.onopen = () => {
      setState(prev => ({ ...prev, connected: true }));
      ws.send(JSON.stringify({ type: 'ticker', symbols: symbolsRef.current, tickTypes: ['MID'] }));
    };

    ws.onmessage = async (event) => {
      const text = event.data instanceof Blob
        ? await (event.data as Blob).text()
        : String(event.data);
      try {
        const msg = JSON.parse(text);
        if (msg.type === 'ticker' && msg.content?.symbol) {
          const symbol = msg.content.symbol.replace('_KRW', '');
          const price = parseFloat(msg.content.closePrice);
          if (!isNaN(price)) {
            setState(prev => ({ ...prev, trade: { ...prev.trade, [symbol]: price } }));
          }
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

  // REST 폴링: 상위 30개 코인만 bid/ask 조회
  useEffect(() => {
    let cancelled = false;
    const topCoins = coins.slice(0, MAX_REST_COINS);

    const fetchBidAsk = async () => {
      try {
        const results = await Promise.all(
          topCoins.map(async coin => {
            const res = await fetch(
              `https://api.bithumb.com/public/orderbook/${coin.symbol}?payment_currency=KRW&count=1`
            );
            const json = await res.json();
            if (json.status !== '0000' || !json.data) return null;
            const bid = parseFloat(json.data.bids?.[0]?.price);
            const ask = parseFloat(json.data.asks?.[0]?.price);
            return {
              symbol: coin.symbol,
              bid: isNaN(bid) ? null : bid,
              ask: isNaN(ask) ? null : ask,
            };
          })
        );

        if (cancelled) return;

        const newBid: Record<string, number | null> = {};
        const newAsk: Record<string, number | null> = {};
        for (const r of results) {
          if (r) { newBid[r.symbol] = r.bid; newAsk[r.symbol] = r.ask; }
        }
        setState(prev => ({
          ...prev,
          bid: { ...prev.bid, ...newBid },
          ask: { ...prev.ask, ...newAsk },
        }));
      } catch {}
    };

    fetchBidAsk();
    const interval = setInterval(fetchBidAsk, 5000);
    return () => { cancelled = true; clearInterval(interval); };
  // coins.slice(0, 30)의 심볼이 바뀔 때만 재실행
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coins.slice(0, MAX_REST_COINS).map(c => c.symbol).join(',')]);

  return state;
}
