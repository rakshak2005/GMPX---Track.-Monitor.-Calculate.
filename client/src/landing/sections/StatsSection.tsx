import { Reveal } from '../components/Reveal';

const STATS = [
  { value: '2', label: 'IPO categories — Mainboard and SME' },
  { value: '5 min', label: 'GMP refresh cycle in the dashboard' },
  { value: '8', label: 'IPO modules in one workspace' },
  { value: '0', label: 'Payment required to use GMPX' },
];

export function StatsSection() {
  return (
    <section className="stats-band" style={{ paddingTop: 48 }} aria-label="GMPX product facts">
      <div className="gmp-container" style={{ paddingInline: 0 }}>
        <div className="stats-grid">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.06} className="stat-cell">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </Reveal>
          ))}
        </div>
        <p className="stats-note">
          Product facts, not performance claims. GMP and estimated listing prices are unofficial indicators.
        </p>
      </div>
    </section>
  );
}
