'use client';

import type { CoinConfig } from '@/lib/types';
import { useWebSocket } from './useWebSocket';

export function useBitget(coins: CoinConfig[]) {
  const args = coins.map(c => ({ instType: 'SPOT', channel: 'ticker', instId: c.bitget }));

  return useWebSocket({
    url: 'wss://ws.bitget.com/v2/ws/public',
    onOpen: (sock) => {
      for (let i = 0; i < args.length; i += 100) {
        sock.send(JSON.stringify({ op: 'subscribe', args: args.slice(i, i + 100) }));
      }
    },
    pingMessage: JSON.stringify({ op: 'ping' }),
    pingIntervalMs: 30000,
    parseMessage: (text) => {
      try {
        if (text === 'pong') return null;
        const msg = JSON.parse(text);
        if (!msg.data?.[0]?.lastPr || !msg.arg?.instId) return null;
        const symbol = (msg.arg.instId as string).replace('USDT', '');
        return [{ symbol, price: parseFloat(msg.data[0].lastPr) }];
      } catch {
        return null;
      }
    },
  });
}
