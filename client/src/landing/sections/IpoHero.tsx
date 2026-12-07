import { BellRing, CheckCircle2, LineChart } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Button } from '../components/Button';

const SNAPSHOT = [
  { label: 'Open issues', value: '04', hint: 'Mainboard + SME' },
  { label: 'Average GMP', value: '+18.4%', hint: 'Illustrative' },
  { label: 'Allotments due', value: '02', hint: 'This week' },
];

export function IpoHero() {
  return (
    <PageHero
      eyebrow="IPO tracking · GMP · Allotment"
      title={
        <>
          Track every IPO.
          <br />
          From bid to listing.
        </>
      }
      description="GMPX brings live IPO issues, grey-market premium, subscription numbers, allotment chances and your own applications into one simple dashboard."
      actions={
        <>
          <Button to="/dashboard" variant="ink" arrow>
            Explore IPO Market
          </Button>
          <Button to="/#ipo-guide" variant="ghost">
            What is an IPO?
          </Button>
        </>
      }
      aside={
        <div className="dark-card p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow" style={{ color: 'rgba(244,248,245,.45)', fontSize: 8 }}>
              IPO snapshot · sample
            </span>
            <span className="live-pill">
              <i aria-hidden="true" />
              Illustrative
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {SNAPSHOT.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg border px-3 py-2.5"
                style={{ borderColor: 'rgba(255,255,255,.08)', background: 'rgba(255,255,255,.03)' }}
              >
                <div>
                  <div className="text-[11px] font-medium" style={{ color: '#E8F0EA' }}>
                    {item.label}
                  </div>
                  <div className="text-[9.5px]" style={{ color: 'rgba(244,248,245,.42)' }}>
                    {item.hint}
                  </div>
                </div>
                <div className="text-[20px] font-semibold tracking-[-.04em]" style={{ color: '#C7F464' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-4" style={{ borderColor: 'rgba(255,255,255,.08)' }}>
            {[
              { icon: LineChart, label: 'GMP pulse' },
              { icon: CheckCircle2, label: 'Allotment' },
              { icon: BellRing, label: 'Alerts' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-1.5 text-center">
                <item.icon size={14} style={{ color: '#C7F464' }} aria-hidden="true" />
                <span className="text-[9px] uppercase tracking-[.1em]" style={{ color: 'rgba(244,248,245,.5)' }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      }
    />
  );
}
