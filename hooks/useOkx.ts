'use client';

import type { CoinConfig } from '@/lib/types';
import { useWebSocket } from './useWebSocket';

export function useOkx(coins: CoinConfig[]) {
  const args = coins.map(c => ({ channel: 'tickers', instId: c.okx }));

  return useWebSocket({
    url: 'wss://ws.okx.com:8443/ws/v5/public',
    onOpen: (sock) => {
      // 100개씩 나눠서 구독
      for (let i = 0; i < args.length; i += 100) {
        sock.send(JSON.stringify({ op: 'subscribe', args: args.slice(i, i + 100) }));
      }
    },
    pingMessage: JSON.stringify({ op: 'ping' }),
    pingIntervalMs: 25000,
    parseMessage: (text) => {
      try {
        const msg = JSON.parse(text);
        if (!msg.data?.[0]?.last || !msg.arg?.instId) return null;
        const symbol = msg.arg.instId.replace('-USDT', '');
        return [{ symbol, price: parseFloat(msg.data[0].last) }];
      } catch {
        return null;
      }
    },
  });
}
