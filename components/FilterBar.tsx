'use client';

interface Props {
  minGap: number;
  onMinGapChange: (v: number) => void;
  sortBy: 'maxGap' | 'symbol' | 'upbit';
  onSortByChange: (v: 'maxGap' | 'symbol' | 'upbit') => void;
  coinCount: number;
}

const GAP_OPTIONS = [
  { label: '전체', value: 0 },
  { label: '0.5%+', value: 0.5 },
  { label: '1%+', value: 1 },
  { label: '2%+', value: 2 },
  { label: '3%+', value: 3 },
];

const SORT_OPTIONS: { label: string; value: Props['sortBy'] }[] = [
  { label: '갭 순', value: 'maxGap' },
  { label: '심볼', value: 'symbol' },
  { label: '가격 순', value: 'upbit' },
];

export function FilterBar({ minGap, onMinGapChange, sortBy, onSortByChange, coinCount }: Props) {
  return (
    /* overflow-x-auto: 모바일에서 가로 스크롤 허용 */
    <div className="overflow-x-auto -mx-4 px-4 mb-3 pb-3 border-b border-zinc-800">
      <div className="flex items-center gap-4 min-w-max">

        <div className="flex items-center gap-2">
          <span className="text-zinc-500 text-xs shrink-0">최소 갭</span>
          <div className="flex bg-zinc-800/80 rounded-lg p-0.5 gap-px">
            {GAP_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => onMinGapChange(opt.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  minGap === opt.value
                    ? 'bg-zinc-600 text-zinc-100 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-zinc-500 text-xs shrink-0">정렬</span>
          <div className="flex bg-zinc-800/80 rounded-lg p-0.5 gap-px">
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => onSortByChange(opt.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  sortBy === opt.value
                    ? 'bg-zinc-600 text-zinc-100 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs ml-2">
          <span className="text-zinc-300 font-semibold tabular-nums">{coinCount}</span>
          <span className="text-zinc-600"> 코인</span>
        </div>

      </div>
    </div>
  );
}
