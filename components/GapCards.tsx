'use client';

import type { GapRow, ForeignExchange, CoinWalletMap, WalletStatus } from '@/lib/types';
import { TRADING_FEES } from '@/lib/fees';

const FX_CONFIG: Record<ForeignExchange, { label: string; dot: string }> = {
  binance: { label: '바이낸스', dot: 'bg-amber-400'   },
  okx:     { label: 'OKX',     dot: 'bg-violet-400'  },
  bybit:   { label: '바이비트', dot: 'bg-orange-400'  },
  bitget:  { label: '비트겟',  dot: 'bg-emerald-400' },
  gate:    { label: '게이트',  dot: 'bg-pink-400'    },
};

interface Props {
  rows: GapRow[];
  sortBy: 'maxGap' | 'symbol' | 'upbit';
  minGap: number;
  walletStatus: CoinWalletMap;
}

export function GapCards({ rows, sortBy, minGap, walletStatus }: Props) {
  const filtered = rows
    .filter(row => minGap === 0 || (row.maxGap ?? -999) >= minGap)
    .sort((a, b) => {
      if (sortBy === 'maxGap') return (b.maxGap ?? -999) - (a.maxGap ?? -999);
      if (sortBy === 'symbol') return a.coin.symbol.localeCompare(b.coin.symbol);
      return (b.upbitBid ?? b.upbitTrade ?? 0) - (a.upbitBid ?? a.upbitTrade ?? 0);
    });

  if (filtered.length === 0) {
    return (
      <p className="text-center py-16 text-zinc-600 text-sm">조건에 맞는 코인이 없습니다</p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {filtered.map(row => (
        <GapCard key={row.coin.symbol} row={row}
          coinWallet={walletStatus[row.coin.symbol] ?? null} />
      ))}
    </div>
  );
}

function GapCard({ row, coinWallet }: { row: GapRow; coinWallet: { upbit: WalletStatus | null; bithumb: WalletStatus | null } | null }) {
  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4 hover:border-zinc-700 transition-colors">
      {/* 코인 + 최대갭 */}
      <div className="flex items-start justify-between gap-2 mb-3 overflow-hidden">
        <div className="min-w-0">
          <span className="font-bold text-base text-zinc-100 block">{row.coin.symbol}</span>
          <span className="text-zinc-500 text-xs block truncate">{row.coin.name}</span>
        </div>
        {row.maxGap != null && <GapBadge value={row.maxGap} large />}
      </div>

      {/* 업비트 | 빗썸 가격 */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <PriceBox
          label="업비트" labelColor="text-blue-400"
          bid={row.upbitBid} ask={row.upbitAsk} trade={row.upbitTrade}
          wallet={coinWallet?.upbit ?? null}
        />
        <PriceBox
          label="빗썸" labelColor="text-red-400"
          bid={row.bithumbBid} ask={row.bithumbAsk} trade={row.bithumbTrade}
          wallet={coinWallet?.bithumb ?? null}
        />
      </div>

      {/* 해외거래소별 갭 */}
      <div className="border-t border-zinc-800 pt-3 space-y-2">
        {row.gaps.map(gap => {
          const cfg = FX_CONFIG[gap.exchange];
          const isUpbit = (gap.upbitGap ?? -Infinity) >= (gap.bithumbGap ?? -Infinity);
          const bestGap = Math.max(gap.upbitGap ?? -Infinity, gap.bithumbGap ?? -Infinity);
          const best = isFinite(bestGap) ? bestGap : null;
          const domestic = isUpbit ? 'upbit' : 'bithumb';
          const net = best != null
            ? best - TRADING_FEES[domestic] - TRADING_FEES[gap.exchange]
            : null;

          const domLabel = isUpbit ? '업비트' : '빗썸';
          const dirLabel = best != null && best >= 0
            ? `${cfg.label}매수→${domLabel}매도`
            : `${domLabel}매수→${cfg.label}매도`;

          const domesticWallet = isUpbit ? (coinWallet?.upbit ?? null) : (coinWallet?.bithumb ?? null);
          const isBlocked = best != null && domesticWallet != null && (
            best >= 0 ? !domesticWallet.deposit : !domesticWallet.withdrawal
          );
          const blockLabel = best != null && best >= 0 ? '입금막힘' : '출금막힘';

          return (
            <div key={gap.exchange} className="flex items-center justify-between gap-2 text-xs overflow-hidden">
              <div className="flex items-center gap-1.5 min-w-0 shrink overflow-hidden">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
                <span className={`truncate ${isUpbit ? 'text-blue-400/50' : 'text-red-400/50'}`}>
                  {best != null ? dirLabel : cfg.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {best != null ? (
                  <>
                    <GapBadge value={best} dimmed={isBlocked} />
                    {isBlocked
                      ? <span className="text-rose-500/70 whitespace-nowrap">{blockLabel}</span>
                      : net != null && (
                        <span className={`tabular-nums whitespace-nowrap ${net > 0 ? 'text-emerald-500/80' : 'text-zinc-700'}`}>
                          {net > 0 ? '+' : ''}{net.toFixed(2)}%
                        </span>
                      )
                    }
                  </>
                ) : (
                  <span className="text-zinc-700">—</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PriceBox({ label, labelColor, bid, ask, trade, wallet }: {
  label: string; labelColor: string;
  bid: number | null; ask: number | null; trade: number | null;
  wallet: WalletStatus | null;
}) {
  const hasBidAsk = bid != null && ask != null;
  const spread = hasBidAsk ? ((ask - bid) / bid) * 100 : null;
  return (
    <div className="bg-zinc-800/50 rounded-lg p-2.5">
      <div className={`text-xs font-medium mb-1.5 ${labelColor}`}>{label}</div>
      {hasBidAsk ? (
        <>
          <div className="font-mono text-sm text-zinc-200 leading-snug whitespace-nowrap overflow-hidden text-ellipsis">{formatKrw(bid!)}</div>
          <div className="font-mono text-xs text-zinc-600 leading-snug whitespace-nowrap overflow-hidden text-ellipsis">{formatKrw(ask!)}</div>
          {spread != null && spread >= 1 && (
            <div className="text-amber-500/70 text-xs mt-0.5">스프레드 {spread.toFixed(1)}%</div>
          )}
        </>
      ) : (
        <div className="font-mono text-sm text-zinc-500 whitespace-nowrap overflow-hidden text-ellipsis">
          {trade != null ? formatKrw(trade) : <span className="text-zinc-700">—</span>}
        </div>
      )}
      {wallet != null && (!wallet.deposit || !wallet.withdrawal) && (
        <div className="flex gap-1.5 mt-1">
          {!wallet.deposit    && <span className="text-rose-500/80 text-xs">입금막힘</span>}
          {!wallet.withdrawal && <span className="text-rose-500/80 text-xs">출금막힘</span>}
        </div>
      )}
    </div>
  );
}

function GapBadge({ value, large, dimmed }: { value: number | null; large?: boolean; dimmed?: boolean }) {
  if (value == null) return null;
  const abs = Math.abs(value);
  const isPos = value >= 0;
  const sz = large ? 'text-sm px-2 py-0.5' : 'text-xs px-1.5 py-0.5';
  const color = dimmed
    ? 'text-zinc-600 line-through'
    : isPos
    ? abs >= 5  ? 'bg-rose-500/25 text-rose-300 ring-1 ring-rose-500/40'
    : abs >= 2  ? 'bg-rose-400/15 text-rose-400 ring-1 ring-rose-400/25'
    : abs >= 0.5 ? 'bg-amber-400/15 text-amber-400'
    :              'text-zinc-500'
    : abs >= 1  ? 'bg-sky-400/15 text-sky-400'
    :              'text-zinc-600';
  return (
    <span className={`inline-block rounded font-mono font-semibold tabular-nums ${sz} ${color}`}>
      {value > 0 ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}

function formatKrw(price: number): string {
  if (price >= 1_000_000) return `₩${(price / 1_000_000).toFixed(2)}M`;
  if (price >= 1_000)     return `₩${(price / 1_000).toFixed(price >= 100_000 ? 0 : 1)}K`;
  return `₩${price.toLocaleString('ko-KR', { maximumFractionDigits: 4 })}`;
}
