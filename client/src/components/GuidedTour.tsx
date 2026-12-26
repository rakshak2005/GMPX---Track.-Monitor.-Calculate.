import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import './guided-tour.css';
import { useAuth } from '../hooks/useAuth.js';

export const TOUR_START_EVENT = 'gmpx-start-tour';
const STORAGE_KEY = 'gmpx_tour_v1';

function userStorageKey(userId: string): string {
  return `${STORAGE_KEY}:${userId}`;
}

function safeReadLegacyDone(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function safeReadUserDone(userId: string): boolean {
  try {
    return localStorage.getItem(userStorageKey(userId)) === '1';
  } catch {
    return false;
  }
}

function markLocalDone(userId: string): void {
  try {
    localStorage.setItem(userStorageKey(userId), '1');
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* ignore storage failures */
  }
}

interface TourStep {
  id: string;
  kicker: string;
  title: string;
  body: string;
  points?: string[];
  icon: LucideIcon;
  /** Route to open for this step. Omitted for intro/outro steps. */
  route?: string;
  /** Selector for the element to spotlight. Omitted for centered steps. */
  target?: string;
}

const STEPS: TourStep[] = [
  {
    id: 'welcome',
    kicker: 'Welcome to IPOX',
    title: 'Your IPO desk, in 60 seconds',
    body: 'Here is a quick walkthrough of how IPOX takes you from spotting an IPO to tracking your allotment — from Allotment Desk and IPO Book to the live marketplace.',
    icon: Compass,
  },
  {
    id: 'allotment',
    kicker: 'Step 1 · Allotment Desk',
    title: 'Know your allotment first',
    body: 'Save your PAN once and IPOX checks the one registrar handling each IPO — KFintech, MUFG Intime or Bigshare — automatically every minute from 7:00 PM on allotment day.',
    points: [
      'Single-registrar auto checks on allotment dates',
      'One-tap manual verification with your PAN',
      'Completed results move to My IPO Book',
    ],
    icon: ShieldCheck,
    route: '/allotment',
    target: '[data-tour="allotment-pan"]',
  },
  {
    id: 'book',
    kicker: 'Step 2 · My IPO Book',
    title: 'Every application in one book',
    body: 'Your applied IPOs and watchlist come together here. See allotment status, capital blocked, refunds pending and estimated listing gains at a glance.',
    points: [
      'Filter by Applied, Watchlist, Allotted or Listed',
      'Sort by Est. Growth %, profit, capital or listing date',
      'Active entries stay until listing day, then move to history',
    ],
    icon: BriefcaseBusiness,
    route: '/ipos',
    target: '[data-tour="ipo-book"]',
  },
  {
    id: 'market',
    kicker: 'Step 3 · Live IPO Market',
    title: 'Track the live marketplace',
    body: 'This is the live IPO marketplace — active and upcoming issues with estimated growth, subscription demand, estimated listing price and profit per lot.',
    points: [
      'Switch between All, Open, Upcoming and Closed views',
      'Sort by Est. Growth %, gain per lot or closing date',
      'Open any IPO to see its full detail page',
    ],
    icon: LayoutGrid,
    route: '/dashboard',
    target: '[data-tour="ipo-market"]',
  },
  {
    id: 'applied-watchlist',
    kicker: 'Step 4 · Applied & Watchlist',
    title: 'Apply and watchlist in one tap',
    body: 'When you apply for an IPO, mark it as Applied with your lots in the market table. Bookmark anything you are still evaluating with Watchlist — both boxes update instantly.',
    points: [
      'Applied IPOs sit at the top with your tracked gain',
      'Watchlist keeps an eye on IPOs you have not applied to yet',
      'Both feed into My IPO Book and the Allotment Desk',
    ],
    icon: Bookmark,
    route: '/dashboard',
    target: '[data-tour="personal-boxes"]',
  },
  {
    id: 'done',
    kicker: "You're all set",
    title: 'Ready to explore IPOX',
    body: 'Start in the Live IPO Market — mark what you apply for, bookmark what you are watching, and let the Allotment Desk handle the rest on allotment day.',
    icon: Sparkles,
  },
];

interface SpotRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function GuidedTour() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updatePreferences } = useAuth();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<SpotRect | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const currentUserRef = useRef(user);
  const updatePreferencesRef = useRef(updatePreferences);
  currentUserRef.current = user;
  updatePreferencesRef.current = updatePreferences;

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const centered = !step.target;

  const markTourDone = useCallback(() => {
    const currentUser = currentUserRef.current;
    if (!currentUser) return;
    markLocalDone(currentUser.id);
    if (currentUser.preferences?.tourCompleted !== true) {
      void updatePreferencesRef.current({ tourCompleted: true }).catch(() => {
        /* local per-account flag still prevents repeats on this browser */
      });
    }
  }, []);

  /* Auto-start only once per account, after first registration / sign-in.
     (No ref guard here: React StrictMode runs effects twice in dev, and a ref
     set before the timer fires would cancel the tour on the second run.) */
  useEffect(() => {
    const currentUser = currentUserRef.current;
    if (!currentUser) return;

    const pref = currentUser.preferences?.tourCompleted;
    const localDone =
      safeReadUserDone(currentUser.id) || (pref === undefined && safeReadLegacyDone());
    const alreadyDone = pref === true || localDone;

    if (alreadyDone) {
      if (pref !== true) {
        markLocalDone(currentUser.id);
        void updatePreferencesRef.current({ tourCompleted: true }).catch(() => {});
      }
      return;
    }

    const t = window.setTimeout(() => {
      setIndex(0);
      setOpen(true);
    }, 1100);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  /* Hide the PAN nudge while the walkthrough overlay is on screen. */
  useEffect(() => {
    document.documentElement.classList.toggle('gt-open', open);
    return () => document.documentElement.classList.remove('gt-open');
  }, [open]);

  /* Allow replaying the tour from the sidebar / mobile menu. */
  useEffect(() => {
    const start = () => {
      setIndex(0);
      setOpen(true);
    };
    window.addEventListener(TOUR_START_EVENT, start);
    return () => window.removeEventListener(TOUR_START_EVENT, start);
  }, []);

  /* Open the route that belongs to the current step. */
  useEffect(() => {
    if (!open) return;
    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
    }
  }, [open, step.route, location.pathname, navigate]);

  const finish = useCallback(() => {
    markTourDone();
    setOpen(false);
    setRect(null);
  }, [markTourDone]);

  const goNext = useCallback(() => {
    if (index >= STEPS.length - 1) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
  }, [index, finish]);

  const goBack = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  /* Track the spotlight target (it can appear after route/data changes). */
  useEffect(() => {
    if (!open || !step.target) {
      setRect(null);
      return;
    }
    let scrolled = false;
    const measure = () => {
      const el = document.querySelector(step.target as string) as HTMLElement | null;
      if (!el) {
        setRect(null);
        return;
      }
      if (!scrolled) {
        scrolled = true;
        /* Park the target near the top (scroll-margin-top keeps it clear of the
           mobile header) so the coach card at the bottom never covers it. */
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const r = el.getBoundingClientRect();
      setRect((prev) => {
        if (
          prev &&
          Math.abs(prev.top - r.top) < 1 &&
          Math.abs(prev.left - r.left) < 1 &&
          Math.abs(prev.width - r.width) < 1 &&
          Math.abs(prev.height - r.height) < 1
        ) {
          return prev;
        }
        return { top: r.top, left: r.left, width: r.width, height: r.height };
      });
    };
    measure();
    const timer = window.setInterval(measure, 120);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, step.target]);

  /* Keyboard shortcuts: Esc skips, arrows move between steps. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, finish, goNext, goBack]);

  /* Move focus to the primary action whenever the step changes. */
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => nextBtnRef.current?.focus({ preventScroll: true }), 30);
    return () => window.clearTimeout(t);
  }, [open, index]);

  if (!open) return null;

  const Icon = step.icon;
  /* Visible viewport height (mobile browser bars shrink visualViewport). */
  const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
  /* If the spotlight sits low on a page that cannot scroll further, float the
     card above it so it never covers the feature being explained. */
  const rectBottom = rect ? rect.top + rect.height : 0;
  const cardOnTop =
    !centered && rect !== null && rect.top > 300 && rectBottom > viewportHeight - 340;

  return createPortal(
    <div className="gt-root" role="dialog" aria-modal="true" aria-labelledby="gt-title">
      <div className={centered ? 'gt-blocker gt-blocker--dim' : 'gt-blocker'} aria-hidden="true" />
      {!centered && rect && (
        <div
          className="gt-spot"
          aria-hidden="true"
          style={{
            top: Math.max(8, rect.top - 6),
            left: Math.max(8, rect.left - 6),
            width: Math.max(0, Math.min(window.innerWidth - 16, rect.width + 12)),
            height: Math.max(0, rect.height + 12),
          }}
        />
      )}

      <section
        className={`gt-card${centered ? ' gt-card--center' : ''}${cardOnTop ? ' gt-card--top' : ''}`}
      >
        <div className="gt-top">
          <div className="gt-icon">
            <Icon size={17} />
          </div>
          <div className="gt-meta">
            <span className="gt-kicker">{step.kicker}</span>
            <span className="gt-count">
              {index + 1} / {STEPS.length}
            </span>
          </div>
          <button type="button" className="gt-skip" onClick={finish}>
            Skip tour
            <X size={13} />
          </button>
        </div>

        <h2 id="gt-title" className="gt-title">
          {step.title}
        </h2>
        <p className="gt-body">{step.body}</p>

        {step.points && (
          <ul className="gt-points">
            {step.points.map((p) => (
              <li key={p}>
                <CheckCircle2 size={13} />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="gt-foot">
          <div className="gt-dots" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span
                key={s.id}
                className={i === index ? 'is-active' : i < index ? 'is-done' : ''}
              />
            ))}
          </div>
          <div className="gt-actions">
            {index > 0 && (
              <button type="button" className="gt-btn gt-btn--ghost" onClick={goBack}>
                <ArrowLeft size={14} />
                Back
              </button>
            )}
            <button
              ref={nextBtnRef}
              type="button"
              className="gt-btn gt-btn--primary"
              onClick={goNext}
            >
              {isLast ? 'Start exploring' : 'Next'}
              {!isLast && <ArrowRight size={14} />}
            </button>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}
