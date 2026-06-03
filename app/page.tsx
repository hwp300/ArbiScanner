'use client';

import { useState } from 'react';
import { useCoinList } from '@/hooks/useCoinList';
import { usePrices } from '@/hooks/usePrices';
import { useWalletStatus } from '@/hooks/useWalletStatus';
import { GapTable } from '@/components/GapTable';
import { GapCards } from '@/components/GapCards';
import { FilterBar } from '@/components/FilterBar';
import type { CoinConfig } from '@/lib/types';

const EXCHANGE_LABELS: Record<string, string> = {
  upbit: '업비트', bithumb: '빗썸',
  binance: '바이낸스', okx: 'OKX',
  bybit: '바이비트', bitget: '비트겟', gate: '게이트',
};

// coins.length가 바뀔 때 key로 전체 재마운트 → 새 구독 목록으로 재연결
function PricesView({ coins }: { coins: CoinConfig[] }) {
  const [minGap, setMinGap] = useState(0);
  const [sortBy, setSortBy] = useState<'maxGap' | 'symbol' | 'upbit'>('maxGap');
  const { rows, exchangeRate, connected } = usePrices(coins);
  const walletStatus = useWalletStatus(coins);

  const connectedCount = Object.values(connected).filter(Boolean).length;
  const totalCount = Object.keys(connected).length;
  const visibleCount = rows.filter(r => minGap === 0 || (r.maxGap ?? -999) >= minGap).length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">

      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 h-14 flex items-center gap-3">

          <div className="shrink-0">
            <span className="text-base font-bold tracking-tight">KIMCHI RADAR</span>
            <span className="hidden sm:inline text-zinc-600 text-xs ml-2">KR Arbitrage Scanner</span>
          </div>

          <div className="hidden md:flex items-center gap-3 ml-3">
            {Object.entries(connected).map(([key, ok]) => (
              <div key={key} className="flex items-center gap-1 text-xs">
                <span className={`w-1.5 h-1.5 rounded-full transition-colors ${ok ? 'bg-emerald-400' : 'bg-zinc-700'}`} />
                <span className={ok ? 'text-zinc-400' : 'text-zinc-700'}>{EXCHANGE_LABELS[key]}</span>
              </div>
            ))}
          </div>

          <div className="flex md:hidden items-center gap-1.5 ml-2 text-xs">
            <span className={`w-1.5 h-1.5 rounded-full ${connectedCount === totalCount ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            <span className="text-zinc-400">{connectedCount}/{totalCount} 연결</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            {exchangeRate != null && (
              <span className="hidden sm:block text-xs text-zinc-500">
                USDT/KRW&nbsp;
                <span className="font-mono text-zinc-200 font-medium">{exchangeRate.toFixed(1)}</span>원
              </span>
            )}
            <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
              connectedCount === totalCount
                ? 'bg-emerald-400/10 text-emerald-400 ring-1 ring-emerald-400/20'
                : 'bg-amber-400/10 text-amber-400 ring-1 ring-amber-400/20'
            }`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              LIVE {connectedCount}/{totalCount}
            </span>
            <span className="hidden sm:block text-xs text-zinc-600">
              {coins.length}코인
            </span>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="max-w-[1440px] mx-auto px-4 py-5">

        <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-4 text-xs text-zinc-600">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-sm bg-rose-400/20 ring-1 ring-rose-400/40" />
            김치프리미엄: 해외매수 → 국내매도
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-sm bg-sky-400/20 ring-1 ring-sky-400/40" />
            역프리미엄: 국내매수 → 해외매도
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-rose-400/60 inline-block" />
            입금/출금막힘 = 실현 불가
          </span>
          {exchangeRate != null && (
            <span className="ml-auto text-zinc-700 hidden lg:block">
              갭% 기준: 매수1호가(bid) · 환율 {exchangeRate.toFixed(1)}원
            </span>
          )}
        </div>

        <FilterBar
          minGap={minGap}
          onMinGapChange={setMinGap}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          coinCount={visibleCount}
        />

        <div className="lg:hidden">
          <GapCards rows={rows} sortBy={sortBy} minGap={minGap} walletStatus={walletStatus} />
        </div>

        <div className="hidden lg:block rounded-xl border border-zinc-800 overflow-hidden bg-zinc-900 shadow-xl shadow-black/30">
          <GapTable rows={rows} sortBy={sortBy} minGap={minGap} walletStatus={walletStatus} />
        </div>
      </main>
    </div>
  );
}

export default function Home() {
  const coins = useCoinList();
  return <PricesView key={coins.length} coins={coins} />;
}
