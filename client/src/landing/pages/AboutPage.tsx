import { ArrowRight, BellRing, BriefcaseBusiness, CalendarDays, Check, LineChart, Mail, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { FinalCTA } from '../sections/FinalCTA';

const PILLARS = [
  {
    icon: BriefcaseBusiness,
    title: 'Track',
    copy: 'Keep every IPO you apply for in one book, with lots, capital blocked and the status of each bid.',
  },
  {
    icon: LineChart,
    title: 'Monitor',
    copy: 'Follow GMP, subscription and key dates without jumping between broker apps and news sites.',
  },
  {
    icon: Target,
    title: 'Calculate',
    copy: 'See estimated listing price, potential gain and retail allotment odds in plain numbers.',
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Find an IPO',
    copy: 'Browse open and upcoming issues with their price band, lot size and estimated listing price.',
  },
  {
    n: '02',
    title: 'Mark it applied',
    copy: 'Add the lots you bid for. GMPX records your blocked capital and potential gain automatically.',
  },
  {
    n: '03',
    title: 'Follow allotment and listing',
    copy: 'Check registrar allotment status, then track the listing outcome and your realised result.',
  },
];

const PRINCIPLES = [
  'Plain numbers, not hype.',
  'Unofficial indicators are clearly labelled.',
  'No payment is required to use GMPX.',
  'Your data is never sold.',
  'You can use the dashboard as a guest.',
];

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About · GMPX"
        title={
          <>
            A simpler way
            <br />
            to follow IPOs.
          </>
        }
        description="GMPX is an IPO tracking workspace for retail investors. It brings live issues, grey-market premium, subscription, allotment and your own applications into one clean dashboard."
        actions={
          <>
            <Button to="/dashboard" variant="ink" arrow>
              Open Dashboard
            </Button>
            <Button to="/#ipo-guide" variant="ghost">
              Read the IPO Guide
            </Button>
          </>
        }
        aside={
          <div className="light-card p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} style={{ color: '#4C7A1E' }} aria-hidden="true" />
              <span className="eyebrow" style={{ fontSize: 7.5 }}>
                What GMPX is
              </span>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed" style={{ color: '#4A5750' }}>
              An information and tracking tool for Indian IPOs. It is not an investment adviser, a broker or a
              grey-market dealer.
            </p>
            <ul className="mt-4 space-y-2 border-t pt-4" style={{ borderColor: 'rgba(11,21,18,.08)' }}>
              {PRINCIPLES.map((item) => (
                <li key={item} className="flex gap-2 text-[11.5px]" style={{ color: '#4A5750' }}>
                  <Check size={12} style={{ color: '#4C7A1E', marginTop: 2, flex: 'none' }} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="page-section" aria-label="What GMPX does">
        <div className="gmp-container">
          <SectionHeading
            kicker="What GMPX does"
            title="Three jobs, done simply."
            sub="Track your bids, monitor the market and calculate the numbers that matter. Nothing else."
          />
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {PILLARS.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.05} className="light-card p-5">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
                  style={{ background: 'rgba(76,122,30,.1)', color: '#4C7A1E' }}
                >
                  <pillar.icon size={16} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[18px] font-medium tracking-[-.03em]">{pillar.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#6E7A73' }}>
                  {pillar.copy}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section page-section-alt" aria-label="How GMPX works">
        <div className="gmp-container">
          <SectionHeading kicker="How it works" title="From application to listing." />
          <div className="mt-8 grid gap-0 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <Reveal key={step.n} delay={index * 0.06} className="border-t pt-5 md:pr-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="num-mono text-[11px]" style={{ color: '#4C7A1E' }}>
                    {step.n}
                  </span>
                  <ArrowRight size={13} style={{ color: '#82909D' }} aria-hidden="true" />
                </div>
                <h3 className="mt-6 text-[22px] font-medium tracking-[-.04em]">{step.title}</h3>
                <p className="mt-2 max-w-[340px] text-[12px] leading-relaxed" style={{ color: '#6E7A73' }}>
                  {step.copy}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section" aria-label="AI features and modules">
        <div className="gmp-container">
          <div className="grid gap-4 md:grid-cols-2">
            <Reveal className="light-card p-5">
              <div className="flex items-center gap-2">
                <Sparkles size={15} style={{ color: '#2F6FEB' }} aria-hidden="true" />
                <span className="eyebrow" style={{ fontSize: 7.5 }}>
                  AI features
                </span>
              </div>
              <h3 className="mt-3 text-[20px] font-medium tracking-[-.03em]">Helpful checks, not decisions.</h3>
              <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#4A5750' }}>
                AI-assisted tools check allotment status, estimate retail allotment odds and summarise GMP movement.
                They are context for your own decision, not a recommendation.
              </p>
              <Link to="/#ai-features" className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium" style={{ color: '#4C7A1E' }}>
                See how the AI features work
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </Reveal>

            <Reveal delay={0.05} className="light-card p-5">
              <div className="flex items-center gap-2">
                <CalendarDays size={15} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                <span className="eyebrow" style={{ fontSize: 7.5 }}>
                  Built for daily use
                </span>
              </div>
              <h3 className="mt-3 text-[20px] font-medium tracking-[-.03em]">One dashboard, every date.</h3>
              <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#4A5750' }}>
                Open and close dates, allotment results and listing days live together with your IPO book. Add a PAN
                once and let the Allotment Desk handle the status checks.
              </p>
              <Link to="/#platform" className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium" style={{ color: '#4C7A1E' }}>
                Explore the dashboard modules
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="page-section page-section-alt" id="contact" aria-label="Contact GMPX">
        <div className="gmp-container">
          <SectionHeading
            kicker="Contact"
            title="Questions about the product?"
            sub="Send a message and we will respond as soon as possible. No sales sequence, no automated follow-ups."
          />
          <Reveal delay={0.06} className="light-card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
                style={{ background: 'rgba(76,122,30,.1)', color: '#4C7A1E' }}
              >
                <Mail size={15} aria-hidden="true" />
              </span>
              <div>
                <div className="text-[13px] font-medium">Product support and feedback</div>
                <a href="mailto:hello@gmpx.example" className="num-mono text-[11.5px]" style={{ color: '#4C7A1E' }}>
                  hello@gmpx.example
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px]" style={{ color: '#6E7A73' }}>
              <BellRing size={13} aria-hidden="true" />
              Usually within two business days
            </div>
          </Reveal>
          <p className="stats-note" style={{ marginTop: 14 }}>
            Email address is illustrative. Read our{' '}
            <Link to="/privacy" style={{ color: '#4C7A1E' }}>
              Privacy Policy
            </Link>{' '}
            for how account data is handled.
          </p>
        </div>
      </section>

      <FinalCTA
        eyebrow="Track. Monitor. Calculate."
        title="A clearer way to follow every IPO."
        description="Open the dashboard to see live issues, GMP movement, allotment updates and your own applications."
        primaryLabel="Get Started"
        primaryTo="/dashboard"
        secondaryLabel="Read the IPO Guide"
        secondaryTo="/#ipo-guide"
      />
    </>
  );
}
