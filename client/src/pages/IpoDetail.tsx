import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { useGmpHistory, useIpo, useIpoMutations, useSubHistory } from '../hooks/useIpos.js';
import { api } from '../services/api.js';
import { GmpChart } from '../components/GmpChart.js';
import { SubscriptionCard, SubscriptionChart } from '../components/SubscriptionChart.js';
import { RetailAllotmentCapacitySection } from '../components/RetailAllotmentCapacitySection.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { Countdown } from '../components/Countdown.js';
import { DeleteConfirmation, EditIpoModal } from '../components/IpoModals.js';
import { Tooltip } from '../components/Tooltip.js';
import { fmtDate, fmtTime, inr, money, pct, timeAgo } from '../utils/format.js';
import { calculateEstimatedProfit, determineMarketStatus } from '../utils/calculations.js';
import type { Ipo } from '../types/ipo.js';

const STATUSES = ['Applied', 'Allotment Pending', 'Allotted', 'Not Allotted', 'Refund Pending', 'Listed', 'Sold'];

function GmpHero({ ipo }: { ipo: Ipo }) {
  const g = ipo.currentGmp;
  const growthPct = ipo.gmpPct ?? (g != null && ipo.issuePrice > 0 ? Math.round((g / ipo.issuePrice) * 10000) / 100 : null);
  return (
    <div className="terminal-panel grid gap-4 p-4 sm:p-5 grid-cols-1 sm:grid-cols-3">
      <div className="rounded-lg bg-[#090D17] border border-white/[0.06] p-3.5 sm:bg-transparent sm:p-0 sm:border-0">
        <div className="card-label"><Tooltip label="Estimated listing growth percentage versus issue price. An unofficial indicator of market sentiment.">EST. GROWTH %</Tooltip></div>
        {growthPct == null ? (
          <div className="mt-1 text-sm text-slate-400">Growth unavailable<div className="text-[11px] text-slate-500">Unable to fetch latest estimated growth.</div></div>
        ) : (
          <div className={`num mt-1 text-2xl sm:text-3xl font-black ${growthPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{pct(growthPct)}</div>
        )}
        <div className="mt-2 text-[11px] text-slate-500">Source: {ipo.gmpSource ?? 'Brokers'} • Pulse: {fmtTime(ipo.lastGmpAt)} ({timeAgo(ipo.lastGmpAt)})</div>
      </div>
      <div className="rounded-lg bg-[#090D17] border border-white/[0.06] p-3.5 sm:bg-transparent sm:p-0 sm:border-0">
        <div className="card-label"><Tooltip label="Issue Price + estimated growth. This is an estimate and is not guaranteed.">ESTIMATED LISTING PRICE</Tooltip></div>
        <div className="num mt-1 text-2xl sm:text-3xl font-black text-slate-100">{ipo.estListing != null ? inr(ipo.estListing) : '—'}</div>
        <div className="mt-2 text-[11px] text-slate-500">Issue price {inr(ipo.issuePrice)} • {ipo.lotSize} sh/lot</div>
      </div>
      <div className="rounded-lg bg-[#090D17] border border-white/[0.06] p-3.5 sm:bg-transparent sm:p-0 sm:border-0">
        <div className="card-label"><Tooltip label="Estimated gross profit based on estimated growth percentage and applied quantity (or 1 lot if not yet marked applied).">POTENTIAL LISTING GAIN</Tooltip></div>
        {(() => {
          const appliedLots = (ipo.allottedLots ?? ipo.lotsApplied) || 0;
          const displayLots = appliedLots > 0 ? appliedLots : 1;
          const gain = ipo.currentGmp != null && ipo.lotSize > 0 ? ipo.currentGmp * ipo.lotSize * displayLots : null;
          return (
            <>
              <div className={`num mt-1 text-2xl sm:text-3xl font-black ${(gain ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {gain != null ? money(gain) : '—'}
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                {appliedLots > 0
                  ? `Est. for ${appliedLots} applied lot${appliedLots > 1 ? 's' : ''} (${pct(ipo.gmpPct)})`
                  : `Est. per 1 lot (${pct(ipo.gmpPct)})`} • not guaranteed
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}

function ListingDay({ ipo, onSave, saving }: { ipo: Ipo; onSave: (p: unknown) => void; saving: boolean }) {
  const [price, setPrice] = useState(ipo.actualListingPrice ? String(ipo.actualListingPrice) : '');
  const isListingDay = ipo.listingDate ? new Date(ipo.listingDate).toISOString().slice(0, 10) <= new Date().toISOString().slice(0, 10) : false;
  if (!isListingDay && ipo.status !== 'Listed' && !ipo.actualListingPrice) return null;
  const qty = (ipo.allottedLots ?? ipo.lotsApplied) * ipo.lotSize;
  const actual = price ? Number(price) : null;
  const gainPct = actual != null ? Math.round(((actual - ipo.issuePrice) / ipo.issuePrice) * 100 * 100) / 100 : null;
  const actualProfit = actual != null ? (actual - ipo.issuePrice) * qty : null;
  return (
    <div className="glass border !border-violet-400/30 p-5">
      <div className="text-sm font-black tracking-widest text-violet-300">LISTING DAY</div>
      <div className="mt-3 grid gap-4 sm:grid-cols-4">
        <div><div className="card-label">ISSUE PRICE</div><div className="num text-xl font-bold">{inr(ipo.issuePrice)}</div></div>
        <div>
          <div className="card-label">CURRENT MARKET PRICE</div>
          <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Enter actual…" type="number" className="!w-36" />
        </div>
        <div><div className="card-label">LISTING GAIN</div><div className="num text-xl font-bold text-emerald-300">{pct(gainPct)}</div></div>
        <div><div className="card-label">ACTUAL PROFIT</div><div className="num text-xl font-bold text-emerald-300">{actualProfit != null ? money(actualProfit) : '---'}</div></div>
      </div>
      <button disabled={saving || !price} onClick={() => onSave({ actualListingPrice: Number(price) })} className="mt-3 rounded-lg bg-violet-500 px-4 py-2 text-sm font-semibold disabled:opacity-50">
        Save listing price
      </button>
      <p className="mt-2 text-[11px] text-slate-500">Enter the actual listing price manually — never fabricated by the app.</p>
    </div>
  );
}

export function IpoDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: ipo, isLoading, refetch } = useIpo(id);
  const [range, setRange] = useState('ALL');
  const history = useGmpHistory(id, range);
  const subHist = useSubHistory(id);
  const { update, remove, setStatus, apply } = useIpoMutations();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [allotted, setAllotted] = useState('');
  const [inputLots, setInputLots] = useState<string>('');

  if (isLoading) return <div className="glass p-6"><div className="skeleton h-64 w-full" /></div>;
  if (!ipo) return <div className="glass p-8 text-center text-sm text-slate-400">IPO not found.</div>;

  const currentLots = ipo.lotsApplied ?? 0;
  const qty = ipo.lotSize * currentLots;
  const invested = ipo.issuePrice * qty;
  const profitOnAllotted = ipo.status === 'Allotted' && ipo.allottedLots
    ? calculateEstimatedProfit(ipo.currentGmp, ipo.lotSize, ipo.allottedLots)
    : null;

  return (
    <div className="space-y-5">
      <button onClick={() => nav(-1)} className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"><ArrowLeft size={14} /> Back</button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">{ipo.name}</h1>
          <div className="mt-1 text-sm text-slate-400">{ipo.companyName || 'IPO Tracking'} · Listing {fmtDate(ipo.listingDate)}</div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={ipo.status} />
            {(() => {
              const mStatus = determineMarketStatus(null, ipo.notes, ipo.marketStatus);
              return (
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    mStatus === 'Open'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : mStatus === 'Closed'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : 'bg-slate-700/50 text-slate-300 border-white/10'
                  }`}
                >
                  {mStatus}
                </span>
              );
            })()}
            <Countdown target={ipo.closeDate} prefix="closes in" />
            <Countdown target={ipo.listingDate} prefix="listing in" />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setEditing(true)} className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs"><Pencil size={13} /> Edit</button>
          <button onClick={() => setDeleting(true)} className="flex items-center gap-1 rounded-lg border border-red-400/30 px-3 py-2 text-xs text-red-300"><Trash2 size={13} /> Delete</button>
        </div>
      </div>

      {ipo.gmpStale && (
        <div className="glass border !border-amber-400/30 p-4 text-sm text-amber-200">
          Data temporarily unavailable — last successful update {fmtTime(ipo.lastGmpAt)}. Last known estimated growth: {pct(ipo.gmpPct)}.
          <button onClick={() => api.gmpHistory(ipo.id).then(() => refetch())} className="ml-3 underline">Retry</button>
        </div>
      )}

      <GmpHero ipo={ipo} />
      <ListingDay ipo={ipo} saving={update.isPending} onSave={(p) => update.mutate({ id: ipo.id, payload: p })} />

      <div className="glass p-5">
        <div className="flex items-center justify-between">
          <div className="card-label">APPLICATION & BID SIZING</div>
          <div className="text-[11px] text-cyan-400 font-medium">
            1x Application = 1 Lot ({ipo.lotSize} sh · {inr(ipo.issuePrice * ipo.lotSize)})
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
          <div><div className="text-slate-500">Price</div><div className="num font-semibold">{inr(ipo.issuePrice)}</div></div>
          <div><div className="text-slate-500">Lot size</div><div className="num font-semibold">{ipo.lotSize} shares</div></div>
          <div><div className="text-slate-500">Lots applied</div><div className="num font-semibold">{ipo.lotsApplied}</div></div>
          <div><div className="text-slate-500">Quantity</div><div className="num font-semibold">{qty} shares</div></div>
          <div><div className="text-slate-500">Invested</div><div className="num font-semibold">{inr(invested)}</div></div>
        </div>
        <div className="mt-4 grid gap-3 border-t border-white/5 pt-4 sm:grid-cols-3">
          <label className="block text-xs">Lots applied
            <span className="flex gap-2">
              <input
                value={inputLots}
                onChange={(e) => setInputLots(e.target.value)}
                type="number"
                min={0}
                placeholder={String(ipo.lotsApplied ?? 1)}
                className="mt-1"
              />
              <button
                disabled={apply.isPending}
                onClick={() => {
                  const val = inputLots === '' ? (ipo.lotsApplied ?? 1) : Math.max(0, parseInt(inputLots, 10) || 0);
                  apply.mutate({
                    id: ipo.id,
                    applied: val > 0,
                    lotsApplied: val,
                    issuePrice: ipo.issuePrice,
                  });
                }}
                className="mt-1 rounded-lg bg-blue-600/80 hover:bg-blue-600 px-3 text-xs text-white transition font-medium"
              >
                Save
              </button>
            </span>
          </label>
          <label className="block text-xs">Allotment status
            <select value={ipo.status} onChange={(e) => setStatus.mutate({ id: ipo.id, status: e.target.value })} className="mt-1">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="block text-xs">Allotted lots (actual)
            <span className="flex gap-2">
              <input value={allotted} onChange={(e) => setAllotted(e.target.value)} type="number" min={0} placeholder={String(ipo.allottedLots ?? '')} className="mt-1" />
              <button onClick={() => update.mutate({ id: ipo.id, payload: { allottedLots: allotted === '' ? null : Number(allotted) } })} className="mt-1 rounded-lg bg-white/10 hover:bg-white/20 px-3 text-xs transition">Save</button>
            </span>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between text-xs text-slate-400 border-t border-white/5 pt-2.5">
          <div>Applied <strong className="text-white num">{ipo.lotsApplied ?? 0} lot{(ipo.lotsApplied ?? 0) === 1 ? '' : 's'}</strong> · Allotted <strong className="text-white num">{ipo.allottedLots ?? '—'} lot{(ipo.allottedLots ?? 0) === 1 ? '' : 's'}</strong></div>
          {profitOnAllotted != null && <div>Est. profit on allotted: <strong className="text-emerald-300 num">{money(profitOnAllotted)}</strong></div>}
        </div>
      </div>

      <GmpChart data={history.data?.data ?? []} stats={history.data?.stats ?? null} issuePrice={ipo.issuePrice} range={range} onRange={setRange} loading={history.isLoading} />

      <div className="grid gap-5 md:grid-cols-2">
        <SubscriptionCard ipo={ipo} />
        <div className="glass p-5">
          <div className="card-label">UPDATE SUBSCRIPTION</div>
          <SubForm ipoId={ipo.id} current={ipo.subscription ?? {}} />
        </div>
      </div>
      <SubscriptionChart history={subHist.data ?? []} />

      {/* Professional Retail Allotment Capacity Section */}
      <RetailAllotmentCapacitySection ipo={ipo} />

      <div className="glass p-5">
        <div className="card-label">MY NOTES</div>
        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{ipo.notes || 'No notes yet.'}</p>
      </div>

      <EditIpoModal ipo={editing ? ipo : null} onClose={() => setEditing(false)} saving={update.isPending}
        onSave={(p) => update.mutate({ id: ipo.id, payload: p }, { onSuccess: () => setEditing(false) })} />
      {deleting && <DeleteConfirmation name={ipo.name} onClose={() => setDeleting(false)} deleting={remove.isPending}
        onConfirm={() => remove.mutate(ipo.id, { onSuccess: () => nav('/') })} />}
    </div>
  );
}

function SubForm({ ipoId, current }: { ipoId: string; current: NonNullable<Ipo['subscription']> }) {
  const [f, setF] = useState({ retail: current.retail ?? '', nii: current.nii ?? '', qib: current.qib ?? '', employee: current.employee ?? '', total: current.total ?? '', label: '' });
  const [msg, setMsg] = useState('');
  const num = (v: string) => (v === '' ? null : Number(v));
  return (
    <div className="mt-3 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {(['retail', 'nii', 'qib', 'employee', 'total'] as const).map((k) => (
          <label key={k} className="block text-xs capitalize text-slate-400">{k}
            <input type="number" min={0} step="0.01" value={String(f[k])} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="mt-1" />
          </label>
        ))}
      </div>
      <input value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="Label (Day 1, Day 2, Final…)" />
      <button
        onClick={() => api.setSubscription(ipoId, { retail: num(String(f.retail)), nii: num(String(f.nii)), qib: num(String(f.qib)), employee: num(String(f.employee)), total: num(String(f.total)), label: f.label }).then(() => setMsg('Saved.')).catch((e) => setMsg(e.message))}
        className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold"
      >
        Save snapshot
      </button>
      {msg && <div className="text-xs text-slate-400">{msg}</div>}
    </div>
  );
}
