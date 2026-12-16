import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Logo } from '../components/Brand';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { useAuth } from '../../hooks/useAuth';

const BENEFITS = [
  {
    icon: TrendingUp,
    title: 'Live GMP pulse',
    body: 'Track grey-market premium shifts and listing estimates in real time.',
  },
  {
    icon: BarChart3,
    title: 'Your IPO book',
    body: 'Applications, lots, allotment odds and gains — saved to your account.',
  },
  {
    icon: Sparkles,
    title: 'AI + alerts that follow you',
    body: 'Allotment checks, smart reminders and mail alerts across every device.',
  },
];

function decorativeDelay(reduce: boolean, index: number) {
  return reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.75, delay: 0.08 + index * 0.08, ease: [0.2, 0.7, 0.2, 1] as const } };
}

export function SignInPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const reduce = Boolean(useReducedMotion());
  const [error, setError] = useState('');
  const [signedIn, setSignedIn] = useState(false);

  const rawNext = params.get('next') || '/dashboard';
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';

  useEffect(() => {
    if (!loading && user) {
      navigate(next, { replace: true });
    }
  }, [loading, user, next, navigate]);

  const onSuccess = () => {
    setError('');
    setSignedIn(true);
  };

  return (
    <div className="signin-page grain">
      <div className="signin-grid fin-grid" aria-hidden="true" />
      <div className="signin-glow signin-glow-a" aria-hidden="true" />
      <div className="signin-glow signin-glow-b" aria-hidden="true" />
      <div className="signin-watermark" aria-hidden="true">
        GMPX
      </div>

      <header className="signin-top">
        <Link to="/" className="signin-home-logo" aria-label="GMPX home">
          <Logo />
        </Link>
        <div className="signin-top-right">
          <span className="signin-secure-chip">
            <LockKeyhole size={11} aria-hidden="true" />
            Google secured · Firebase
          </span>
          <Link to="/" className="signin-back-link">
            <ArrowLeft size={13} aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="signin-shell">
        <section className="signin-story">
          <motion.div {...decorativeDelay(reduce, 0)}>
            <span className="signin-kicker">
              <span className="signin-kicker-dot" aria-hidden="true" />
              GMPX member access
            </span>
          </motion.div>

          <motion.h1 className="signin-title" {...decorativeDelay(reduce, 1)}>
            See beyond
            <br />
            <span className="hero-highlight">the Bid.</span>
            <span className="signin-title-tail">Sign in once. Own your IPO desk.</span>
          </motion.h1>

          <motion.p className="signin-sub" {...decorativeDelay(reduce, 2)}>
            One tap with Google opens your IPO book, live GMP pulse, allotment checks and AI alerts —
            private, synced and ready wherever you are.
          </motion.p>

          <motion.ul className="signin-benefits" {...decorativeDelay(reduce, 3)}>
            {BENEFITS.map((item) => (
              <li key={item.title}>
                <span className="signin-benefit-icon">
                  <item.icon size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.body}</span>
                </div>
              </li>
            ))}
          </motion.ul>

          <motion.div className="signin-tape" aria-hidden="true" {...decorativeDelay(reduce, 4)}>
            <div className="signin-tape-track">
              {[0, 1].map((copy) => (
                <div className="signin-tape-group" key={copy}>
                  <span>
                    GMP PULSE <strong>+18.4%</strong>
                  </span>
                  <i />
                  <span>
                    RETAIL <strong>4.2×</strong>
                  </span>
                  <i />
                  <span>
                    ALLOTMENT <strong>SYNCED</strong>
                  </span>
                  <i />
                  <span>
                    IPO CALENDAR <strong>LIVE</strong>
                  </span>
                  <i />
                  <span>
                    AI CHECKS <strong>READY</strong>
                  </span>
                  <i />
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        <motion.section
          className="signin-card-stage"
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0, y: 30, scale: 0.97 },
                animate: { opacity: 1, y: 0, scale: 1 },
                transition: { duration: 0.85, delay: 0.12, ease: [0.2, 0.7, 0.2, 1] as const },
              })}
          aria-label="Sign in to GMPX"
        >
          <div className="signin-float signin-float-top" aria-hidden="true">
            <span className="signin-float-dot" />
            Google verified
            <strong>1-click</strong>
          </div>
          <div className="signin-float signin-float-bottom" aria-hidden="true">
            <span>
              <span className="signin-float-label">IPO BOOK</span>
              <strong>Saved &amp; synced</strong>
            </span>
            <CheckCircle2 size={16} />
          </div>

          <div className="signin-card">
            <div className="signin-card-meta">
              <span>01 / Secure sign-in</span>
              <span className="signin-card-meta-right">
                <ShieldCheck size={11} aria-hidden="true" />
                Encrypted session
              </span>
            </div>

            <div className="signin-card-logo">
              <Logo />
              <span>IPO Terminal</span>
            </div>

            <h2 className="signin-card-title">
              {signedIn ? (
                <>
                  You&apos;re in.
                  <br />
                  Opening your desk<span className="signin-dots">…</span>
                </>
              ) : (
                <>
                  Welcome to
                  <br />
                  <span>GMPX.</span>
                </>
              )}
            </h2>
            <p className="signin-card-copy">
              {signedIn
                ? 'Setting up your workspace and loading live IPO data.'
                : 'No passwords to remember. Continue with your Google account to enter the terminal in seconds.'}
            </p>

            <div className="signin-google-wrap">
              <GoogleSignInButton
                size="lg"
                label="Continue with Google"
                busyLabel="Opening Google…"
                onSuccess={onSuccess}
                onError={(message) => setError(message)}
              />
              {error && (
                <div className="signin-error" role="alert">
                  {error}
                </div>
              )}
            </div>

            <div className="signin-or">
              <span />
              <em>Google is the only sign-in option</em>
              <span />
            </div>

            <ul className="signin-trust">
              <li>
                <CheckCircle2 size={13} aria-hidden="true" />
                New to GMPX? Your account is created automatically on first sign-in.
              </li>
              <li>
                <CheckCircle2 size={13} aria-hidden="true" />
                A welcome email is sent to your Gmail address once you join.
              </li>
              <li>
                <CheckCircle2 size={13} aria-hidden="true" />
                We never see or store your Google password.
              </li>
            </ul>

            <div className="signin-card-foot">
              <Link to="/admin" className="signin-admin-link">
                <LockKeyhole size={11} aria-hidden="true" />
                Admin console
                <ArrowUpRight size={11} aria-hidden="true" />
              </Link>
              <span>Track. Monitor. Calculate.</span>
            </div>
          </div>
        </motion.section>
      </main>

      <footer className="signin-footer">
        <span>© 2026 GMPX. All rights reserved.</span>
        <span className="signin-footer-mid">
          <i aria-hidden="true" /> GMP &amp; listing estimates are unofficial indicators
        </span>
        <Link to="/privacy">Privacy Policy</Link>
      </footer>
    </div>
  );
}
