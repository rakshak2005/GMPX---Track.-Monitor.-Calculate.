import { CountUp } from '../components/CountUp';
import { Reveal } from '../components/Reveal';

const STATS = [
  { value: 2, suffix: '', label: 'IPO categories — Mainboard and SME' },
  { value: 8, suffix: '', label: 'IPO modules in one workspace' },
  { value: 5, suffix: '', label: 'AI-assisted IPO checks' },
  { value: 0, suffix: '', label: 'Payment required to use GMPX' },
];

export function StatsSection() {
  return (
    <section className="stats-band" aria-label="GMPX platform statistics">
      <div className="gmp-container" style={{ paddingInline: 0 }}>
        <div className="stats-grid">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.06} className="stat-cell">
              <div className="stat-value">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </div>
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
