import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, LockKeyhole, Sparkles } from 'lucide-react';
import { Logo } from './Brand';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useAuth } from '../../hooks/useAuth';

/**
 * Compulsory Google sign-in gate for the GMPX website. It appears after a
 * longer, calmer delay than the old helper bot and cannot be skipped —
 * visitors sign in once with Google, then the gate never shows again.
 */
const SHOW_DELAY_MS = 6500;

export function WelcomeBot() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading || user) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [loading, user]);

  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      // Compulsory gate: Escape should not dismiss it.
      if (event.key === 'Escape') event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [visible]);

  if (!visible || user) return null;

  return (
    <div className="gmpx-gate" role="dialog" aria-modal="true" aria-labelledby="gmpx-gate-title">
      <motion.div
        className="gmpx-gate-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        className="gmpx-gate-card"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <div className="gmpx-gate-visual">
          <div className="gmpx-gate-visual-grid" aria-hidden="true" />
          <div className="gmpx-gate-brand">
            <Logo wordClassName="gmpx-gate-logo" />
            <span className="gmpx-gate-badge">
              <LockKeyhole size={10} aria-hidden="true" />
              Members only
            </span>
          </div>

          <div className="gmpx-gate-visual-copy">
            <span className="gmpx-gate-kicker">
              <span className="gmpx-gate-pulse" aria-hidden="true" />
              IPO desk · Live access
            </span>
            <h2>
              Your IPO book,
              <br />
              <span className="gmpx-gate-highlight">one tap away.</span>
            </h2>
            <p>
              GMPX is a private workspace for your IPO applications, GMP pulse and allotment checks.
              Sign in with Google to unlock it.
            </p>
          </div>

          <div className="gmpx-gate-mini" aria-hidden="true">
            <div>
              <span>GMP pulse</span>
              <strong>+18.4%</strong>
            </div>
            <div className="gmpx-gate-mini-chart">
              <svg viewBox="0 0 132 34" fill="none">
                <path
                  d="M2 27 L18 22 L34 25 L50 16 L66 19 L82 10 L98 13 L114 6 L130 8"
                  stroke="#C7F464"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="130" cy="8" r="3" fill="#C7F464" />
              </svg>
            </div>
            <div>
              <span>Allotment desk</span>
              <strong>Synced</strong>
            </div>
          </div>
        </div>

        <div className="gmpx-gate-panel">
          <span className="gmpx-gate-eyebrow">GMPX access · 01</span>
          <h3 id="gmpx-gate-title">
            Sign in to keep <span>exploring.</span>
          </h3>
          <p className="gmpx-gate-lead">
            Access the full GMPX website and IPO terminal with your Google account. No forms, no
            passwords — just one secure tap.
          </p>

          <ul className="gmpx-gate-list">
            <li>
              <CheckCircle2 size={14} aria-hidden="true" />
              Save your IPO book, PAN checks &amp; alerts
            </li>
            <li>
              <CheckCircle2 size={14} aria-hidden="true" />
              Sync across mobile and desktop automatically
            </li>
            <li>
              <CheckCircle2 size={14} aria-hidden="true" />
              Welcome email lands in your Google inbox
            </li>
          </ul>

          <GoogleSignInButton
            size="lg"
            label="Continue with Google"
            busyLabel="Opening Google…"
            onSuccess={() => setVisible(false)}
            onError={(message) => setError(message)}
          />

          {error && (
            <div className="gmpx-gate-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="button"
            className="gmpx-gate-page-link"
            onClick={() => navigate('/signin')}
          >
            <Sparkles size={12} aria-hidden="true" />
            Prefer the full sign-in page?
            <ArrowUpRight size={12} aria-hidden="true" />
          </button>

          <p className="gmpx-gate-note">
            Authentication is handled by Google via Firebase. We only receive your name, email and
            profile photo.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
