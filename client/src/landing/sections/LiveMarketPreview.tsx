import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';

interface IpoPreviewRow {
  name: string;
  category: 'Mainboard' | 'SME';
  price: string;
  lot: string;
  gmp: string;
  gmpPct: string;
  listing: string;
  subscription: string;
  dates: string;
  status: 'Open' | 'Upcoming' | 'Closed';
}

const ROWS: IpoPreviewRow[] = [
  {
    name: 'Nova Retail Ltd.',
    category: 'Mainboard',
    price: '₹412 – ₹435',
    lot: '34 shares',
    gmp: '+₹96',
    gmpPct: '+22.1%',
    listing: '₹531',
    subscription: '4.8x',
    dates: '12 – 16 Dec',
    status: 'Open',
  },
  {
    name: 'Meridian Cables Ltd.',
    category: 'SME',
    price: '₹88 – ₹92',
    lot: '1,600 shares',
    gmp: '+₹18',
    gmpPct: '+19.6%',
    listing: '₹110',
    subscription: '11.2x',
    dates: '12 – 16 Dec',
    status: 'Open',
  },
  {
    name: 'Aster Foods Ltd.',
    category: 'Mainboard',
    price: '₹260 – ₹274',
    lot: '54 shares',
    gmp: '+₹31',
    gmpPct: '+11.3%',
    listing: '₹305',
    subscription: '2.1x',
    dates: '18 – 22 Dec',
    status: 'Upcoming',
  },
  {
    name: 'Harbor Logistics Ltd.',
    category: 'Mainboard',
    price: '₹280 – ₹295',
    lot: '50 shares',
    gmp: '+₹42',
    gmpPct: '+14.2%',
    listing: '₹337',
    subscription: '18.6x',
    dates: 'Closed 09 Dec',
    status: 'Closed',
  },
  {
    name: 'Orchid Health Ltd.',
    category: 'SME',
    price: '₹120 – ₹126',
    lot: '1,000 shares',
    gmp: '+₹9',
    gmpPct: '+7.1%',
    listing: '₹135',
    subscription: '1.6x',
    dates: '19 – 23 Dec',
    status: 'Upcoming',
  },
];

const statusStyle = (status: IpoPreviewRow['status']) => {
  if (status === 'Open') return { background: 'rgba(76,122,30,.1)', color: '#3F6A18' };
  if (status === 'Closed') return { background: 'rgba(222,76,82,.1)', color: '#B93C43' };
  return { background: 'rgba(47,111,235,.1)', color: '#2F6FEB' };
};

export function LiveIpoPreview() {
  return (
    <section id="live-ipos" className="page-section page-section-alt scroll-mt-24" aria-label="Live IPO market preview">
      <div className="gmp-container">
        <SectionHeading
          kicker="Live IPO market · sample data"
          title="The IPO feed, at a glance."
          sub="Price band, lot size, GMP, estimated listing and subscription in one row. The dashboard shows the live feed and your own applications."
          actions={
            <Button to="/dashboard" variant="lime" arrow>
              Explore All IPOs
            </Button>
          }
        />

        <Reveal delay={0.06} className="light-card mt-8 hidden overflow-x-auto md:block gmp-scrollbar">
          <table className="data-table" style={{ minWidth: 900 }}>
            <caption className="sr-only">Illustrative IPO market preview</caption>
            <thead>
              <tr>
                <th scope="col">IPO</th>
                <th scope="col">Status</th>
                <th scope="col">Price band</th>
                <th scope="col">Lot size</th>
                <th scope="col">GMP</th>
                <th scope="col">Est. listing</th>
                <th scope="col">Subscription</th>
                <th scope="col">Dates</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.name}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="font-medium" style={{ color: '#0B1512' }}>
                        {row.name}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[.08em]"
                        style={{ background: 'rgba(11,21,18,.06)', color: '#6E7A73' }}
                      >
                        {row.category}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9.5px] font-semibold"
                      style={statusStyle(row.status)}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="num-mono">{row.price}</td>
                  <td className="num-mono">{row.lot}</td>
                  <td>
                    <span className="num-mono font-semibold" style={{ color: '#3F6A18' }}>
                      {row.gmp}
                    </span>{' '}
                    <span className="num-mono text-[9px]" style={{ color: '#82909D' }}>
                      ({row.gmpPct})
                    </span>
                  </td>
                  <td className="num-mono">{row.listing}</td>
                  <td className="num-mono">{row.subscription}</td>
                  <td className="num-mono" style={{ color: '#6E7A73' }}>
                    {row.dates}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:hidden">
          {ROWS.map((row) => (
            <Reveal key={row.name} className="light-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[13px] font-medium">{row.name}</div>
                  <div className="font-mono text-[8px] uppercase tracking-[.1em]" style={{ color: '#82909D' }}>
                    {row.category} · {row.dates}
                  </div>
                </div>
                <span
                  className="rounded-md px-2 py-0.5 text-[9px] font-semibold"
                  style={statusStyle(row.status)}
                >
                  {row.status}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                <span style={{ color: '#6E7A73' }}>Price band</span>
                <span className="num-mono text-right">{row.price}</span>
                <span style={{ color: '#6E7A73' }}>Lot size</span>
                <span className="num-mono text-right">{row.lot}</span>
                <span style={{ color: '#6E7A73' }}>GMP</span>
                <span className="num-mono text-right" style={{ color: '#3F6A18' }}>
                  {row.gmp} ({row.gmpPct})
                </span>
                <span style={{ color: '#6E7A73' }}>Est. listing</span>
                <span className="num-mono text-right">{row.listing}</span>
                <span style={{ color: '#6E7A73' }}>Subscription</span>
                <span className="num-mono text-right">{row.subscription}</span>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="stats-note" style={{ marginTop: 0 }}>
            Sample data for illustration. GMP is unofficial and estimated listing prices are not guaranteed.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 text-[11px] font-medium"
            style={{ color: '#4C7A1E' }}
          >
            Open the live dashboard
            <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
