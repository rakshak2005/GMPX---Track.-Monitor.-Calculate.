import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CalendarDays,
  Gavel,
  IndianRupee,
  LayoutDashboard,
  Mail,
  Rocket,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { Chip } from '../components/Brand';
import { Button } from '../components/Button';
import { Globe, GlobePins } from '../components/Globe';
import { useAuth } from '../../hooks/useAuth';
import { useSignInModal } from '../../hooks/useSignInModal';
import { MarketChart, RangeSwitcher } from '../components/MarketChart';
import { platformFeatures, rangeMeta, seriesForRange, type Range } from '../data/market';
import { useMediaQuery } from '../hooks/useEnvironment';
import { scrollToStoryStage, storyStops } from '../utils/storyNav';

/* ------------------------------------------------------------------ */
/* Stage 1 — The IPO Market                                            */
/* ------------------------------------------------------------------ */

export function HeroStage() {
  const reduce = useReducedMotion();
  const { user } = useAuth();
  const { openSignIn } = useSignInModal();
  const goToGuide = () => {
    scrollToStoryStage(storyStops().guide);
  };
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

      <Globe showPins={false} />
      <GlobePins />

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
          {user ? (
            <Button to="/dashboard" variant="lime" arrow>
              Explore IPO Market
            </Button>
          ) : (
            <Button
              variant="lime"
              arrow
              onClick={() => openSignIn({ next: '/dashboard' })}
            >
              Explore IPO Market
            </Button>
          )}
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
          className="hero-guide-hint"
          onClick={goToGuide}
          aria-label="New to IPOs? Scroll down to explore the IPO guide"
        >
          <span className="hero-guide-hint-dot" aria-hidden="true" />
          <span>
            New to IPOs? <strong>Scroll down to explore</strong>
          </span>
          <ArrowDown size={13} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="hero-coords" aria-hidden="true">
        40.7128° N · 74.0060° W · MAINBOARD · SME · GMP · ALLOTMENT
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 2 — What's new / features                                     */
/* ------------------------------------------------------------------ */

const IPO_GUIDE_URL = 'https://www.indiainfoline.com/knowledge-center/ipo/what-is-an-ipo';

const AI_POINTS = ['AI allotment checks', 'Smart reminders', 'Right issue at the right time'];

const FEATURE_MODULES = [
  { icon: LayoutDashboard, title: 'Live IPO dashboard', note: 'Open, upcoming & closed issues', to: '/dashboard' },
  { icon: TrendingUp, title: 'GMP Pulse', note: 'Premium trend & listing estimate', to: '/gmp' },
  { icon: BarChart3, title: 'Subscription tracking', note: 'Retail, HNI and QIB demand', to: '/subscription' },
  { icon: SearchCheck, title: 'Allotment Desk', note: 'Registrar status for your PAN', to: '/allotment' },
  { icon: Calculator, title: 'Retail Chances', note: 'Allotment odds before you bid', to: '/retail-allotment' },
  { icon: BookOpen, title: 'IPO Book', note: 'Every application, saved together', to: '/ipos' },
  { icon: IndianRupee, title: 'Profit Tracker', note: 'Blocked capital & estimated gain', to: '/profit' },
  { icon: CalendarDays, title: 'IPO Calendar', note: 'Open, close, allotment & listing', to: '/calendar' },
];

const REGISTRARS = ['KFintech', 'MUFG Intime', 'Bigshare', 'Cameo', 'Adroit', 'Maashitla'];

export function FeaturesStage() {
  return (
    <section id="features" className="stage stage-features grain" aria-label="What is new in GMPX">
      <div className="stage-bg" aria-hidden="true" />
      <div className="vision-grid fin-grid" aria-hidden="true" />

      <div className="features-stage-wrap">
        <div className="features-stage-head features-reveal">
          <div className="features-stage-head-copy">
            <Chip className="features-stage-chip">What&apos;s new in GMPX</Chip>
            <h2 className="features-stage-title">
              Your IPO desk, <span className="features-title-glow">on autopilot.</span>
            </h2>
            <p className="features-stage-sub">
              AI checks, automatic registrar fetching, mail alerts and every tool you need to follow
              an IPO — one simple place.
            </p>
          </div>

          <div className="features-stage-head-side">
            <div className="features-easy">
              <span className="features-easy-label">
                <Sparkles size={11} aria-hidden="true" />
                In plain words
              </span>
              <p>
                Apply once. GMPX watches the registrar, emails you the result, and keeps every
                number in your IPO Book.
              </p>
            </div>
            <div className="features-head-actions">
              <Link to="/dashboard" className="features-stage-cta">
                Open the dashboard
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/developer" className="features-dev-link">
                <span className="features-dev-avatar" aria-hidden="true">
                  RP
                </span>
                <span className="features-dev-text">
                  Built by Rakshak <i>· more projects</i>
                </span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="features-intel features-reveal">
          <article className="features-ai-card">
            <span className="features-ai-glow" aria-hidden="true" />
            <div className="features-intel-top">
              <span className="features-intel-badge features-badge-ai">
                <Sparkles size={11} aria-hidden="true" />
                AI assist
              </span>
              <span className="features-live">
                <i aria-hidden="true" />
                Checks when you sign in
              </span>
            </div>
            <div className="features-ai-body">
              <div className="features-ai-copy">
                <h3>AI that checks with you.</h3>
                <p>
                  AI-assisted allotment checks and smart reminders that keep the right issue in
                  front of you at the right time.
                </p>
              </div>
              <div className="features-ai-orb" aria-hidden="true">
                <span className="features-ai-orbit" />
                <span className="features-ai-orbit two" />
                <span className="features-ai-orb-core">
                  <Sparkles size={20} />
                </span>
              </div>
            </div>
            <div className="features-chip-row">
              {AI_POINTS.map((point) => (
                <span key={point} className="features-glass-chip">
                  {point}
                </span>
              ))}
            </div>
          </article>

          <article className="features-auto-card">
            <div className="features-intel-top">
              <span className="features-intel-badge features-badge-auto">
                <Zap size={11} aria-hidden="true" />
                Automation
              </span>
              <span className="features-live is-dark">
                <i aria-hidden="true" />
                Watching registrar
              </span>
            </div>
            <div className="features-auto-head">
              <h3>All registrars. Auto-fetched.</h3>
              <p>
                GMPX polls the registrar for your PAN, updates your IPO Book and emails you when
                allotment is declared or GMP crosses the threshold you care about.
              </p>
            </div>
            <div className="features-registrar-chips" aria-label="Supported registrars">
              <span className="features-registrar-label">
                <Building2 size={11} aria-hidden="true" />
                One desk · all registrars
              </span>
              {REGISTRARS.map((registrar) => (
                <span key={registrar} className="features-registrar-chip">
                  {registrar}
                </span>
              ))}
            </div>
            <div className="features-mail-row">
              <span className="features-mail-icon" aria-hidden="true">
                <Mail size={15} />
              </span>
              <div>
                <strong>Mail alerts — results in your inbox</strong>
                <span>Allotment declared, GMP threshold crossed, or welcome notes.</span>
              </div>
            </div>
          </article>
        </div>

        <div className="features-modules features-reveal">
          <div className="features-modules-head">
            <span className="features-modules-kicker">
              All features <i>·</i> 08 modules
            </span>
            <span className="features-modules-note">One connected IPO workspace</span>
          </div>
          <div className="features-modules-grid">
            {FEATURE_MODULES.map((feature) => (
              <Link key={feature.title} to={feature.to} className="features-module-card">
                <span className="features-module-icon" aria-hidden="true">
                  <feature.icon size={17} strokeWidth={1.8} />
                </span>
                <span className="features-module-text">
                  <strong>{feature.title}</strong>
                  <small>{feature.note}</small>
                </span>
                <ArrowUpRight size={14} className="features-module-arrow" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 3 — IPO Basics                                                */
/* ------------------------------------------------------------------ */

const IPO_BASICS = [
  {
    icon: BookOpen,
    title: 'What is an IPO?',
    copy: 'An Initial Public Offering is the first time a company sells its shares to the public. It raises money to grow, and the shares begin trading on an exchange after the issue closes.',
  },
  {
    icon: IndianRupee,
    title: 'Price band and lot size',
    copy: 'The price band is the range you are allowed to bid within. A lot is the smallest number of shares you can apply for. Your application is always a whole number of lots.',
  },
  {
    icon: Gavel,
    title: 'Bidding',
    copy: 'You apply through your broker or UPI during the bidding window. The money is blocked in your account, not charged immediately. It is released if you are not allotted shares.',
  },
  {
    icon: BarChart3,
    title: 'Subscription',
    copy: 'Subscription shows how many times an issue has been bid for. Above 1x means it is oversubscribed. Retail, HNI and QIB portions are tracked separately.',
  },
  {
    icon: Sparkles,
    title: 'Allotment',
    copy: 'If an issue is oversubscribed, shares are assigned by a lottery draw or in proportion to the bids. The registrar publishes the final allotment result.',
  },
  {
    icon: TrendingUp,
    title: 'GMP (grey-market premium)',
    copy: 'GMP is an unofficial per-share indicator of demand collected from market participants. It is not an official price and it can change or disappear quickly.',
  },
  {
    icon: Rocket,
    title: 'Listing',
    copy: 'Listing day is when the shares begin trading. The listing price can be above the issue price (a gain) or below it (a loss).',
  },
  {
    icon: Briefcase,
    title: 'IPO Book',
    copy: 'Your IPO Book is your personal list of applications. It records lots, blocked capital, allotment status and estimated gains so you can follow every bid in one place.',
  },
];

const BASICS_WORDS = ['New', 'to', 'IPOs?', 'Start', 'here.'];

export function VisionStage() {
  return (
    <section id="ipo-guide" className="stage stage-vision stage-basics grain" aria-label="IPO basics">
      <div className="stage-bg" aria-hidden="true" />
      <div className="vision-grid fin-grid" aria-hidden="true" />

      <div className="vision-wrap ipo-basics-wrap">
        <div className="ipo-basics">
          <div className="ipo-basics-head">
            <Chip>IPO Guide</Chip>
            <h2 className="vision-title ipo-basics-title">
              {BASICS_WORDS.map((word, index) => (
                <span key={`${word}-${index}`}>
                  <span className="vision-word">{word}</span>
                  {index < BASICS_WORDS.length - 1 ? ' ' : ''}
                </span>
              ))}
            </h2>
            <p className="vision-sub ipo-basics-sub">
              A plain-language guide to the terms you will see across GMPX. No jargon, no noise.
            </p>
          </div>

          <div className="ipo-basics-grid">
            {IPO_BASICS.map((item) => (
              <article key={item.title} className="ipo-basics-card">
                <span className="ipo-basics-icon" aria-hidden="true">
                  <item.icon size={14} strokeWidth={1.8} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            ))}
          </div>

          <div className="ipo-basics-foot">
            <div className="ipo-formula">
              <div className="ipo-formula-label">Quick formulas</div>
              <div className="ipo-formula-row">
                <span>
                  <b>Estimated listing price</b> = issue price + GMP
                </span>
                <span>
                  <b>Estimated profit</b> = GMP × shares applied
                </span>
              </div>
              <p>These are estimates only. GMP is unofficial and the actual listing price may be very different.</p>
            </div>
            <a
              className="ipo-explore"
              href={IPO_GUIDE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore more IPO guides
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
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
      id="dashboard-preview"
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
          <div className="dash-head-side">
            <p className="dash-sub">Price band, GMP, subscription and allotment — simplified into one connected experience.</p>
            <Link to="/dashboard" className="dash-open-link">
              Open dashboard
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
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
