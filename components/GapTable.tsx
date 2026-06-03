'use client';

import type { GapRow, ForeignExchange, CoinWalletMap, CoinWalletInfo } from '@/lib/types';
import { TRADING_FEES } from '@/lib/fees';

const FX_CONFIG: Record<ForeignExchange, { label: string; badge: string; dot: string }> = {
  binance: { label: '바이낸스', badge: 'bg-amber-400/20 text-amber-300 border border-amber-400/30',    dot: 'bg-amber-400' },
  okx:     { label: 'OKX',     badge: 'bg-violet-400/20 text-violet-300 border border-violet-400/30', dot: 'bg-violet-400' },
  bybit:   { label: '바이비트', badge: 'bg-orange-400/20 text-orange-300 border border-orange-400/30', dot: 'bg-orange-400' },
  bitget:  { label: '비트겟',  badge: 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30', dot: 'bg-emerald-400' },
  gate:    { label: '게이트',  badge: 'bg-pink-400/20 text-pink-300 border border-pink-400/30',         dot: 'bg-pink-400' },
};

const DOM_CONFIG: Record<'upbit' | 'bithumb', { label: string; short: string; badge: string }> = {
  upbit:   { label: '업비트', short: '업', badge: 'bg-blue-400/20 text-blue-300 border border-blue-400/30' },
  bithumb: { label: '빗썸',   short: '빗', badge: 'bg-red-400/20 text-red-300 border border-red-400/30' },
};

const FOREIGN_EXCHANGES: ForeignExchange[] = ['binance', 'okx', 'bybit', 'bitget', 'gate'];

interface Route {
  fx: ForeignExchange;
  dom: 'upbit' | 'bithumb';
  gap: number;
  foreignKrw: number | null;
  domKrw: number | null;
  net: number;
  blocked: boolean;
  blockLabel: string;
}

function buildRoutes(row: GapRow, wallet: CoinWalletInfo | null): Route[] {
  const out: Route[] = [];
  for (const g of row.gaps) {
    const fee = TRADING_FEES[g.exchange as keyof typeof TRADING_FEES];
    if (g.upbitGap != null) {
      const w = wallet?.upbit ?? null;
      const blocked = w != null && (g.upbitGap >= 0 ? !w.deposit : !w.withdrawal);
      out.push({
        fx: g.exchange, dom: 'upbit', gap: g.upbitGap,
        foreignKrw: g.foreignKrw, domKrw: row.upbitBid ?? row.upbitTrade,
        net: g.upbitGap - TRADING_FEES.upbit - fee,
        blocked, blockLabel: blocked ? (g.upbitGap >= 0 ? '입금막힘' : '출금막힘') : '',
      });
    }
    if (g.bithumbGap != null) {
      const w = wallet?.bithumb ?? null;
      const blocked = w != null && (g.bithumbGap >= 0 ? !w.deposit : !w.withdrawal);
      out.push({
        fx: g.exchange, dom: 'bithumb', gap: g.bithumbGap,
        foreignKrw: g.foreignKrw, domKrw: row.bithumbBid ?? row.bithumbTrade,
        net: g.bithumbGap - TRADING_FEES.bithumb - fee,
        blocked, blockLabel: blocked ? (g.bithumbGap >= 0 ? '입금막힘' : '출금막힘') : '',
      });
    }
  }
  return out.sort((a, b) => b.gap - a.gap);
}

interface Props {
  rows: GapRow[];
  sortBy: 'maxGap' | 'symbol' | 'upbit';
  minGap: number;
  walletStatus: CoinWalletMap;
}

export function GapTable({ rows, sortBy, minGap, walletStatus }: Props) {
  const filtered = rows
    .filter(row => minGap === 0 || (row.maxGap ?? -999) >= minGap)
    .sort((a, b) => {
      if (sortBy === 'maxGap') return (b.maxGap ?? -999) - (a.maxGap ?? -999);
      if (sortBy === 'symbol') return a.coin.symbol.localeCompare(b.coin.symbol);
      return (b.upbitBid ?? b.upbitTrade ?? 0) - (a.upbitBid ?? a.upbitTrade ?? 0);
    });

  return (
    <div className="overflow-x-auto">
      {/* minWidth: 모든 열이 최소 크기를 유지하되 overflow-x-auto로 처리 */}
      <table className="w-full border-collapse" style={{ minWidth: 960 }}>
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-900 text-left">

            {/* ── 코인 ── */}
            <th className="sticky left-0 z-10 bg-zinc-900 py-3 px-3 w-[116px]">
              <span className="text-zinc-500 text-xs font-medium uppercase tracking-wider">코인</span>
            </th>

            {/* ── 최선 루트 섹션 ── */}
            <th className="py-3 px-2 min-w-[148px]">
              <span className="text-zinc-300 text-xs font-semibold">최선 루트</span>
              <div className="text-zinc-600 text-xs font-normal mt-0.5">매수처 → 매도처</div>
            </th>
            <th className="text-right py-3 px-2 min-w-[80px]">
              <span className="text-zinc-300 text-xs font-semibold">매수가</span>
              <div className="text-zinc-600 text-xs font-normal mt-0.5">KRW</div>
            </th>
            <th className="text-right py-3 px-2 min-w-[80px]">
              <span className="text-zinc-300 text-xs font-semibold">매도가</span>
              <div className="text-zinc-600 text-xs font-normal mt-0.5">KRW</div>
            </th>
            <th className="text-right py-3 px-2 min-w-[72px]">
              <span className="text-zinc-300 text-xs font-semibold">갭%</span>
            </th>
            <th className="text-right py-3 px-2 min-w-[76px]">
              <span className="text-zinc-300 text-xs font-semibold">수수료 후</span>
            </th>
            <th className="text-right py-3 px-2 min-w-[80px]">
              <span className="text-zinc-300 text-xs font-semibold">상태</span>
            </th>

            {/* ── 구분선 ── */}
            <th className="py-3 px-0 w-px border-l border-zinc-700/50" />

            {/* ── 거래소별 갭 ── */}
            {FOREIGN_EXCHANGES.map(fx => (
              <th key={fx} className="text-right py-3 px-2 min-w-[74px]">
                <div className="flex items-center justify-end gap-1 overflow-hidden">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${FX_CONFIG[fx].dot}`} />
                  <span className="text-zinc-400 text-xs font-semibold truncate">{FX_CONFIG[fx].label}</span>
                </div>
                <div className="text-zinc-600 text-xs font-normal mt-0.5">업 · 빗</div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {filtered.map((row, idx) => (
            <CoinRow
              key={row.coin.symbol}
              row={row}
              rank={idx + 1}
              coinWallet={walletStatus[row.coin.symbol] ?? null}
            />
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={13} className="text-center py-16 text-zinc-600 text-sm">
                조건에 맞는 코인이 없습니다
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function CoinRow({ row, rank, coinWallet }: {
  row: GapRow;
  rank: number;
  coinWallet: CoinWalletInfo | null;
}) {
  const isTop = rank <= 3 && (row.maxGap ?? 0) >= 1;
  const routes   = buildRoutes(row, coinWallet);
  const feasible = routes.filter(r => !r.blocked);
  const display  = feasible[0] ?? routes[0] ?? null;

  const blockedBest     = routes[0]?.blocked ? routes[0] : null;
  const showBlockedHint = display != null && !display.blocked && blockedBest != null;

  const isPremium = display != null && display.gap >= 0;
  const buyPrice  = display == null ? null : (isPremium ? display.foreignKrw : display.domKrw);
  const sellPrice = display == null ? null : (isPremium ? display.domKrw     : display.foreignKrw);

  const bgClass  = isTop ? 'bg-rose-950/10 hover:bg-rose-950/20' : 'hover:bg-zinc-800/40';
  const stickyBg = isTop
    ? 'bg-rose-950/10 group-hover:bg-rose-950/20'
    : 'bg-zinc-900 group-hover:bg-zinc-800/40';

  return (
    <tr className={`group border-b border-zinc-800/50 transition-colors ${bgClass}`}>

      {/* ── 코인: 심볼은 절대 잘리지 않고, 한글 이름만 truncate ── */}
      <td className={`sticky left-0 z-10 py-3 px-3 transition-colors ${stickyBg}`}>
        <div className="flex items-center gap-1.5 min-w-0">
          {isTop && <span className="text-zinc-600 text-xs tabular-nums w-3 shrink-0">{rank}</span>}
          <div className="min-w-0">
            <span className="font-bold text-zinc-100 text-sm block">{row.coin.symbol}</span>
            <span className="text-zinc-500 text-xs block leading-none mt-0.5 truncate max-w-[80px]">
              {row.coin.name}
            </span>
          </div>
        </div>
      </td>

      {/* ── 최선 루트: overflow-hidden으로 셀 넓이 고정 ── */}
      <td className="py-3 px-2 overflow-hidden">
        {display == null ? (
          <span className="text-zinc-700 text-xs whitespace-nowrap">수집 중…</span>
        ) : (
          <div className="flex flex-col gap-1">
            {/* 실현 가능한 루트 배지들 */}
            <div className="flex items-center gap-1 flex-nowrap">
              {(() => {
                const buyCfg  = isPremium ? FX_CONFIG[display.fx]  : DOM_CONFIG[display.dom];
                const sellCfg = isPremium ? DOM_CONFIG[display.dom] : FX_CONFIG[display.fx];
                return (
                  <>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${buyCfg.badge}`}>
                      {buyCfg.label}
                    </span>
                    <span className="text-zinc-500 text-xs shrink-0">→</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${sellCfg.badge}`}>
                      {sellCfg.label}
                    </span>
                    {display.blocked && (
                      <span className="text-rose-500/80 text-xs whitespace-nowrap shrink-0 ml-1">
                        {display.blockLabel}
                      </span>
                    )}
                  </>
                );
              })()}
            </div>
            {/* 막힌 더 좋은 루트 힌트: 넘치지 않게 overflow-hidden */}
            {showBlockedHint && blockedBest && (
              <div className="flex items-center gap-1 text-zinc-700 text-xs overflow-hidden max-w-full">
                <span className="shrink-0">↑</span>
                <span className="shrink-0 whitespace-nowrap">
                  {FX_CONFIG[blockedBest.fx].label}→{DOM_CONFIG[blockedBest.dom].label}
                </span>
                <span className="font-mono line-through text-zinc-800 shrink-0 whitespace-nowrap">
                  {blockedBest.gap > 0 ? '+' : ''}{blockedBest.gap.toFixed(2)}%
                </span>
                <span className="text-rose-500/50 shrink-0 whitespace-nowrap">{blockedBest.blockLabel}</span>
              </div>
            )}
          </div>
        )}
      </td>

      {/* ── 매수가 ── */}
      <td className="text-right py-3 px-2">
        {buyPrice != null ? (
          <span className={`font-mono text-sm tabular-nums whitespace-nowrap ${
            display?.blocked ? 'text-zinc-700' : 'text-zinc-400'
          }`}>
            {formatKrw(buyPrice)}
          </span>
        ) : <span className="text-zinc-700 text-xs">—</span>}
      </td>

      {/* ── 매도가 ── */}
      <td className="text-right py-3 px-2">
        {sellPrice != null ? (
          <span className={`font-mono text-sm font-medium tabular-nums whitespace-nowrap ${
            display?.blocked ? 'text-zinc-700' : 'text-zinc-100'
          }`}>
            {formatKrw(sellPrice)}
          </span>
        ) : <span className="text-zinc-700 text-xs">—</span>}
      </td>

      {/* ── 갭% ── */}
      <td className="text-right py-3 px-2">
        {display && <GapBadge value={display.gap} dimmed={display.blocked} />}
      </td>

      {/* ── 수수료 후 ── */}
      <td className="text-right py-3 px-2">
        {display == null || display.blocked ? (
          <span className="text-zinc-700 text-xs">—</span>
        ) : (
          <span className={`font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
            display.net > 0 ? 'text-emerald-400' : 'text-zinc-600'
          }`}>
            {display.net > 0 ? '+' : ''}{display.net.toFixed(2)}%
          </span>
        )}
      </td>

      {/* ── 상태 ── */}
      <td className="text-right py-3 px-2">
        {display && <StatusBadge route={display} />}
      </td>

      {/* ── 구분선 ── */}
      <td className="border-l border-zinc-700/50 py-3 px-0" />

      {/* ── 거래소별 갭 ── */}
      {FOREIGN_EXCHANGES.map(fx => {
        const fxRoutes = routes.filter(r => r.fx === fx).sort((a, b) => b.gap - a.gap);
        const upShow = (fxRoutes.find(r => r.dom === 'upbit' && !r.blocked) ?? fxRoutes.find(r => r.dom === 'upbit')) ?? null;
        const biShow = (fxRoutes.find(r => r.dom === 'bithumb' && !r.blocked) ?? fxRoutes.find(r => r.dom === 'bithumb')) ?? null;
        return (
          <td key={fx} className="text-right py-3 px-2">
            <ExchangeGapCell upRoute={upShow} biRoute={biShow} />
          </td>
        );
      })}
    </tr>
  );
}

// ── 거래소별 갭 셀 ───────────────────────────────────────────────────

function ExchangeGapCell({ upRoute, biRoute }: {
  upRoute: Route | null;
  biRoute: Route | null;
}) {
  if (!upRoute && !biRoute) return <span className="text-zinc-800 text-xs">—</span>;

  return (
    <div className="flex flex-col items-end gap-1">
      {upRoute && (
        <div className="flex items-center gap-1 whitespace-nowrap">
          <span className="text-blue-400/40 text-xs shrink-0">업</span>
          <GapBadge value={upRoute.gap} dimmed={upRoute.blocked} small />
        </div>
      )}
      {biRoute && (
        <div className="flex items-center gap-1 whitespace-nowrap">
          <span className="text-red-400/40 text-xs shrink-0">빗</span>
          <GapBadge value={biRoute.gap} dimmed={biRoute.blocked} small />
        </div>
      )}
    </div>
  );
}

// ── 공통 컴포넌트 ────────────────────────────────────────────────────

function StatusBadge({ route }: { route: Route }) {
  if (route.blocked) {
    return (
      <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400/80 whitespace-nowrap">
        <span className="w-1 h-1 rounded-full bg-rose-400/60 shrink-0" />
        {route.blockLabel}
      </span>
    );
  }
  if (route.net > 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400/80 whitespace-nowrap">
        <span className="w-1 h-1 rounded-full bg-emerald-400/60 shrink-0" />
        실현 가능
      </span>
    );
  }
  return <span className="text-zinc-700 text-xs whitespace-nowrap">손실</span>;
}

function GapBadge({ value, dimmed, small }: { value: number | null; dimmed?: boolean; small?: boolean }) {
  if (value == null) return null;
  const abs = Math.abs(value);
  const isPos = value >= 0;
  const sz = small ? 'text-xs px-1 py-0.5' : 'text-sm px-2 py-0.5';

  const colorClass = dimmed
    ? 'text-zinc-700 line-through'
    : isPos
    ? abs >= 5   ? 'bg-rose-500/25 text-rose-300 ring-1 ring-rose-500/40'
    : abs >= 2   ? 'bg-rose-400/15 text-rose-400 ring-1 ring-rose-400/25'
    : abs >= 0.5 ? 'bg-amber-400/15 text-amber-400'
    :              'text-zinc-500'
    : abs >= 1   ? 'bg-sky-400/15 text-sky-400'
    :              'text-zinc-600';

  return (
    <span className={`inline-block rounded font-mono font-semibold tabular-nums whitespace-nowrap ${sz} ${colorClass}`}>
      {value > 0 ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}

function formatKrw(price: number): string {
  if (price >= 1_000_000) return `₩${(price / 1_000_000).toFixed(2)}M`;
  if (price >= 1_000)     return `₩${(price / 1_000).toFixed(price >= 100_000 ? 0 : 1)}K`;
  return `₩${price.toLocaleString('ko-KR', { maximumFractionDigits: 4 })}`;
}
