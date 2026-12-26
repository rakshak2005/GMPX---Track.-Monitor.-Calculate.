import { useId, useMemo } from 'react';
import type { Ipo } from '../types/ipo.js';

type Tone = 'up' | 'down' | 'flat';

const TONE = {
  up: {
    frame: 'border-emerald-400/25 bg-emerald-500/[0.07]',
    pill: 'border-emerald-400/20 bg-[#06131a]/85 text-emerald-300',
    stroke: '#34d399',
    fill: '#34d399',
    dot: '#a7f3d0',
  },
  down: {
    frame: 'border-rose-400/25 bg-rose-500/[0.07]',
    pill: 'border-rose-400/20 bg-[#190b12]/85 text-rose-300',
    stroke: '#fb7185',
    fill: '#fb7185',
    dot: '#fecdd3',
  },
  flat: {
    frame: 'border-slate-400/20 bg-slate-500/[0.08]',
    pill: 'border-slate-400/20 bg-[#0b1220]/85 text-slate-300',
    stroke: '#94a3b8',
    fill: '#94a3b8',
    dot: '#cbd5e1',
  },
} as const;

function formatPercent(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 10) return `${Math.round(value)}%`;
  if (abs >= 1) return `${value.toFixed(1).replace(/\.0$/, '')}%`;
  if (abs === 0) return '0%';
  return `${value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}%`;
}

function buildEstimateSeries(ipo: Ipo): number[] {
  const issuePrice = Number.isFinite(ipo.issuePrice) ? ipo.issuePrice : 0;
  const history = (ipo.estListingHistory ?? []).filter((v) => Number.isFinite(v) && v > 0);
  const current =
    ipo.estListing != null && Number.isFinite(ipo.estListing)
      ? ipo.estListing
      : ipo.currentGmp != null && Number.isFinite(ipo.currentGmp)
      ? Math.round((issuePrice + ipo.currentGmp) * 100) / 100
      : null;
  const previous =
    ipo.prevGmp != null && Number.isFinite(ipo.prevGmp) && issuePrice > 0
      ? Math.round((issuePrice + ipo.prevGmp) * 100) / 100
      : null;

  let series = [...history];

  if (series.length === 0) {
    if (current == null) return [];
    return previous != null && previous !== current ? [previous, current] : [current, current];
  }

  const distinct = new Set(series.map((v) => v.toFixed(2))).size;
  if (distinct < 2 && previous != null && Math.abs(previous - series[0]) > 0.001) {
    series = [previous, ...series];
  }
  if (current != null && Math.abs(series[series.length - 1] - current) > 0.001) {
    series = [...series, current];
  }
  if (series.length === 1) series = [series[0], series[0]];

  return series;
}

export function ListingMovementChart({
  ipo,
  width = 126,
  height = 40,
  className = '',
}: {
  ipo: Ipo;
  width?: number;
  height?: number;
  className?: string;
}) {
  const gradientId = useId().replace(/:/g, '');
  const series = useMemo(() => buildEstimateSeries(ipo), [ipo]);
  const percent =
    ipo.gmpPct ??
    (ipo.issuePrice > 0 && ipo.estListing != null
      ? ((ipo.estListing - ipo.issuePrice) / ipo.issuePrice) * 100
      : null);

  if (series.length < 2 || percent == null) {
    return <span className={`num text-xs text-slate-500 ${className}`}>—</span>;
  }

  const tone: Tone = percent > 0 ? 'up' : percent < 0 ? 'down' : 'flat';
  const palette = TONE[tone];
  const pctLabel = formatPercent(percent);
  const padX = 4;
  const padY = 3;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const flat = max - min < 0.0001;
  const coords = series.map((value, index) => {
    const x = padX + (index / (series.length - 1)) * (width - padX * 2);
    const y = flat
      ? height * 0.56
      : padY + (1 - (value - min) / (max - min)) * (height - padY * 2);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const linePath = `M ${coords.join(' L ')}`;
  const [lastX, lastY] = coords[coords.length - 1].split(',');
  const fillPath = `${linePath} L ${(width - padX).toFixed(2)},${height} L ${padX},${height} Z`;
  const first = series[0];
  const last = series[series.length - 1];
  const ariaLabel = `Estimated listing movement graph, ${pctLabel} versus issue price`;
  const tooltip = `Estimated listing: ${Math.round(first).toLocaleString('en-IN')} to ${Math.round(last).toLocaleString('en-IN')} (${pctLabel} vs issue price)`;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border select-none ${palette.frame} ${className}`}
      style={{ width, height }}
      role="img"
      aria-label={ariaLabel}
      title={tooltip}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.fill} stopOpacity="0.36" />
            <stop offset="100%" stopColor={palette.fill} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line
          x1={padX}
          y1={height - 1}
          x2={width - padX}
          y2={height - 1}
          stroke="rgba(148,163,184,0.16)"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        <path d={fillPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={lastX}
          cy={lastY}
          r="2.4"
          fill={palette.dot}
          stroke={palette.stroke}
          strokeWidth="1"
        />
      </svg>
      <span
        className={`num relative z-10 rounded-md border px-1.5 py-0.5 text-[11px] font-extrabold leading-none shadow-sm ${palette.pill}`}
      >
        {pctLabel}
      </span>
    </div>
  );
}
