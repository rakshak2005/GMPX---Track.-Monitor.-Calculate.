import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Chip } from '../components/Brand';
import { Button } from '../components/Button';
import { Globe } from '../components/Globe';
import { MiniChart } from '../components/MiniChart';
import { MarketChart, RangeSwitcher } from '../components/MarketChart';
import { platformFeatures, rangeMeta, seriesForRange, type Range } from '../data/market';
import { useMediaQuery } from '../hooks/useEnvironment';

/* ------------------------------------------------------------------ */
/* Stage 1 — The IPO Market                                            */
/* ------------------------------------------------------------------ */

export function HeroStage() {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22, filter: 'blur(6px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          transition: { duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] as const },
        };

  return (
    <section className="stage stage-hero grain" aria-label="GMPX — See beyond the IPO">
      <div className="stage-bg" aria-hidden="true" />
      <div className="hero-grid fin-grid" aria-hidden="true" />
      <div className="hero-floor" aria-hidden="true" />
      <div className="hero-watermark" aria-hidden="true">
        GMPX
      </div>

      <Globe />

      <div className="hero-copy">
        <motion.div className="hero-status" {...enter(0.02)}>
          <span className="hero-status-dot" aria-hidden="true" />
          IPO desk active
          <i aria-hidden="true" />
          Mainboard + SME
          <i aria-hidden="true" />
          Sample data
        </motion.div>

        <motion.div {...enter(0.05)}>
          <Chip>IPO Market Intelligence</Chip>
        </motion.div>

        <motion.h1 className="hero-title" {...enter(0.14)}>
          <span className="line">See Beyond</span>
          <span className="line">
            <span className="hero-highlight">the Bid.</span>
          </span>
        </motion.h1>

        <motion.p className="hero-sub" {...enter(0.26)}>
          Every open IPO, GMP move and allotment date. One platform to understand what matters.
        </motion.p>

        <motion.div className="hero-ctas" {...enter(0.34)}>
          <Button to="/dashboard" variant="lime" arrow>
            Explore IPO Market
          </Button>
          <Button to="/products" variant="ghost">
            Discover GMPX
          </Button>
        </motion.div>
      </div>

      <div className="hero-foot">
        <div className="hero-caption">
          <strong>Real-time IPO tracking.</strong>
          <br />
          Built for retail investors who bid, wait and list.
        </div>
        <button
          type="button"
          className="scroll-cue"
          onClick={() => window.scrollTo({ top: window.innerHeight * 0.98, behavior: 'smooth' })}
          aria-label="Scroll to explore the GMPX experience"
        >
          <span>Scroll to explore</span>
          <span className="scroll-cue-track" aria-hidden="true" />
        </button>
      </div>

      <div className="hero-coords" aria-hidden="true">
        40.7128° N · 74.0060° W · MAINBOARD · SME · GMP · ALLOTMENT
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 2 — Market Fly-In / Vision                                    */
/* ------------------------------------------------------------------ */

const VISION_PANELS = [
  {
    id: 'NOVA RETAIL',
    value: '+22.1%',
    change: '+₹96',
    points: [30, 34, 31, 38, 36, 44, 42, 49, 55, 52, 61],
    className: 'p1',
    up: true,
  },
  {
    id: 'MERIDIAN CABLES',
    value: '+19.6%',
    change: '+₹18',
    points: [28, 30, 27, 33, 36, 34, 40, 43, 41, 47, 52],
    className: 'p2',
    up: true,
  },
  {
    id: 'ASTER FOODS',
    value: '+11.3%',
    change: '+₹31',
    points: [34, 32, 36, 35, 38, 42, 40, 45, 44, 48, 51],
    className: 'p3',
    up: true,
  },
];

const VISION_WORDS: { text: string; muted?: boolean; break?: boolean }[] = [
  { text: 'From', muted: true },
  { text: 'IPO', muted: true },
  { text: 'Noise', muted: true },
  { text: 'to', muted: true, break: true },
  { text: 'Clear' },
  { text: 'Decisions.' },
];

export function VisionStage() {
  return (
    <section className="stage stage-vision grain" aria-label="Our vision">
      <div className="stage-bg" aria-hidden="true" />
      <div className="vision-grid fin-grid" aria-hidden="true" />

      <div className="vision-panels" aria-hidden="true">
        {VISION_PANELS.map((panel) => (
          <div key={panel.id} className={`vision-panel ${panel.className}`}>
            <div className="vision-panel-head">
              <span>{panel.id}</span>
              <span style={{ color: panel.up ? '#4C7A1E' : '#B93C43' }}>{panel.value}</span>
            </div>
            <div className="vision-panel-val">
              {panel.change}
              <small>{panel.up ? '▲' : '▼'}</small>
            </div>
            <MiniChart
              points={panel.points}
              width={220}
              height={48}
              color={panel.up ? '#4C7A1E' : '#B93C43'}
              fill
              showEndDot
              className="vision-panel-chart"
            />
          </div>
        ))}
      </div>

      <div className="vision-wrap">
        <div className="vision-copy">
          <Chip>Our Vision</Chip>
          <h2 className="vision-title">
            {VISION_WORDS.map((word, index) => (
              <span key={`${word.text}-${index}`}>
                <span className={`vision-word ${word.muted ? 'muted' : ''}`}>{word.text}</span>
                {word.break ? <br /> : ' '}
              </span>
            ))}
          </h2>
          <p className="vision-sub">
            Track price bands, subscription and allotment without stitching together broker apps, registrar portals
            and news.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 3 — IPO Intelligence                                          */
/* ------------------------------------------------------------------ */

const INTEL_PARAGRAPH =
  'IPOs move fast. GMPX brings live issues, grey-market premium, subscription numbers and allotment updates together so you can understand every bid in one place.';

const HOTSPOTS = [
  { id: 'momentum', label: 'GMP momentum', value: '+18.4%', position: 'pos-momentum', negative: false },
  { id: 'volume', label: 'Retail subscription', value: '4.8x', position: 'pos-volume', negative: false },
  { id: 'sentiment', label: 'Retail demand', value: 'HIGH', position: 'pos-sentiment', negative: false },
  { id: 'volatility', label: 'Allotment odds', value: '11.1%', position: 'pos-volatility', negative: false },
];

function buildIntelPath() {
  const data = seriesForRange('1M');
  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 1000;
  const h = 360;
  const pad = 14;
  const coords = data.map((point, index) => ({
    x: (index / (data.length - 1)) * w,
    y: h - pad - ((point.value - min) / range) * (h - pad * 2),
  }));
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join(' ');
  return { line, area: `${line} L ${w} ${h} L 0 ${h} Z`, end: coords[coords.length - 1] };
}

const INTEL_CHART = buildIntelPath();

export function IntelStage() {
  const [active, setActive] = useState<string | null>('momentum');

  return (
    <section className="stage stage-intel grain" aria-label="IPO intelligence">
      <div className="stage-bg" aria-hidden="true" />

      <div className="intel-wrap">
        <div className="intel-head">
          <div>
            <Chip>Every Bid Matters</Chip>
            <h2 className="intel-title">The IPO market moves fast. Follow it clearly.</h2>
          </div>
          <div>
            <p className="intel-para">
              {INTEL_PARAGRAPH.split(' ').map((word, index) => (
                <span key={`${word}-${index}`} className="intel-word">
                  {word}{' '}
                </span>
              ))}
            </p>
            <div className="intel-meta">
              <span className="live-dot" aria-hidden="true" />
              <span>IPO signal engine · sample data</span>
              <span style={{ opacity: 0.5 }}>·</span>
              <span>Mainboard + SME</span>
            </div>
          </div>
        </div>

        <div className="intel-visual">
          <div className="intel-card">
            <div className="intel-card-head">
              <div>
                <div className="intel-card-title">IPO Market Pulse</div>
                <div className="intel-card-sub">GMP + subscription · 1M</div>
              </div>
              <div className="intel-card-val">
                18.4%
                <span>+4.2 pts</span>
              </div>
            </div>

            <div className="intel-chart">
              <svg
                viewBox="0 0 1000 360"
                preserveAspectRatio="none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="intelArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8FD83C" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#8FD83C" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0.2, 0.4, 0.6, 0.8].map((p) => (
                  <line
                    key={p}
                    x1="0"
                    y1={360 * p}
                    x2="1000"
                    y2={360 * p}
                    stroke="rgba(11,21,18,.06)"
                    strokeDasharray="3 6"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {[0.2, 0.4, 0.6, 0.8].map((p) => (
                  <line
                    key={`v-${p}`}
                    x1={1000 * p}
                    y1="0"
                    x2={1000 * p}
                    y2="360"
                    stroke="rgba(11,21,18,.035)"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <path d={INTEL_CHART.area} fill="url(#intelArea)" className="intel-area" />
                <path
                  d={INTEL_CHART.line}
                  stroke="#4C7A1E"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  vectorEffect="non-scaling-stroke"
                  className="intel-line"
                />
                <line
                  x1="0"
                  y1={INTEL_CHART.end.y}
                  x2="1000"
                  y2={INTEL_CHART.end.y}
                  stroke="rgba(76,122,30,.32)"
                  strokeDasharray="4 6"
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx={INTEL_CHART.end.x - 2}
                  cy={INTEL_CHART.end.y}
                  r="4"
                  fill="#8FD83C"
                  stroke="#FBFAF6"
                  strokeWidth="2"
                />
              </svg>
            </div>

            <div className="intel-axis">
              <span>09:30</span>
              <span>11:00</span>
              <span>12:30</span>
              <span>14:00</span>
              <span>15:30</span>
            </div>

            <div className="intel-card-foot">
              <span>
                Open <strong>12.1%</strong>
              </span>
              <span>
                High <strong>21.8%</strong>
              </span>
              <span>
                Low <strong>9.4%</strong>
              </span>
              <span>
                Issues <strong>24</strong>
              </span>
              <span style={{ marginLeft: 'auto', color: '#4C7A1E' }}>● Sample IPO pulse</span>
            </div>
          </div>

          <div className="intel-hotspots">
            {HOTSPOTS.map((spot) => {
              const isActive = active === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  className={`hotspot ${spot.position} ${spot.negative ? 'neg' : ''} ${
                    isActive ? 'is-active' : ''
                  }`}
                  aria-expanded={isActive}
                  aria-label={`${spot.label}: ${spot.value}`}
                  onMouseEnter={() => setActive(spot.id)}
                  onFocus={() => setActive(spot.id)}
                  onClick={() => setActive(isActive ? null : spot.id)}
                >
                  <span className="hotspot-dot" aria-hidden="true" />
                  <span className="hotspot-line" aria-hidden="true" />
                  <span>
                    <span className="hotspot-label">{spot.label}</span>
                    <span className="hotspot-value">{spot.value}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 4 — GMPX Intelligence dashboard                               */
/* ------------------------------------------------------------------ */

export function DashboardStage({ standalone = false }: { standalone?: boolean }) {
  const [range, setRange] = useState<Range>('1D');
  const [activeFeature, setActiveFeature] = useState(0);
  const mobile = useMediaQuery('(max-width: 820px)');
  const tablet = useMediaQuery('(max-width: 1100px)');
  const meta = rangeMeta(range);
  const chartHeight = mobile ? 190 : tablet ? 210 : 246;

  return (
    <section
      className={standalone ? 'dash-mobile-section grain' : 'stage stage-dashboard grain'}
      aria-label="GMPX IPO dashboard"
    >
      <div className="stage-bg" aria-hidden="true" />
      <div className="dash-grid-bg fin-grid-dark" aria-hidden="true" />

      <div className="dash-wrap">
        <div className="dash-head">
          <div>
            <Chip dark>✕ GMPX IPO Intelligence</Chip>
            <h2 className="dash-title">Everything You Need to Follow an IPO.</h2>
          </div>
          <p className="dash-sub">Price band, GMP, subscription and allotment — simplified into one connected experience.</p>
        </div>

        <div className="dash-grid">
          <div className="dash-card">
            <div className="dash-card-top">
              <div>
                <div className="dash-card-title">IPO Market Performance</div>
                <div className="dash-card-sub">IPO overview · Today</div>
              </div>
              <span className="live-pill">
                <i aria-hidden="true" />
                Sample data
              </span>
            </div>

            <div className="dash-value-row">
              <div className="dash-value">24,862.40</div>
              <span className="dash-change">▲ +{meta.changePct.toFixed(2)}%</span>
              <span className="dash-status">IPO index trending up</span>
            </div>

            <div className="dash-chart">
              <MarketChart range={range} dark height={chartHeight} />
            </div>

            <div className="dash-range">
              <RangeSwitcher range={range} onChange={setRange} dark />
              <div className="dash-stats">
                <span>
                  H <b>{meta.high}</b>
                </span>
                <span>
                  L <b>{meta.low}</b>
                </span>
                <span>
                  VOL <b>{meta.volume}</b>
                </span>
              </div>
            </div>
          </div>

          <div className="feature-panel">
            <div className="feature-head">
              <span>The platform</span>
              <span>08 modules</span>
            </div>
            {platformFeatures.map((feature, index) => (
              <button
                key={feature.n}
                type="button"
                className={`feature-row ${activeFeature === index ? 'is-active' : ''}`}
                onClick={() => setActiveFeature(index)}
                aria-pressed={activeFeature === index}
              >
                <span className="feature-index">{feature.n}</span>
                <span className="feature-title">{feature.title}</span>
                <ArrowUpRight size={13} className="feature-arrow" aria-hidden="true" />
              </button>
            ))}
            <div className="feature-note" aria-live="polite">
              {platformFeatures[activeFeature].detail}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
