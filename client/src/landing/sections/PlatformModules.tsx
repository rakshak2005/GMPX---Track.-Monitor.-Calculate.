import {
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  Radio,
  ShieldCheck,
  TrendingUp,
  Users,
  WalletCards,
  type LucideIcon,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';

const MODULES: { icon: LucideIcon; name: string; body: string }[] = [
  {
    icon: Radio,
    name: 'Live IPOs',
    body: 'Every open, upcoming and recently closed issue with its price band, lot size, GMP and estimated listing price.',
  },
  {
    icon: BriefcaseBusiness,
    name: 'IPO Book',
    body: 'Your personal applications, lots applied, capital blocked and the status of every bid you place.',
  },
  {
    icon: ShieldCheck,
    name: 'Allotment Desk',
    body: 'Checks registrar results for your PAN and tracks whether each application is allotted, not allotted or pending.',
  },
  {
    icon: TrendingUp,
    name: 'GMP Pulse',
    body: 'Grey-market premium history and momentum for each issue, so you can see the trend instead of one number.',
  },
  {
    icon: BarChart3,
    name: 'Subscription',
    body: 'Retail, HNI and QIB subscription progress in one view, updated as the bidding window moves.',
  },
  {
    icon: Users,
    name: 'Retail Chances',
    body: 'An estimate of your probability of getting one lot, based on retail demand and the lottery mechanism.',
  },
  {
    icon: WalletCards,
    name: 'Profit Tracker',
    body: 'Estimated and realised gains on your applications, calculated from GMP, issue price and lots applied.',
  },
  {
    icon: CalendarDays,
    name: 'IPO Calendar',
    body: 'Open, close, allotment and listing dates in one timeline so no deadline is missed.',
  },
];

export function PlatformModules() {
  return (
    <section id="platform" className="page-section scroll-mt-24" aria-label="Inside the dashboard">
      <div className="gmp-container">
        <SectionHeading
          kicker="Inside the dashboard"
          title="Every module, explained."
          sub="Eight simple views, one purpose: know what is happening with an IPO and what it means for your application."
          actions={
            <Button to="/dashboard" variant="ink" arrow>
              Open Dashboard
            </Button>
          }
        />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((module, index) => (
            <Reveal key={module.name} delay={index * 0.04} className="light-card p-4">
              <div className="flex items-center gap-2">
                <module.icon size={15} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                <h3 className="text-[13.5px] font-medium tracking-[-.02em]">{module.name}</h3>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed" style={{ color: '#4A5750' }}>
                {module.body}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
