import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import './pan-nudge.css';

const PAN_KEY = 'gmpx_investor_pan';
const DISMISS_KEY = 'gmpx_pan_nudge_dismissed';

export function readInvestorPan(userPan?: string): string {
  try {
    return (userPan || localStorage.getItem(PAN_KEY) || '').trim().toUpperCase();
  } catch {
    return (userPan || '').trim().toUpperCase();
  }
}

function isDismissed(): boolean {
  try {
    /* "Later" hides the card for the rest of this browser session only. */
    return sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Small bottom-left reminder shown across the terminal when the signed-in
 * investor has not saved a PAN yet. Disappears by itself once a PAN is saved
 * or when the visitor dismisses it.
 */
export function PanNudge() {
  const { user } = useAuth();
  const location = useLocation();
  const [pan, setPan] = useState(() => readInvestorPan(user?.preferences?.pan));
  const [dismissed, setDismissed] = useState(isDismissed);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setPan(readInvestorPan(user?.preferences?.pan));
  }, [user]);

  useEffect(() => {
    const sync = () => setPan(readInvestorPan(user?.preferences?.pan));
    window.addEventListener('gmpx-pan-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('gmpx-pan-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, [user]);

  useEffect(() => {
    const t = window.setTimeout(() => setVisible(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* ignore storage failures */
    }
    setDismissed(true);
  };

  if (dismissed || pan.length >= 10) return null;
  /* These pages already surface the PAN field front and centre. */
  if (location.pathname === '/settings' || location.pathname === '/allotment') return null;
  if (!visible) return null;

  return (
    <aside className="pan-nudge" role="complementary" aria-label="Add PAN for live allotment alerts">
      <button type="button" className="pan-nudge-close" onClick={dismiss} aria-label="Dismiss PAN reminder">
        <X size={14} />
      </button>
      <div className="pan-nudge-icon" aria-hidden="true">
        <ShieldCheck size={17} />
      </div>
      <div className="pan-nudge-copy">
        <div className="pan-nudge-title">Unlock live allotment alerts</div>
        <p className="pan-nudge-text">
          Add your PAN to auto-check registrars from 7 PM and get your allotment result on Gmail.
        </p>
        <div className="pan-nudge-actions">
          <Link to="/settings" className="pan-nudge-cta">
            Add PAN
            <ArrowRight size={13} />
          </Link>
          <button type="button" className="pan-nudge-later" onClick={dismiss}>
            Later
          </button>
        </div>
      </div>
    </aside>
  );
}
