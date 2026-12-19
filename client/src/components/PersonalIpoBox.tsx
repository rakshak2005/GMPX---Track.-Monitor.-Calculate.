import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Clock, TrendingUp, X } from 'lucide-react';
import type { Ipo } from '../types/ipo.js';
import type { IpoSortMode } from '../utils/ipoBook.js';
import { fmtDate, inr, money } from '../utils/format.js';
import { StatusBadge } from './StatusBadge.js';

export function IpoSortToggle({
  value,
  onChange,
}: {
  value: IpoSortMode;
  onChange: (mode: IpoSortMode) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-lg bg-black/30 p-0.5 border border-white/[0.08]">
      <button
        type="button"
        onClick={() => onChange('time')}
        title="Sort by listing time"
        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold tracking-wide whitespace-nowrap transition-all ${
          value === 'time'
            ? 'bg-blue-600 text-white shadow-sm border border-blue-400/30'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <Clock size={11} />
        TIME
      </button>
      <button
        type="button"
        onClick={() => onChange('gain')}
        title="Sort by listing gain, high to low"
        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold tracking-wide whitespace-nowrap transition-all ${
          value === 'gain'
            ? 'bg-blue-600 text-white shadow-sm border border-blue-400/30'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <TrendingUp size={11} />
        GAIN ↓
      </button>
    </div>
  );
}

export function ActiveIpoBox({
  title,
  tone,
  rows,
  emptyText,
  sort,
  onSortChange,
  getGain,
  gainLabel,
  onRemove,
  removeLabel,
}: {
  title: string;
  tone: 'applied' | 'watchlist';
  rows: Ipo[];
  emptyText: string;
  sort: IpoSortMode;
  onSortChange: (mode: IpoSortMode) => void;
  getGain: (ipo: Ipo) => number;
  gainLabel: string;
  onRemove?: (ipo: Ipo, e: React.MouseEvent) => void;
  removeLabel?: string;
}) {
  const isApplied = tone === 'applied';

  return (
    <div className="terminal-panel p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
              isApplied
                ? 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
            }`}
          >
            {isApplied ? <CheckCircle2 size={13} /> : <Bookmark size={13} />}
          </span>
          <h3 className="truncate text-xs font-extrabold uppercase tracking-wider text-white">{title}</h3>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
              isApplied
                ? 'bg-blue-500/15 border border-blue-500/25 text-blue-300'
                : 'bg-amber-500/15 border border-amber-500/25 text-amber-300'
            }`}
          >
            {rows.length}
          </span>
        </div>
        <IpoSortToggle value={sort} onChange={onSortChange} />
      </div>

      {rows.length === 0 ? (
        <div className="terminal-subpanel p-3 text-[11px] text-slate-500">{emptyText}</div>
      ) : (
        <div className="space-y-2">
          {rows.map((r) => {
            const gain = getGain(r);
            const investment =
              r.investment ??
              Math.round((r.issuePrice || 0) * (r.lotSize || 0) * (r.lotsApplied || 0));
            return (
              <div key={r.id} className="terminal-subpanel flex items-center gap-3 p-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      to={`/ipo/${r.id}`}
                      className="truncate text-xs font-bold text-white hover:text-blue-400 transition"
                    >
                      {r.name}
                    </Link>
                    {isApplied && <StatusBadge status={r.status} />}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
                    {isApplied ? (
                      <>
                        <span>
                          {r.lotsApplied || 0} lot{(r.lotsApplied || 0) === 1 ? '' : 's'}
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="num">{inr(investment)}</span>
                      </>
                    ) : (
                      <>
                        <span>Issue {inr(r.issuePrice)}</span>
                        <span className="text-slate-600">•</span>
                        <span>{r.lotSize || 15} sh / lot</span>
                      </>
                    )}
                    {r.listingDate && (
                      <>
                        <span className="text-slate-600">•</span>
                        <span>Listing {fmtDate(r.listingDate)}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="card-label">{gainLabel}</div>
                  <div
                    className={`num text-xs font-extrabold mt-0.5 ${
                      gain >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {money(gain)}
                  </div>
                </div>
                {onRemove && (
                  <button
                    type="button"
                    onClick={(e) => onRemove(r, e)}
                    title={removeLabel || 'Remove'}
                    aria-label={removeLabel || 'Remove'}
                    className="shrink-0 rounded-md border border-white/[0.08] p-1 text-slate-400 hover:text-red-400 hover:border-red-400/30 transition"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
