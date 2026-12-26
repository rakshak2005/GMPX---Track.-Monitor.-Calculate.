import type { ComponentType } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  CalendarDays,
  Lock,
  SearchCheck,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

const EASE = [0.2, 0.7, 0.2, 1] as const;

function rise(reduce: boolean | null, index = 0) {
  return {
    initial: reduce ? false : { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.32, delay: reduce ? 0 : index * 0.05, ease: EASE },
  };
}

/* ------------------------------------------------------------------ */
/* 01 — Live IPO Dashboard                                             */
/* ------------------------------------------------------------------ */

export function LiveDashboardPreview() {
  const reduce = useReducedMotion();
  const rows = [
    { state: 'Open', name: 'Mainboard issue', meta: 'Price band · Lot size · Dates', tone: 'open' },
    { state: 'Upcoming', name: 'SME issue', meta: 'Opens soon · Key dates', tone: 'soon' },
    { state: 'Closed', name: 'Mainboard issue', meta: 'Closed · Allotment tracked', tone: 'closed' },
  ];

  return (
    <div className="fsp fsp-dash">
      <div className="fsp-dash-top">
        <div className="fsp-seg">
          <span className="is-active">Open</span>
          <span>Upcoming</span>
          <span>Closed</span>
        </div>
        <span className="fsp-live">
          <i />
          Live board
        </span>
      </div>

      <div className="fsp-dash-list">
        {rows.map((row, index) => (
          <motion.div key={row.state} className="fsp-dash-row" {...rise(reduce, index)}>
            <span className={`fsp-dot is-${row.tone}`} />
            <span className="fsp-dash-name">
              <strong>{row.name}</strong>
              <small>{row.meta}</small>
            </span>
            <span className="fsp-dash-bars">
              <i />
              <i />
              <i />
            </span>
            <span className={`fsp-chip is-${row.tone}`}>{row.state}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 02 — Est. Growth %                                                      */
/* ------------------------------------------------------------------ */

const GMP_LINE =
  'M 0 72 C 30 68 48 62 76 64 S 122 54 152 54 S 200 44 230 38 S 282 40 312 28 S 366 20 398 14 L 420 10';
const GMP_AREA = `${GMP_LINE} L 420 92 L 0 92 Z`;

export function GmpPulsePreview() {
  const reduce = useReducedMotion();

  return (
    <div className="fsp fsp-gmp">
      <div className="fsp-mini-head">
        <div>
          <span className="fsp-label">Est. growth trend</span>
          <strong>Growth movement</strong>
        </div>
        <span className="fsp-metric">
          <TrendingUp size={12} strokeWidth={1.9} aria-hidden="true" />
          Estimated listing price
        </span>
      </div>

      <div className="fsp-gmp-chart">
        <svg viewBox="0 0 420 92" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="fspGmpFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C7F464" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#C7F464" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[22, 44, 66].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="420"
              y2={y}
              stroke="rgba(11,21,18,.07)"
              strokeDasharray="3 6"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line
            x1="0"
            y1="58"
            x2="420"
            y2="58"
            stroke="rgba(11,21,18,.22)"
            strokeDasharray="5 5"
            vectorEffect="non-scaling-stroke"
          />
          <path d={GMP_AREA} fill="url(#fspGmpFill)" className="fsp-gmp-area" />
          <motion.path
            d={GMP_LINE}
            stroke="#4C7A1E"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.95, ease: EASE }}
          />
          <motion.circle
            cx="418"
            cy="10"
            r="4"
            fill="#C7F464"
            stroke="#FBFAF6"
            strokeWidth="2"
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.75, ease: EASE }}
          />
        </svg>
        <div className="fsp-gmp-axis">
          <span>Issue price</span>
          <span>Issue price + est. growth</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 03 — Subscription Tracking                                          */
/* ------------------------------------------------------------------ */

const SUBSCRIPTION_ROWS = [
  { label: 'Retail', width: '74%' },
  { label: 'NII / HNI', width: '56%' },
  { label: 'QIB', width: '38%' },
];

export function SubscriptionPreview() {
  const reduce = useReducedMotion();

  return (
    <div className="fsp fsp-sub">
      <div className="fsp-mini-head">
        <div>
          <span className="fsp-label">Demand distribution</span>
          <strong>Retail · NII / HNI · QIB</strong>
        </div>
        <span className="fsp-metric">
          <BarChart3 size={12} strokeWidth={1.9} aria-hidden="true" />
          Bidding window
        </span>
      </div>

      <div className="fsp-sub-rows">
        {SUBSCRIPTION_ROWS.map((row, index) => (
          <motion.div key={row.label} className="fsp-sub-row" {...rise(reduce, index)}>
            <span className="fsp-sub-label">{row.label}</span>
            <span className="fsp-sub-track">
              <motion.span
                className="fsp-sub-fill"
                style={{ width: row.width }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : 0.12 + index * 0.09, ease: EASE }}
              />
            </span>
          </motion.div>
        ))}
      </div>

      <div className="fsp-sub-foot">
        <span>
          <i />
          1x marker
        </span>
        <span>Demand across the bidding window</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 04 — Allotment Desk                                                 */
/* ------------------------------------------------------------------ */

export function AllotmentDeskPreview() {
  const reduce = useReducedMotion();

  return (
    <div className="fsp fsp-allot">
      <div className="fsp-allot-form">
        <span className="fsp-label">PAN check</span>
        <div className="fsp-pan">
          <span>PAN</span>
          <strong>ABCDE••••F</strong>
          <SearchCheck size={13} strokeWidth={1.9} aria-hidden="true" />
        </div>
        <span className="fsp-allot-registrar">
          <ShieldCheck size={11} strokeWidth={1.9} aria-hidden="true" />
          Registrar matched · KFintech
        </span>
      </div>

      <motion.div className="fsp-allot-result" {...rise(reduce, 1)}>
        <span className="fsp-allot-scan" aria-hidden="true">
          <ShieldCheck size={18} strokeWidth={1.8} />
        </span>
        <div className="fsp-allot-result-text">
          <span className="fsp-label">Registrar status</span>
          <strong>Checking against your PAN</strong>
          <span className="fsp-allot-progress" aria-hidden="true">
            <i />
          </span>
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 05 — Retail Chances                                                 */
/* ------------------------------------------------------------------ */

export function RetailChancesPreview() {
  const reduce = useReducedMotion();

  return (
    <div className="fsp fsp-chance">
      <div className="fsp-chance-ring">
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="47" stroke="rgba(11,21,18,.08)" strokeWidth="9" />
          <motion.circle
            cx="60"
            cy="60"
            r="47"
            stroke="#8FD83C"
            strokeWidth="9"
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 0.34 }}
            transition={{ duration: reduce ? 0 : 0.9, ease: EASE }}
          />
          <circle cx="60" cy="60" r="34" stroke="rgba(11,21,18,.06)" strokeDasharray="2 5" />
        </svg>
        <span className="fsp-chance-center">
          <strong>1 lot</strong>
          <small>estimate</small>
        </span>
      </div>

      <motion.div className="fsp-chance-info" {...rise(reduce, 1)}>
        <span className="fsp-label">Allotment odds before you bid</span>
        <div className="fsp-chance-lots">
          <span className="is-active">1 lot</span>
          <span>2 lots</span>
          <span>3 lots</span>
        </div>
        <p>Estimate only — final allotment follows the registrar&apos;s lottery draw.</p>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 06 — IPO Book                                                       */
/* ------------------------------------------------------------------ */

const BOOK_ROWS = [
  { name: 'Mainboard issue', lots: '1', category: 'Retail', status: 'Allotted', tone: 'lime' },
  { name: 'SME issue', lots: '2', category: 'Retail', status: 'In process', tone: 'ink' },
  { name: 'Mainboard issue', lots: '1', category: 'HNI', status: 'Saved', tone: 'muted' },
];

export function IpoBookPreview() {
  const reduce = useReducedMotion();

  return (
    <div className="fsp fsp-book">
      <div className="fsp-book-head">
        <span>Application</span>
        <span>Lots</span>
        <span>Category</span>
        <span>Status</span>
      </div>
      <div className="fsp-book-rows">
        {BOOK_ROWS.map((row, index) => (
          <motion.div key={`${row.name}-${row.category}`} className="fsp-book-row" {...rise(reduce, index)}>
            <span className="fsp-book-name">
              <i className={`fsp-dot is-${row.tone}`} />
              {row.name}
            </span>
            <span className="fsp-book-lots">{row.lots}</span>
            <span className="fsp-book-cat">{row.category}</span>
            <span className={`fsp-chip is-${row.tone}`}>{row.status}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 07 — Profit Tracker                                                 */
/* ------------------------------------------------------------------ */

export function ProfitTrackerPreview() {
  const reduce = useReducedMotion();

  return (
    <div className="fsp fsp-profit">
      <div className="fsp-profit-tiles">
        <div className="fsp-profit-tile">
          <span className="fsp-profit-icon" aria-hidden="true">
            <Lock size={13} strokeWidth={1.8} />
          </span>
          <span className="fsp-profit-tile-text">
            <small>Blocked capital</small>
            <motion.i
              className="fsp-skel"
              style={{ width: '72%' }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduce ? 0 : 0.55, ease: EASE }}
            />
          </span>
        </div>

        <div className="fsp-profit-tile is-gain">
          <span className="fsp-profit-icon" aria-hidden="true">
            <TrendingUp size={13} strokeWidth={1.8} />
          </span>
          <span className="fsp-profit-tile-text">
            <small>Estimated gain</small>
            <motion.i
              className="fsp-skel is-lime"
              style={{ width: '46%' }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.15, ease: EASE }}
            />
          </span>
        </div>
      </div>

      <div className="fsp-profit-split">
        <span className="fsp-profit-track" aria-hidden="true">
          <motion.i
            className="is-blocked"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
          />
          <motion.i
            className="is-gain"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : 0.25, ease: EASE }}
          />
          <motion.i
            className="is-free"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.32, ease: EASE }}
          />
        </span>
        <div className="fsp-profit-foot">
          <span>Lots applied</span>
          <span>Issue price</span>
          <span>Est. growth %</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 08 — IPO Calendar                                                   */
/* ------------------------------------------------------------------ */

const CALENDAR_EVENTS = [
  { day: '12', label: 'Open', tone: 'done' },
  { day: '16', label: 'Close', tone: 'done' },
  { day: '18', label: 'Allotment', tone: 'current' },
  { day: '20', label: 'Listing', tone: 'next' },
];

export function IpoCalendarPreview() {
  const reduce = useReducedMotion();

  return (
    <div className="fsp fsp-cal">
      <div className="fsp-mini-head">
        <div>
          <span className="fsp-label">Event timeline</span>
          <strong>Open, close, allotment and listing</strong>
        </div>
        <span className="fsp-metric">
          <CalendarDays size={12} strokeWidth={1.9} aria-hidden="true" />
          Mainboard + SME
        </span>
      </div>

      <div className="fsp-cal-line">
        <span className="fsp-cal-track" aria-hidden="true" />
        <motion.span
          className="fsp-cal-progress"
          aria-hidden="true"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
        />
        {CALENDAR_EVENTS.map((event, index) => (
          <motion.div
            key={event.label}
            className={`fsp-cal-event is-${event.tone}`}
            {...rise(reduce, index)}
          >
            <span className="fsp-cal-day">{event.day}</span>
            <span className="fsp-cal-dot" aria-hidden="true" />
            <span className="fsp-cal-label">{event.label}</span>
          </motion.div>
        ))}
      </div>
      <div className="fsp-cal-month" aria-hidden="true">
        <span>Issue opens</span>
        <span>Bidding closes</span>
        <span>Allotment</span>
        <span>Listing day</span>
      </div>
    </div>
  );
}

export const WORKSPACE_PREVIEWS: Record<string, ComponentType> = {
  dashboard: LiveDashboardPreview,
  gmp: GmpPulsePreview,
  subscription: SubscriptionPreview,
  allotment: AllotmentDeskPreview,
  chances: RetailChancesPreview,
  book: IpoBookPreview,
  profit: ProfitTrackerPreview,
  calendar: IpoCalendarPreview,
};
