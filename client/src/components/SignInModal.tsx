import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, LockKeyhole, Sparkles } from 'lucide-react';
import { Logo } from '../landing/components/Brand';
import { GoogleSignInButton } from '../landing/components/GoogleSignInButton';

/**
 * IPOX's one and only sign-in surface: the split "Members only" popup.
 * Opened by Sign In / Get Started / Explore IPO Market and whenever a guest
 * reaches a protected route. Google via Firebase is the only way in.
 */
export function SignInModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setError('');
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="gmpx-gate" role="dialog" aria-modal="true" aria-labelledby="gmpx-gate-title">
          <motion.div
            className="gmpx-gate-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: 'easeOut' }}
            onClick={onClose}
          />
          <motion.div
            className="gmpx-gate-card"
            initial={{ opacity: 0, y: 34, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.62, ease: [0.16, 0.84, 0.28, 1] }}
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
                  IPOX is a private workspace for your IPO applications, estimated growth and allotment
                  checks. Sign in with Google to unlock it.
                </p>
              </div>

              <div className="gmpx-gate-mini" aria-hidden="true">
                <div>
                  <span>Est. growth %</span>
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
              <span className="gmpx-gate-eyebrow">IPOX access · 01</span>
              <h3 id="gmpx-gate-title">
                Sign in to keep <span>exploring.</span>
              </h3>
              <p className="gmpx-gate-lead">
                Access the full IPOX website and IPO terminal with your Google account. No forms, no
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
                onSuccess={() => {
                  setError('');
                  onSuccess();
                }}
                onError={(message) => setError(message)}
              />

              {error && (
                <div className="gmpx-gate-error" role="alert">
                  {error}
                </div>
              )}

              <p className="gmpx-gate-note">
                Authentication is handled by Google via Firebase. We only receive your name, email and
                profile photo.
              </p>
              <motion.button
                type="button"
                className="gmpx-gate-close"
                onClick={onClose}
                aria-label="Go back"
                title="Go back"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.35, delay: 0.12, ease: 'easeOut' }}
              >
                <ArrowLeft size={13} aria-hidden="true" />
                <span>Back</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
