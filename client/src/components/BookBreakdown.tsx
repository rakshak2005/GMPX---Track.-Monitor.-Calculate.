import { useMemo } from 'react';
import { deriveBookStats } from '../utils/ipoBook.js';
import type { Ipo } from '../types/ipo.js';

export function BookBreakdown({ rows }: { rows: Ipo[] }) {
  const stats = useMemo(() => deriveBookStats(rows), [rows]);

  return (
    <div className="terminal-panel flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-300">Applied</span>
        <span className="rounded bg-blue-500/15 border border-blue-500/25 px-1.5 py-0.5 text-[10px] font-bold text-blue-300">
          {stats.applied.length}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">Allotted</span>
        <span className="rounded bg-emerald-500/15 border border-emerald-500/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
          {stats.allottedRows.length}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Not Allotted</span>
        <span className="rounded bg-slate-500/15 border border-slate-500/25 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
          {stats.notAllottedRows.length}
        </span>
      </div>
    </div>
  );
}
