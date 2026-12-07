import { Chip } from '../components/Brand';
import { Button } from '../components/Button';
import { MiniChart } from '../components/MiniChart';
import { Reveal, SplitWords } from '../components/Reveal';
import { tickerItems } from '../data/market';

interface IpoPreview {
  name: string;
  code: string;
  category: string;
  issuePrice: number;
  gmp: number;
  gmpPct: number;
  status: 'OPEN' | 'UPCOMING' | 'CLOSED';
  points: number[];
}

const IPO_ROWS: IpoPreview[] = [
  {
    name: 'Nova Retail Ltd.',
    code: 'NOVA',
    category: 'Mainboard',
    issuePrice: 435,
    gmp: 96,
    gmpPct: 22.1,
    status: 'OPEN',
    points: [40, 42, 41, 45, 44, 48, 47, 52, 51, 56, 58, 61],
  },
  {
    name: 'Meridian Cables Ltd.',
    code: 'MERI',
    category: 'SME',
    issuePrice: 92,
    gmp: 18,
    gmpPct: 19.6,
    status: 'OPEN',
    points: [30, 32, 31, 35, 34, 38, 40, 39, 44, 46, 45, 49],
  },
  {
    name: 'Aster Foods Ltd.',
    code: 'ASTE',
    category: 'Mainboard',
    issuePrice: 274,
    gmp: 31,
    gmpPct: 11.3,
    status: 'UPCOMING',
    points: [34, 33, 36, 35, 38, 37, 40, 42, 41, 44, 46, 47],
  },
  {
    name: 'Harbor Logistics Ltd.',
    code: 'HARB',
    category: 'Mainboard',
    issuePrice: 295,
    gmp: 42,
    gmpPct: 14.2,
    status: 'CLOSED',
    points: [44, 46, 45, 49, 48, 52, 51, 55, 54, 58, 60, 62],
  },
  {
    name: 'Orchid Health Ltd.',
    code: 'ORCH',
    category: 'SME',
    issuePrice: 126,
    gmp: 9,
    gmpPct: 7.1,
    status: 'UPCOMING',
    points: [36, 37, 35, 38, 39, 38, 41, 40, 43, 42, 45, 46],
  },
  {
    name: 'Vertex Auto Ltd.',
    code: 'VERT',
    category: 'Mainboard',
    issuePrice: 310,
    gmp: -6,
    gmpPct: -1.9,
    status: 'CLOSED',
    points: [55, 53, 54, 50, 48, 49, 45, 44, 42, 40, 38, 36],
  },
];

const price = (value: number) =>
  `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const change = (value: number) =>
  `${value >= 0 ? '+' : '-'}₹${Math.abs(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const pct = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;

function Ticker() {
  const items = [...tickerItems, ...tickerItems];
  return (
    <div className="ticker-strip" aria-hidden="true">
      <div className="ticker-track">
        {items.map((item, index) => (
          <span key={`${item.id}-${index}`} className={`ticker-item ${item.up ? 'up' : 'down'}`}>
            {item.id}
            <b>{item.value}</b>
            {item.pct}
          </span>
        ))}
      </div>
    </div>
  );
}

export function LiveMarketPreview() {
  const rows = IPO_ROWS;

  return (
    <section className="live-band" id="live-markets" aria-label="IPO market overview preview">
      <div className="live-grid-bg fin-grid-dark" aria-hidden="true" />

      <Ticker />

      <div className="gmp-container">
        <div className="live-head">
          <div>
            <Reveal>
              <Chip dark>IPO overview · sample data</Chip>
            </Reveal>
            <h2 className="live-title">
              <SplitWords text="The IPO Market Never Sleeps." />
            </h2>
            <p className="live-sub">Stay ahead with a clear view of live issues, GMP and allotment dates.</p>
          </div>
          <Reveal delay={0.1}>
            <span className="demo-badge">
              <span className="chip-dot" aria-hidden="true" />
              Illustrative data · sample IPOs
            </span>
          </Reveal>
        </div>

        <Reveal delay={0.05}>
          <div className="mkt-table-wrap">
            <table className="mkt-table">
              <caption className="sr-only">Illustrative IPO market overview</caption>
              <thead>
                <tr>
                  <th scope="col">IPO</th>
                  <th scope="col">Issue price</th>
                  <th scope="col">GMP</th>
                  <th scope="col">GMP %</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name}>
                    <td>
                      <div className="mkt-asset">
                        <span className="mkt-asset-mark" aria-hidden="true">
                          {row.code.slice(0, 3)}
                        </span>
                        <div>
                          <div className="mkt-asset-name">{row.name}</div>
                          <div className="mkt-asset-sub">
                            {row.code} · {row.category.toUpperCase()}
                          </div>
                        </div>
                        <MiniChart
                          points={row.points}
                          width={64}
                          height={18}
                          color={row.gmpPct >= 0 ? '#B4EA45' : '#FF7A80'}
                          strokeWidth={1.2}
                          className="ml-3 opacity-80"
                        />
                      </div>
                    </td>
                    <td className="mkt-price">{price(row.issuePrice)}</td>
                    <td className={row.gmp >= 0 ? 'mkt-up num-mono' : 'mkt-down num-mono'}>
                      {change(row.gmp)}
                    </td>
                    <td className={row.gmpPct >= 0 ? 'mkt-up num-mono' : 'mkt-down num-mono'}>
                      {pct(row.gmpPct)}
                    </td>
                    <td>
                      <span className={`status-pill ${row.status === 'CLOSED' ? 'bear' : ''}`}>
                        <i aria-hidden="true" />
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        <div className="mkt-cards">
          {rows.map((row) => (
            <div key={row.name} className="mkt-card">
              <div className="mkt-card-top">
                <div className="mkt-asset">
                  <span className="mkt-asset-mark" aria-hidden="true">
                    {row.code.slice(0, 3)}
                  </span>
                  <div>
                    <div className="mkt-asset-name">{row.name}</div>
                    <div className="mkt-asset-sub">
                      {row.code} · {row.category.toUpperCase()}
                    </div>
                  </div>
                </div>
                <span className={`status-pill ${row.status === 'CLOSED' ? 'bear' : ''}`}>
                  <i aria-hidden="true" />
                  {row.status}
                </span>
              </div>
              <div className="mkt-card-row">
                <div className="mkt-card-price">{price(row.issuePrice)}</div>
                <div className={`mkt-card-change ${row.gmpPct >= 0 ? 'mkt-up' : 'mkt-down'}`}>
                  {change(row.gmp)} · {pct(row.gmpPct)}
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <MiniChart
                  points={row.points}
                  width={300}
                  height={26}
                  color={row.gmpPct >= 0 ? '#B4EA45' : '#FF7A80'}
                  fill
                  strokeWidth={1.3}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="live-foot">
          <p className="live-note">
            Sample IPO data for illustration only. GMP is an unofficial grey-market indicator and estimated listing
            prices are not guaranteed. Open the dashboard for the live feed and your own applications.
          </p>
          <Button to="/dashboard" variant="lime" arrow>
            Explore All IPOs
          </Button>
        </div>
      </div>
    </section>
  );
}
