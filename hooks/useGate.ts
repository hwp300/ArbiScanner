'use client';

import type { CoinConfig } from '@/lib/types';
import { useWebSocket } from './useWebSocket';

export function useGate(coins: CoinConfig[]) {
  const payload = coins.map(c => c.gate);

  return useWebSocket({
    url: 'wss://api.gateio.ws/ws/v4/',
    onOpen: (sock) => {
      // 100개씩 나눠서 구독
      for (let i = 0; i < payload.length; i += 100) {
        sock.send(JSON.stringify({
          time: Math.floor(Date.now() / 1000),
          channel: 'spot.tickers',
          event: 'subscribe',
          payload: payload.slice(i, i + 100),
        }));
      }
    },
    parseMessage: (text) => {
      try {
        const msg = JSON.parse(text);
        if (msg.channel !== 'spot.tickers' || msg.event !== 'update') return null;
        const symbol = (msg.result.currency_pair as string).replace('_USDT', '');
        const price = parseFloat(msg.result.last);
        if (isNaN(price)) return null;
        return [{ symbol, price }];
      } catch {
        return null;
      }
    },
  });
}
