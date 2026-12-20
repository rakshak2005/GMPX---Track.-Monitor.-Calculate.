import type { Ipo } from '../types/ipo.js';
import { calculateEstimatedProfit, isClosedExpired } from './calculations.js';

export type IpoSortMode = 'time' | 'gain';

/** An application exists when the user explicitly applied or has a non-default status. */
export function isAppliedIpo(ipo: Ipo): boolean {
  return ipo.isApplied === true || (ipo.status !== 'Available' && (ipo.lotsApplied ?? 0) > 0);
}

export function isWatchlistedIpo(ipo: Ipo): boolean {
  return ipo.isWatchlisted === true;
}

const ALLOTMENT_QUEUE_STATUSES = new Set(['Applied', 'Allotment Pending']);

/**
 * Allotment Desk only holds applications still awaiting a result and not yet
 * past their listing day. Once a result is in (Allotted / Not Allotted) or the
 * listing day is over, the application lives in My IPO Book instead.
 */
export function isAllotmentQueueIpo(ipo: Ipo, now = Date.now()): boolean {
  if (!isAppliedIpo(ipo)) return false;
  if (isListingPassed(ipo, now)) return false;
  return ALLOTMENT_QUEUE_STATUSES.has(ipo.status);
}

/** True once the listing day (local calendar day) is over. */
export function isListingPassed(ipo: Pick<Ipo, 'listingDate'>, now = Date.now()): boolean {
  if (!ipo.listingDate) return false;
  const d = new Date(ipo.listingDate);
  if (Number.isNaN(d.getTime())) return false;
  const endOfListingDay = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  return now >= endOfListingDay;
}

/**
 * Live-market visibility: an IPO stays visible through its listing date.
 * When no listing date is known, fall back to the old close + 4 day expiry.
 */
export function isHiddenFromMarket(ipo: Ipo, now = Date.now()): boolean {
  if (ipo.listingDate) {
    const d = new Date(ipo.listingDate);
    if (!Number.isNaN(d.getTime())) return isListingPassed(ipo, now);
  }
  return isClosedExpired(ipo.closeDate, ipo.notes, 4);
}

/** Estimated gain for an applied IPO (total for applied/allotted lots). */
export function rowProfit(r: Ipo): number {
  if (r.status === 'Not Allotted' || r.status === 'Refund Pending') return 0;
  const lots = r.status === 'Allotted' && r.allottedLots ? r.allottedLots : r.lotsApplied || 0;
  if (lots <= 0) return 0;
  if (isListingPassed(r) && r.actualListingPrice != null && r.actualListingPrice > 0) {
    return Math.round((r.actualListingPrice - r.issuePrice) * r.lotSize * lots * 100) / 100;
  }
  return calculateEstimatedProfit(r.currentGmp ?? null, r.lotSize, lots) ?? 0;
}

/** Estimated listing gain for one lot (used by watchlist and live market). */
export function estimatedGainPerLot(r: Ipo): number {
  if (r.currentGmp == null) return -Infinity;
  return Math.round(r.currentGmp * (r.lotSize || 15) * 100) / 100;
}

/** Event time used by the "Time" sort: nearest listing date first. */
export function listingTimestamp(r: Ipo): number {
  const raw = r.listingDate || r.closeDate || r.openDate;
  if (!raw) return Number.MAX_SAFE_INTEGER;
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? Number.MAX_SAFE_INTEGER : t;
}

export function sortIposByMode<T extends Ipo>(
  list: T[],
  mode: IpoSortMode,
  gain: (r: T) => number = estimatedGainPerLot,
): T[] {
  const out = [...list];
  if (mode === 'gain') {
    out.sort((a, b) => gain(b) - gain(a));
  } else {
    out.sort((a, b) => listingTimestamp(a) - listingTimestamp(b));
  }
  return out;
}

export function deriveBookStats(rows: Ipo[]) {
  const applied = rows.filter(isAppliedIpo);
  const watchlisted = rows.filter(isWatchlistedIpo);
  const activeApplied = applied.filter((r) => !isListingPassed(r));
  const listedApplied = applied.filter((r) => isListingPassed(r));
  const activeWatchlist = watchlisted.filter((r) => !isListingPassed(r));
  const listedWatchlist = watchlisted.filter((r) => isListingPassed(r));

  const countStatus = (s: string) => applied.filter((r) => r.status === s).length;
  const allotted = countStatus('Allotted');
  const notAllotted = countStatus('Not Allotted');
  const awaitingAllotment = countStatus('Applied') + countStatus('Allotment Pending');
  const refundPending = countStatus('Refund Pending');

  let capital = 0;
  let potentialGain = 0;
  let allottedGain = 0;
  let notAllottedRefund = 0;
  for (const r of applied) {
    const investment =
      r.investment ?? Math.round((r.issuePrice || 0) * (r.lotSize || 0) * (r.lotsApplied || 0));
    capital += investment;
    if (r.status === 'Not Allotted' || r.status === 'Refund Pending') {
      notAllottedRefund += investment;
      continue;
    }
    const gain = rowProfit(r);
    potentialGain += gain;
    if (r.status === 'Allotted') allottedGain += gain;
  }

  return {
    applied,
    allottedRows: applied.filter((r) => r.status === 'Allotted'),
    notAllottedRows: applied.filter((r) => r.status === 'Not Allotted' || r.status === 'Refund Pending'),
    watchlistRows: watchlisted,
    activeApplied: activeApplied.length,
    listedApplied: listedApplied.length,
    watchlisted: watchlisted.length,
    activeWatchlist: activeWatchlist.length,
    listedWatchlist: listedWatchlist.length,
    allotted,
    notAllotted,
    awaitingAllotment,
    refundPending,
    capital,
    potentialGain,
    allottedGain,
    notAllottedRefund,
    estValue: capital + potentialGain,
  };
}
