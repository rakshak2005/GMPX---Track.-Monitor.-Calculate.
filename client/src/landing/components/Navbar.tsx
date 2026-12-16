import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LogIn, Menu, X } from 'lucide-react';
import { Logo } from './Brand';
import { Button } from './Button';
import { usePrefersReducedMotion } from '../hooks/useEnvironment';
import { useAuth } from '../../hooks/useAuth';
import { useSignInModal } from '../../hooks/useSignInModal';

const NAV_ITEMS = [
  { label: 'Features', to: '/#features' },
  { label: 'New to IPOs', to: '/#ipo-guide' },
  { label: 'Products', to: '/products' },
  { label: 'Intelligence', to: '/intelligence' },
  { label: 'Developer', to: '/developer' },
  { label: 'About', to: '/about' },
];

export function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = usePrefersReducedMotion();
  const { user } = useAuth();
  const { openSignIn } = useSignInModal();
  const onHome = location.pathname === '/';
  const firstName = user ? (user.name || user.email).split(/[\s@]/)[0] : '';
  const isActive = (to: string) => {
    const [path, hash] = to.split('#');
    if (hash) return location.pathname === path && location.hash === `#${hash}`;
    return location.pathname === path;
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className={`gmp-nav ${scrolled || !onHome ? 'is-scrolled' : ''}`}>
        <div className="gmp-container gmp-nav-inner">
          <Link to="/" aria-label="GMPX home" className="gmp-logo">
            <Logo />
          </Link>

          <nav className="gmp-nav-links" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`gmp-nav-link ${isActive(item.to) ? 'is-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="gmp-nav-actions">
            {user ? (
              <Link to="/dashboard" className="gmp-nav-signin gmp-nav-account" aria-label={`Open terminal as ${firstName}`}>
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span className="gmp-nav-avatar-fallback" aria-hidden="true">
                    {firstName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="gmp-nav-account-name">{firstName || 'Account'}</span>
              </Link>
            ) : (
              <button type="button" className="gmp-nav-signin" onClick={() => openSignIn()}>
                <LogIn size={13} aria-hidden="true" />
                Sign In
              </button>
            )}
            {user ? (
              <Button to="/dashboard" variant="lime" size="sm" arrow className="gmp-nav-cta">
                Open Terminal
              </Button>
            ) : (
              <Button
                variant="lime"
                size="sm"
                arrow
                className="gmp-nav-cta"
                onClick={() => openSignIn()}
              >
                Get Started
              </Button>
            )}
            <button
              type="button"
              className="nav-burger"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={reduce ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="mobile-menu-head">
              <Link to="/" aria-label="GMPX home" onClick={() => setOpen(false)}>
                <Logo />
              </Link>
              <button
                type="button"
                className="nav-burger"
                style={{ display: 'inline-flex' }}
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <nav className="mobile-menu-links" aria-label="Mobile primary">
              {NAV_ITEMS.map((item, index) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="mobile-menu-link"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                  <span>0{index + 1}</span>
                </Link>
              ))}
            </nav>

            <div className="mobile-menu-foot">
              {user ? (
                <>
                  <div className="mobile-menu-account">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="gmp-nav-avatar-fallback" aria-hidden="true">
                        {firstName.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <strong>{user.name || firstName}</strong>
                      <span>{user.email}</span>
                    </div>
                  </div>
                  <Button to="/dashboard" variant="lime" onClick={() => setOpen(false)} arrow>
                    Open Terminal
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ink"
                    arrow
                    onClick={() => {
                      setOpen(false);
                      openSignIn();
                    }}
                  >
                    Sign in with Google
                  </Button>
                  <Button
                    variant="lime"
                    arrow
                    onClick={() => {
                      setOpen(false);
                      openSignIn();
                    }}
                  >
                    Get Started
                  </Button>
                </>
              )}
              <p className="eyebrow" style={{ marginTop: 8 }}>
                Track. Monitor. Calculate.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
