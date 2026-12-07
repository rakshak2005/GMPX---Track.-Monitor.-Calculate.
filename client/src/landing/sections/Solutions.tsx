import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Chip } from '../components/Brand';
import { LazyMount } from '../components/LazyMount';
import { Reveal, SplitWords } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { WorldMap } from '../components/WorldMap';
import { CandleChart } from '../components/CandleChart';
import { PortfolioVisual } from '../components/PortfolioVisual';

const CARDS = [
  {
    label: '[ Live IPO Tracking ]',
    title: 'Every IPO. One View.',
    description:
      'Follow open, upcoming and recently closed issues with price band, lot size, GMP and estimated listing price.',
    to: '/dashboard',
    visual: <WorldMap />,
    accent: '#C7F464',
  },
  {
    label: '[ GMP Intelligence ]',
    title: 'Data Into Decisions.',
    description:
      'Track grey-market premium, subscription progress and estimated gains across every issue in one place.',
    to: '/gmp',
    visual: <CandleChart />,
    accent: '#72B9FF',
  },
  {
    label: '[ Allotment & Profit ]',
    title: 'Your Bid. In Focus.',
    description:
      'Check registrar allotment status, estimate retail odds and see potential profit on every application.',
    to: '/retail-allotment',
    visual: <PortfolioVisual />,
    accent: '#B4EA45',
  },
];

export function Solutions() {
  return (
    <section id="solutions" className="solutions">
      <div className="gmp-container" style={{ paddingInline: 0 }}>
        <div className="solutions-head">
          <div>
            <Reveal>
              <Chip>The GMPX IPO Workspace</Chip>
            </Reveal>
            <h2 className="solutions-title">
              <SplitWords text="One Platform. Every IPO Opportunity." />
            </h2>
          </div>
          <Reveal delay={0.1}>
            <p className="solutions-sub">
              From the first bid to the listing day, GMPX brings IPO issues, GMP, subscription and allotment into one
              clear view.
            </p>
          </Reveal>
        </div>

        <div className="solutions-grid">
          {CARDS.map((card, index) => (
            <Reveal key={card.title} delay={index * 0.08}>
              <TiltCard className="solution-card">
                <LazyMount className="solution-visual" minHeight="100%">
                  {card.visual}
                </LazyMount>
                <div className="solution-veil" aria-hidden="true" />
                <div className="solution-content">
                  <div className="solution-top">
                    <span className="solution-label">{card.label}</span>
                    <Link to={card.to} className="solution-arrow" aria-label={`Explore ${card.title}`}>
                      <ArrowUpRight size={14} strokeWidth={1.8} />
                    </Link>
                  </div>
                  <div>
                    <h3 className="solution-title">{card.title}</h3>
                    <p className="solution-desc">{card.description}</p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
