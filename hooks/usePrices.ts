'use client';

import { useMemo } from 'react';
import { calcGap } from '@/lib/gap';
import type { CoinConfig, GapRow, ForeignExchange } from '@/lib/types';
import { useUpbit } from './useUpbit';
import { useBithumb } from './useBithumb';
import { useBinance } from './useBinance';
import { useOkx } from './useOkx';
import { useBybit } from './useBybit';
import { useBitget } from './useBitget';
import { useGate } from './useGate';

const FOREIGN_EXCHANGES: ForeignExchange[] = ['binance', 'okx', 'bybit', 'bitget', 'gate'];

export function usePrices(coins: CoinConfig[]) {
  const upbit = useUpbit(coins);
  const bithumb = useBithumb(coins);
  const binance = useBinance(coins);
  const okx = useOkx(coins);
  const bybit = useBybit(coins);
  const bitget = useBitget(coins);
  const gate = useGate(coins);

  const exchangeRate = upbit.usdtKrw;

  const foreignPriceMap: Record<ForeignExchange, Record<string, number | null>> = {
    binance: binance.prices,
    okx: okx.prices,
    bybit: bybit.prices,
    bitget: bitget.prices,
    gate: gate.prices,
  };

  const rows: GapRow[] = useMemo(() => {
    return coins.map(coin => {
      const upbitForGap = upbit.bid[coin.symbol] ?? upbit.trade[coin.symbol] ?? null;
      const bithumbForGap = bithumb.bid[coin.symbol] ?? bithumb.trade[coin.symbol] ?? null;

      const gaps = FOREIGN_EXCHANGES.map(fx => {
        const foreignUsd = foreignPriceMap[fx][coin.symbol] ?? null;
        const foreignKrw = foreignUsd != null && exchangeRate != null
          ? foreignUsd * exchangeRate
          : null;

        const upbitGap = upbitForGap != null && foreignKrw != null
          ? calcGap(upbitForGap, foreignKrw)
          : null;
        const bithumbGap = bithumbForGap != null && foreignKrw != null
          ? calcGap(bithumbForGap, foreignKrw)
          : null;

        const maxGap =
          upbitGap != null && bithumbGap != null
            ? Math.max(upbitGap, bithumbGap)
            : upbitGap ?? bithumbGap;

        return { exchange: fx, foreignKrw, upbitGap, bithumbGap, maxGap };
      });

      const validGaps = gaps.map(g => g.maxGap).filter((g): g is number => g != null);
      const maxGap = validGaps.length > 0 ? Math.max(...validGaps) : null;

      return {
        coin,
        upbitTrade: upbit.trade[coin.symbol] ?? null,
        upbitBid:   upbit.bid[coin.symbol]   ?? null,
        upbitAsk:   upbit.ask[coin.symbol]   ?? null,
        bithumbTrade: bithumb.trade[coin.symbol] ?? null,
        bithumbBid:   bithumb.bid[coin.symbol]   ?? null,
        bithumbAsk:   bithumb.ask[coin.symbol]   ?? null,
        gaps,
        maxGap,
      };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    coins,
    upbit.trade, upbit.bid, upbit.ask,
    bithumb.trade, bithumb.bid, bithumb.ask,
    binance.prices, okx.prices, bybit.prices, bitget.prices, gate.prices,
    exchangeRate,
  ]);

  const connected = {
    upbit: upbit.connected,
    bithumb: bithumb.connected,
    binance: binance.connected,
    okx: okx.connected,
    bybit: bybit.connected,
    bitget: bitget.connected,
    gate: gate.connected,
  };

  return { rows, exchangeRate, connected };
}
