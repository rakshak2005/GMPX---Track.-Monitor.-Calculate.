import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Search } from 'lucide-react';
import { useIpos } from '../hooks/useIpos.js';
import { IpoTable, MobileIpoCard } from '../components/IpoTable.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { inr, money } from '../utils/format.js';
import { deriveBookStats, isAppliedIpo, isListingPassed, isWatchlistedIpo } from '../utils/ipoBook.js';
import type { Ipo } from '../types/ipo.js';

const STATUSES = ['All', 'Applied', 'Watchlist', 'Allotment Pending', 'Allotted', 'Not Allotted', 'Refund Pending', 'Listed', 'Sold'];
const SORTS = [
  { v: '', l: 'Default' },
  { v: 'gmp', l: 'GMP' },
  { v: 'gmpPct', l: 'GMP %' },
  { v: 'profit', l: 'Est. Profit' },
  { v: 'subscription', l: 'Subscription' },
  { v: 'listingDate', l: 'Listing Date' },
  { v: 'investment', l: 'Capital' },
];

function BookStat({
  label,
  value,
  sub,
  tone = 'text-slate-100',
}: {
  label: string;
  value: string | number;
  sub: string;
  tone?: string;
}) {
  return (
    <div className="terminal-subpanel p-3 shadow-inner">
      <div className="card-label">{label}</div>
      <div className={`num text-xl sm:text-2xl font-black mt-1 truncate ${tone}`}>{value}</div>
      <div className="text-[10px] text-slate-400 mt-0.5 truncate">{sub}</div>
    </div>
  );
}

function sortRows(list: Ipo[], sort: string): Ipo[] {
  const sorted = [...list];
  const num = (v: number | null | undefined) => (v == null ? -Infinity : v);
  switch (sort) {
    case 'gmp':
      sorted.sort((a, b) => num(b.currentGmp) - num(a.currentGmp));
      break;
    case 'gmpPct':
      sorted.sort((a, b) => num(b.gmpPct) - num(a.gmpPct));
      break;
    case 'profit':
      sorted.sort((a, b) => num(b.estProfit) - num(a.estProfit));
      break;
    case 'subscription':
      sorted.sort((a, b) => num(b.subscription?.total) - num(a.subscription?.total));
      break;
    case 'listingDate':
      sorted.sort((a, b) =>
        String(a.listingDate ?? '9999').localeCompare(String(b.listingDate ?? '9999')),
      );
      break;
    case 'investment':
      sorted.sort((a, b) => num(b.investment) - num(a.investment));
      break;
    default:
      break;
  }
  return sorted;
}

export function MyIpos() {
  const [searchParams] = useSearchParams();
  const requestedStatus = searchParams.get('status') || 'All';
  const initialStatus = STATUSES.includes(requestedStatus) ? requestedStatus : 'All';

  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [sort, setSort] = useState('');

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search), 250);
    return () => window.clearTimeout(t);
  }, [search]);

  const { data: allRows, isLoading } = useIpos();

  const personalRows = useMemo(() => {
    return (allRows ?? []).filter((r) => isAppliedIpo(r) || isWatchlistedIpo(r));
  }, [allRows]);

  const stats = useMemo(() => deriveBookStats(allRows ?? []), [allRows]);

  const filteredRows = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    let list = personalRows.filter((r) => {
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        String(r.companyName ?? '').toLowerCase().includes(q) ||
        String(r.symbol ?? '').toLowerCase().includes(q)
      );
    });

    if (status === 'Applied') list = list.filter(isAppliedIpo);
    else if (status === 'Watchlist') list = list.filter(isWatchlistedIpo);
    else if (status !== 'All') list = list.filter((r) => isAppliedIpo(r) && r.status === status);

    return sortRows(list, sort);
  }, [personalRows, debounced, status, sort]);

  const trackingRows = filteredRows.filter((r) => !isListingPassed(r));
  const completedRows = filteredRows.filter((r) => isListingPassed(r));

  return (
    <div className="space-y-5">
      <div className="border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">MY IPO BOOK</h1>
          <span className="rounded bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 text-[10px] font-bold text-blue-300">
            PORTFOLIO BOOK
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Track applied IPOs, watchlist, allotment draws, capital exposure, and listing gains. Completed results move here from the Allotment Desk and stay in active tracking through listing date.
        </p>
      </div>

      {/* Portfolio summary moved here from the dashboard */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-tour="ipo-book">
        <BookStat
          label="APPLICATIONS"
          value={stats.applied.length}
          sub={`${stats.activeApplied} active · ${stats.listedApplied} listed`}
          tone="text-white"
        />
        <BookStat
          label="WATCHLIST"
          value={stats.watchlisted}
          sub={`${stats.activeWatchlist} active · ${stats.listedWatchlist} listed`}
          tone="text-amber-300"
        />
        <BookStat
          label="CAPITAL BLOCKED"
          value={inr(stats.capital)}
          sub="Total funds committed"
          tone="text-slate-100"
        />
        <BookStat
          label="APPLIED GAIN"
          value={money(stats.potentialGain)}
          sub={`Est. value ${inr(stats.estValue)}`}
          tone={stats.potentialGain >= 0 ? 'text-emerald-400' : 'text-red-400'}
        />
        <BookStat
          label="ALLOTTED"
          value={stats.allotted}
          sub="Applications allotted"
          tone="text-emerald-400"
        />
        <BookStat
          label="ALLOTTED GAIN"
          value={money(stats.allottedGain)}
          sub={`${stats.allotted} allotted applications`}
          tone={stats.allottedGain >= 0 ? 'text-emerald-400' : 'text-red-400'}
        />
        <BookStat
          label="NOT ALLOTTED"
          value={stats.notAllotted}
          sub="No allotment"
          tone="text-slate-300"
        />
        <BookStat
          label="NOT ALLOTTED GAIN"
          value={money(0)}
          sub={`${inr(stats.notAllottedRefund)} refundable`}
          tone="text-slate-300"
        />
        <BookStat
          label="AWAITING ALLOTMENT"
          value={stats.awaitingAllotment}
          sub="Pending allotment draw"
          tone="text-amber-300"
        />
        <BookStat
          label="REFUND PENDING"
          value={stats.refundPending}
          sub={`${stats.notAllottedRows.length} not-allotted entries`}
          tone="text-orange-300"
        />
      </div>

      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <div className="relative md:max-w-xs w-full">
          <input
            placeholder="Filter my IPO book…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 text-xs bg-[#101521] border border-white/[0.08]"
          />
          <Search size={13} className="absolute left-2.5 top-3 text-slate-500" />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${
                status === s
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-[#101521] border border-white/[0.06] text-slate-400 hover:text-white'
              }`}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-full md:ml-auto md:max-w-44 text-xs bg-[#101521] border border-white/[0.08]"
        >
          {SORTS.map((s) => (
            <option key={s.v} value={s.v}>
              Sort: {s.l}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="terminal-panel p-6"><div className="skeleton h-48 w-full" /></div>
      ) : personalRows.length === 0 ? (
        <div className="terminal-panel p-8 text-center text-xs text-slate-400 space-y-2">
          <div className="font-bold text-slate-200 text-sm">No Applications or Watchlist Yet</div>
          <p className="text-slate-400 max-w-md mx-auto">
            Mark an IPO as Applied or Watchlist from the live market. Active entries stay here until their listing date.
          </p>
          <div className="pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 rounded-md bg-blue-600/20 border border-blue-500/30 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-600/30 transition"
            >
              Browse Live IPO Market →
            </Link>
          </div>
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="terminal-panel p-8 text-center text-xs text-slate-400 space-y-2">
          <div className="font-bold text-slate-200 text-sm">No IPOs in this category</div>
          <button
            onClick={() => setStatus('All')}
            className="inline-flex items-center gap-1 rounded-md bg-blue-600/20 border border-blue-500/30 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-600/30 transition"
          >
            Show All
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {trackingRows.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
                  Active Tracking
                </span>
                <span className="rounded bg-blue-500/15 border border-blue-500/25 px-1.5 py-0.5 text-[10px] font-bold text-blue-300">
                  {trackingRows.length}
                </span>
                <span className="text-[10px] text-slate-500">Kept until listing date</span>
              </div>
              <div className="hidden md:block"><IpoTable ipos={trackingRows} flashes={{}} /></div>
              <div className="grid gap-2.5 md:hidden">
                {trackingRows.map((r) => <MobileIpoCard key={r.id} ipo={r} />)}
              </div>
            </div>
          )}

          {completedRows.length > 0 && (
            <div className="terminal-panel overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.015] px-4 py-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
                  Listed · Allotted / Not Allotted
                </span>
                <span className="rounded bg-slate-500/15 border border-slate-500/25 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                  {completedRows.length}
                </span>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {completedRows.map((r) => {
                  const applied = isAppliedIpo(r);
                  return (
                    <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.02] transition">
                      <Link
                        to={`/ipo/${r.id}`}
                        className="min-w-0 truncate text-sm font-semibold text-slate-100 hover:text-blue-400 transition"
                      >
                        {r.name}
                      </Link>
                      <div className="flex shrink-0 items-center gap-2">
                        {!applied && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300">
                            <Bookmark size={10} className="fill-amber-300" /> Watchlist
                          </span>
                        )}
                        <StatusBadge status={applied ? r.status : 'Listed'} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
