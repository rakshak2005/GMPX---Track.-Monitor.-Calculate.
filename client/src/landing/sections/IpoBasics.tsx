import {
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  HandCoins,
  IndianRupee,
  Rocket,
  Shuffle,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';

const TERMS: { icon: LucideIcon; term: string; body: string }[] = [
  {
    icon: BookOpen,
    term: 'What is an IPO?',
    body: 'An Initial Public Offering is the first time a company sells its shares to the public. It raises money to grow, and the shares begin trading on an exchange after the issue closes.',
  },
  {
    icon: IndianRupee,
    term: 'Price band and lot size',
    body: 'The price band is the range you are allowed to bid within. A lot is the smallest number of shares you can apply for. Your application is always a whole number of lots.',
  },
  {
    icon: HandCoins,
    term: 'Bidding',
    body: 'You apply through your broker or UPI during the bidding window. The money is blocked in your account, not charged immediately. It is released if you are not allotted shares.',
  },
  {
    icon: BarChart3,
    term: 'Subscription',
    body: 'Subscription shows how many times an issue has been bid for. Above 1x means it is oversubscribed. Retail, HNI and QIB portions are tracked separately.',
  },
  {
    icon: Shuffle,
    term: 'Allotment',
    body: 'If an issue is oversubscribed, shares are assigned by a lottery draw or in proportion to the bids. The registrar publishes the final allotment result.',
  },
  {
    icon: TrendingUp,
    term: 'GMP (grey-market premium)',
    body: 'GMP is an unofficial per-share indicator of demand collected from market participants. It is not an official price and it can change or disappear quickly.',
  },
  {
    icon: Rocket,
    term: 'Listing',
    body: 'Listing day is when the shares begin trading. The listing price can be above the issue price (a gain) or below it (a loss).',
  },
  {
    icon: BriefcaseBusiness,
    term: 'IPO Book',
    body: 'Your IPO Book is your personal list of applications. It records lots, blocked capital, allotment status and estimated gains so you can follow every bid in one place.',
  },
];

export function IpoBasics() {
  return (
    <section id="ipo-guide" className="page-section scroll-mt-24" aria-label="IPO basics">
      <div className="gmp-container">
        <SectionHeading
          kicker="IPO basics"
          title="New to IPOs? Start here."
          sub="A plain-language guide to the terms you will see across GMPX. No jargon, no noise."
        />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TERMS.map((item, index) => (
            <Reveal key={item.term} delay={index * 0.04} className="light-card p-5">
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ background: 'rgba(76,122,30,.1)', color: '#4C7A1E' }}
              >
                <item.icon size={15} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-[14.5px] font-medium tracking-[-.02em]">{item.term}</h3>
              <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#4A5750' }}>
                {item.body}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-4">
          <div className="light-card flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="section-kicker">Quick formulas</div>
              <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#4A5750' }}>
                <strong>Estimated listing price</strong> = issue price + GMP ·{' '}
                <strong>Estimated profit</strong> = GMP × shares applied
              </p>
            </div>
            <p className="text-[10.5px] leading-relaxed" style={{ color: '#82909D', maxWidth: 320 }}>
              These are estimates only. GMP is unofficial and the actual listing price may be very different.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
