import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BellRing,
  BookOpen,
  CalendarDays,
  Calculator,
  ChartLine,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';

const FEATURES = [
  {
    icon: ChartLine,
    eyebrow: 'Track live',
    title: 'Live IPO dashboard',
    copy: 'See open, upcoming and closed IPOs in one place. Check price band, lot size, dates, estimated growth % and expected listing price without jumping between tabs.',
    to: '/dashboard',
    cta: 'Open dashboard',
  },
  {
    icon: TrendingUp,
    eyebrow: 'GROWTH',
    title: 'Est. Growth %',
    copy: 'Follow grey market premium movement and the estimated listing price. It helps you understand demand, but it is never a guarantee.',
    to: '/gmp',
    cta: 'See Est. Growth %',
  },
  {
    icon: SearchCheck,
    eyebrow: 'Subscription',
    title: 'Subscription tracking',
    copy: 'Watch how fast an issue is filling across Retail, NII/HNI and QIB categories during the bidding window.',
    to: '/subscription',
    cta: 'View subscription',
  },
  {
    icon: ShieldCheck,
    eyebrow: 'Allotment',
    title: 'Allotment Desk',
    copy: 'Check registrar allotment status for your PAN in a simple flow. No confusion, no extra steps.',
    to: '/allotment',
    cta: 'Check allotment',
  },
  {
    icon: Sparkles,
    eyebrow: 'AI assist',
    title: 'AI checks, when you sign in',
    copy: 'Sign in to use AI-assisted allotment checks and smart reminders. IPOX can help you follow the right issue at the right time.',
    to: '/dashboard',
    cta: 'Try with sign in',
  },
  {
    icon: Calculator,
    eyebrow: 'Before you apply',
    title: 'Retail chances & profit estimate',
    copy: 'Get an estimate of retail allotment odds and potential listing gain based on lots, issue price and estimated growth.',
    to: '/retail-allotment',
    cta: 'Estimate chances',
  },
  {
    icon: BookOpen,
    eyebrow: 'Your record',
    title: 'IPO Book',
    copy: 'Keep every application in one place — lots applied, category, blocked amount, allotment status and final result.',
    to: '/ipos',
    cta: 'Open IPO Book',
  },
  {
    icon: CalendarDays,
    eyebrow: 'Plan ahead',
    title: 'IPO Calendar',
    copy: 'Never miss an important date. Track open, close, allotment and listing dates for Mainboard and SME IPOs.',
    to: '/calendar',
    cta: 'View calendar',
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Pick an IPO',
    copy: 'Browse live and upcoming issues with the key details upfront.',
  },
  {
    n: '02',
    title: 'Track the signals',
    copy: 'Watch estimated growth, subscription and important dates as the issue moves.',
  },
  {
    n: '03',
    title: 'Check & record',
    copy: 'Check allotment, estimate profit, and save it all in your IPO Book.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="features-section" aria-label="IPOX features">
      <div className="gmp-container">
        <div className="features-head">
          <Reveal y={14}>
            <div className="section-kicker">What you can do with IPOX</div>
          </Reveal>
          <Reveal y={14} delay={0.04}>
            <h2 className="features-title">
              Everything you need,
              <br />
              from bid to listing.
            </h2>
          </Reveal>
          <Reveal y={14} delay={0.08}>
            <p className="features-sub">
              IPOX is built for people who actually apply to IPOs. Simple tools, clear numbers, and AI help when you
              need it.
            </p>
          </Reveal>
        </div>

        <div className="features-grid">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} y={10} delay={index * 0.03} className="feature-card">
              <div className="feature-card-top">
                <span className="feature-card-icon" aria-hidden="true">
                  <feature.icon size={18} strokeWidth={1.8} />
                </span>
                <span className="feature-card-eyebrow">{feature.eyebrow}</span>
              </div>
              <h3 className="feature-card-title">{feature.title}</h3>
              <p className="feature-card-copy">{feature.copy}</p>
              <Link to={feature.to} className="feature-card-link">
                {feature.cta}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal y={10} delay={0.05}>
          <div className="features-steps" aria-label="How IPOX works">
            <div className="features-steps-head">
              <span className="features-steps-label">How it works</span>
              <p className="features-steps-note">
                <BellRing size={13} aria-hidden="true" />
                <span>Estimated growth and listing estimates are unofficial indicators. Always verify on registrar/broker sources.</span>
              </p>
            </div>
            <div className="features-steps-grid">
              {STEPS.map((step) => (
                <div key={step.n} className="features-step">
                  <span className="features-step-n">{step.n}</span>
                  <div>
                    <h3 className="features-step-title">{step.title}</h3>
                    <p className="features-step-copy">{step.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
