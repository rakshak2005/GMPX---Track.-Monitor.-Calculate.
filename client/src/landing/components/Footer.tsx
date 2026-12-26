import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Logo } from './Brand';

const COLUMNS = [
  {
    title: 'Platform',
    links: [
      { label: 'Features', to: '/#features' },
      { label: 'Live IPOs', to: '/dashboard' },
      { label: 'Est. Growth %', to: '/gmp' },
      { label: 'Allotment Desk', to: '/allotment' },
      { label: 'IPO Book', to: '/ipos' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About IPOX', to: '/about' },
      { label: 'New to IPOs', to: '/#ipo-guide' },
      { label: 'Developer', to: '/developer' },
      { label: 'Our Technology', to: '/about#technology' },
      { label: 'Contact', to: '/about#contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Retail Chances', to: '/retail-allotment' },
      { label: 'IPO Calendar', to: '/calendar' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Risk Disclosure', to: '/privacy#risk' },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!valid) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setJoined(true);
    setEmail('');
  };

  return (
    <footer className="gmp-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" aria-label="IPOX home">
            <Logo />
          </Link>
          <p className="footer-desc">A simple IPO tracking workspace, from price band to listing.</p>

          <form className="footer-brief" onSubmit={onSubmit} aria-label="Subscribe to the IPOX IPO brief">
            <label htmlFor="footer-email" className="sr-only" style={{ position: 'absolute', left: -9999 }}>
              Email address
            </label>
            <input
              id="footer-email"
              type="email"
              className="gmp-input"
              placeholder="The daily IPO brief"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby="footer-brief-note"
            />
            <button type="submit" aria-label="Subscribe">
              {joined ? <Check size={15} /> : <ArrowRight size={15} />}
            </button>
          </form>
          <p id="footer-brief-note" className="footer-brief-note" role="status">
            {error || (joined ? 'You are on the list. Sample signup, no email sent.' : 'Illustrative sample signup. No email sent.')}
          </p>

          <div className="footer-status" style={{ marginTop: 18 }}>
            <span className="chip-dot" aria-hidden="true" />
            IPO desk · Sample data
          </div>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="footer-col-title">{column.title}</h2>
            <nav aria-label={column.title}>
              {column.links.map((link) => (
                <Link key={link.label} to={link.to} className="footer-link">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="footer-mid">
        <div className="footer-legal">
          <span>© 2026 IPOX. All rights reserved.</span>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/privacy#terms">Terms of Service</Link>
          <Link to="/privacy#risk">Risk Disclosure</Link>
          <Link to="/admin">Admin</Link>
        </div>
        <span className="eyebrow" style={{ fontSize: 8 }}>
          Track. Monitor. Calculate.
        </span>
      </div>

      <p className="footer-disclaimer">
        Estimated growth percentage and estimated listing prices are unofficial indicators and are not guaranteed. Actual listing prices may
        differ. IPOX is an information and tracking tool, not an investment adviser. Investing involves risk, including
        possible loss of principal.
      </p>

      <div className="footer-wordmark" aria-hidden="true">
        IPOX
      </div>
    </footer>
  );
}
