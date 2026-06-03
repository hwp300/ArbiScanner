'use client';

import { useEffect, useRef, useState } from 'react';
import type { CoinConfig, CoinWalletMap } from '@/lib/types';

export function useWalletStatus(coins: CoinConfig[]): CoinWalletMap {
  const [status, setStatus] = useState<CoinWalletMap>({});
  const coinsKeyRef = useRef('');

  useEffect(() => {
    const key = coins.map(c => c.symbol).join(',');
    if (key === coinsKeyRef.current) return;
    coinsKeyRef.current = key;

    const fetchStatus = async () => {
      try {
        const res = await fetch('https://api.bithumb.com/public/assetsstatus/ALL');
        if (!res.ok) throw new Error('fetch failed');
        const json = await res.json();
        if (json.status !== '0000' || typeof json.data !== 'object') throw new Error('bad response');

        const next: CoinWalletMap = {};
        for (const coin of coins) {
          const d = json.data[coin.symbol];
          next[coin.symbol] = {
            upbit: null,
            bithumb: d
              ? { deposit: d.deposit_status === 1, withdrawal: d.withdrawal_status === 1 }
              : null,
          };
        }
        setStatus(next);
      } catch {
        // 실패 시 기존 상태 유지
      }
    };

    fetchStatus();
    const timer = setInterval(fetchStatus, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [coins]);

  return status;
}
