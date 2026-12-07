import { Link } from 'react-router-dom';
import { Logo } from './Brand';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'IPO Guide', to: '/#ipo-guide' },
      { label: 'AI Features', to: '/#ai-features' },
      { label: 'Platform Tour', to: '/#platform' },
      { label: 'Open Dashboard', to: '/dashboard' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About GMPX', to: '/about' },
      { label: 'Contact', to: '/about#contact' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/privacy#terms' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'What is an IPO?', to: '/#ipo-guide' },
      { label: 'What is GMP?', to: '/#ipo-guide' },
      { label: 'Allotment Desk', to: '/#platform' },
      { label: 'Risk Disclosure', to: '/privacy#risk' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="gmp-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" aria-label="GMPX home">
            <Logo />
          </Link>
          <p className="footer-desc">
            A simple IPO tracking workspace. Follow every issue from price band to allotment and listing.
          </p>

          <div className="footer-status" style={{ marginTop: 18 }}>
            <span className="chip-dot" aria-hidden="true" />
            IPO tracking · GMP · Allotment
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
          <span>© 2026 GMPX. All rights reserved.</span>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/privacy#terms">Terms of Service</Link>
          <Link to="/privacy#risk">Risk Disclosure</Link>
        </div>
        <span className="eyebrow" style={{ fontSize: 8 }}>
          Track. Monitor. Calculate.
        </span>
      </div>

      <p className="footer-disclaimer">
        GMP and estimated listing prices are unofficial indicators and are not guaranteed. Actual listing prices may
        differ. GMPX is an information and tracking tool, not an investment adviser. Investing involves risk, including
        possible loss of principal.
      </p>

      <div className="footer-wordmark" aria-hidden="true">
        GMPX
      </div>
    </footer>
  );
}
