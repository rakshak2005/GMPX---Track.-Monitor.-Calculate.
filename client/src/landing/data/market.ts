export type Range = '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';

export const RANGES: Range[] = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];

export type Region = 'Mainboard' | 'SME';

export interface MarketRow {
  asset: string;
  code: string;
  price: number;
  change: number;
  pct: number;
  status: 'BULLISH' | 'BEARISH';
  region: Region;
  points: number[];
  decimals?: number;
}

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function walk(seed: number, points: number, start: number, drift: number, vol: number) {
  const rnd = seeded(seed);
  const out: number[] = [];
  let v = start;
  for (let i = 0; i < points; i += 1) {
    v += drift + (rnd() - 0.46) * vol;
    out.push(Number(v.toFixed(2)));
  }
  return out;
}

const spark = (seed: number, up: boolean) =>
  walk(seed, 12, 40, up ? 1.1 : -0.9, 9).map((n) => Math.max(4, n));

export const marketRows: MarketRow[] = [
  {
    asset: 'Nova Retail Ltd.',
    code: 'NOVA',
    price: 435,
    change: 96,
    pct: 22.1,
    status: 'BULLISH',
    region: 'Mainboard',
    points: spark(11, true),
  },
  {
    asset: 'Meridian Cables Ltd.',
    code: 'MERI',
    price: 92,
    change: 18,
    pct: 19.6,
    status: 'BULLISH',
    region: 'SME',
    points: spark(22, true),
  },
  {
    asset: 'Aster Foods Ltd.',
    code: 'ASTE',
    price: 274,
    change: 31,
    pct: 11.3,
    status: 'BULLISH',
    region: 'Mainboard',
    points: spark(33, true),
  },
  {
    asset: 'Harbor Logistics Ltd.',
    code: 'HARB',
    price: 295,
    change: 42,
    pct: 14.2,
    status: 'BULLISH',
    region: 'Mainboard',
    points: spark(44, true),
  },
  {
    asset: 'Orchid Health Ltd.',
    code: 'ORCH',
    price: 126,
    change: 9,
    pct: 7.1,
    status: 'BULLISH',
    region: 'SME',
    points: spark(55, true),
  },
  {
    asset: 'Vertex Auto Ltd.',
    code: 'VERT',
    price: 310,
    change: -6,
    pct: -1.9,
    status: 'BEARISH',
    region: 'Mainboard',
    points: spark(66, false),
  },
  {
    asset: 'Bluewave Fintech Ltd.',
    code: 'BLUE',
    price: 198,
    change: 24,
    pct: 12.1,
    status: 'BULLISH',
    region: 'Mainboard',
    points: spark(77, true),
  },
  {
    asset: 'Kinetic Solar Ltd.',
    code: 'KINE',
    price: 148,
    change: 21,
    pct: 14.2,
    status: 'BULLISH',
    region: 'SME',
    points: spark(88, true),
  },
  {
    asset: 'Summit Infra Ltd.',
    code: 'SUMM',
    price: 380,
    change: -9,
    pct: -2.4,
    status: 'BEARISH',
    region: 'Mainboard',
    points: spark(99, false),
  },
  {
    asset: 'Pearl Textiles Ltd.',
    code: 'PEAR',
    price: 84,
    change: 6,
    pct: 7.1,
    status: 'BULLISH',
    region: 'SME',
    points: spark(111, true),
  },
  {
    asset: 'Atlas Agro Ltd.',
    code: 'ATLA',
    price: 215,
    change: 12,
    pct: 5.6,
    status: 'BULLISH',
    region: 'Mainboard',
    points: spark(122, true),
  },
  {
    asset: 'Nimbus Cloud Ltd.',
    code: 'NIMB',
    price: 512,
    change: 46,
    pct: 9.0,
    status: 'BULLISH',
    region: 'Mainboard',
    points: spark(133, true),
  },
];

export interface SeriesPoint {
  label: string;
  value: number;
}

const RANGE_META: Record<
  Range,
  { points: number; seed: number; startOffset: number; vol: number; changePct: number; high: number; low: number; volume: string }
> = {
  '1D': { points: 42, seed: 20260101, startOffset: 0.018, vol: 34, changePct: 2.64, high: 24918.2, low: 24196.4, volume: '2.41B' },
  '1W': { points: 46, seed: 20260102, startOffset: 0.042, vol: 48, changePct: 4.12, high: 25042.7, low: 23780.1, volume: '11.86B' },
  '1M': { points: 48, seed: 20260103, startOffset: 0.075, vol: 62, changePct: 6.38, high: 25108.4, low: 23194.6, volume: '48.2B' },
  '3M': { points: 52, seed: 20260104, startOffset: 0.132, vol: 78, changePct: 11.24, high: 25260.8, low: 21842.3, volume: '142.7B' },
  '1Y': { points: 56, seed: 20260105, startOffset: 0.286, vol: 92, changePct: 24.86, high: 25518.6, low: 18724.9, volume: '604.3B' },
  ALL: { points: 60, seed: 20260106, startOffset: 1.82, vol: 108, changePct: 182.4, high: 25980.2, low: 12418.5, volume: '2.84T' },
};

const END_DATE = new Date(Date.UTC(2026, 10, 26, 16, 0, 0));
const DAY = 86_400_000;

function labelFor(range: Range, i: number, total: number) {
  const t = i / (total - 1);

  if (range === '1D') {
    const minutes = 9 * 60 + 30 + t * 390;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  if (range === 'ALL') {
    return String(2019 + Math.round(t * 7));
  }

  const span = range === '1W' ? 7 : range === '1M' ? 30 : range === '3M' ? 90 : 365;
  const date = new Date(END_DATE.getTime() - (1 - t) * span * DAY);
  if (range === '1W') {
    const weekday = date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
    return `${weekday} ${String(date.getUTCHours()).padStart(2, '0')}:00`;
  }
  if (range === '1Y') {
    return date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
}

const seriesCache = new Map<Range, SeriesPoint[]>();

export function seriesForRange(range: Range): SeriesPoint[] {
  const cached = seriesCache.get(range);
  if (cached) return cached;

  const meta = RANGE_META[range];
  const target = 24862.4;
  const start = target * (1 - meta.startOffset);
  const raw = walk(meta.seed, meta.points, start, (target - start) / meta.points, meta.vol);
  const diff = target - raw[raw.length - 1];
  const series = raw.map((value, i) => ({
    label: labelFor(range, i, raw.length),
    value: Number((value + diff * (i / (raw.length - 1))).toFixed(2)),
  }));
  series[series.length - 1] = { label: 'NOW', value: target };
  seriesCache.set(range, series);
  return series;
}

export function rangeMeta(range: Range) {
  const m = RANGE_META[range];
  return {
    changePct: m.changePct,
    high: m.high.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    low: m.low.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    volume: m.volume,
  };
}

/* ----------------------------- candlesticks ----------------------------- */

export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function buildCandles(): Candle[] {
  const rnd = seeded(7741);
  const out: Candle[] = [];
  let price = 118;
  for (let i = 0; i < 38; i += 1) {
    const drift = 0.72 + Math.sin(i / 4) * 0.5;
    const open = price;
    const close = Math.max(40, open + drift + (rnd() - 0.44) * 4.6);
    const high = Math.max(open, close) + rnd() * 2.2;
    const low = Math.min(open, close) - rnd() * 2.2;
    const volume = 24 + rnd() * 68 + Math.sin(i / 3) * 12;
    out.push({ open, high, low, close, volume });
    price = close;
  }
  return out;
}

export const candles = buildCandles();

export const candleMA = candles.map((_, i) => {
  const window = candles.slice(Math.max(0, i - 5), i + 1);
  return window.reduce((sum, c) => sum + c.close, 0) / window.length;
});

/* ----------------------------- globe / ticker ----------------------------- */

export const globePins = [
  { id: 'NOVA', value: '+22.1%', up: true, points: spark(201, true) },
  { id: 'MERIDIAN', value: '+19.6%', up: true, points: spark(202, true) },
  { id: 'ASTER', value: '+11.3%', up: true, points: spark(203, true) },
  { id: 'HARBOR', value: '+14.2%', up: true, points: spark(204, true) },
  { id: 'ORCHID', value: '+7.1%', up: true, points: spark(205, true) },
  { id: 'SME INDEX', value: '-0.34%', up: false, points: spark(206, false) },
];

export const tickerItems = [
  { id: 'NOVA RETAIL', value: '₹531', pct: '+22.1%', up: true },
  { id: 'MERIDIAN', value: '₹110', pct: '+19.6%', up: true },
  { id: 'ASTER FOODS', value: '₹305', pct: '+11.3%', up: true },
  { id: 'HARBOR', value: '₹337', pct: '+14.2%', up: true },
  { id: 'ORCHID', value: '₹135', pct: '+7.1%', up: true },
  { id: 'SME INDEX', value: '4,218', pct: '+0.90%', up: true },
  { id: 'EST. GROWTH AVG', value: '18.4%', pct: '+4.2 pts', up: true },
  { id: 'RETAIL SUB', value: '4.8x', pct: '+1.2x', up: true },
  { id: 'ALLOTMENT', value: '16 Dec', pct: '2 issues', up: true },
  { id: 'CLOSED ISSUE', value: '₹280', pct: '-2.40%', up: false },
];

/* ----------------------------- features / insights ----------------------------- */

export const platformFeatures = [
  { n: '01', title: 'Live IPO tracking', detail: 'Open, upcoming and recently closed issues with price band, lot size, estimated growth % and estimated listing price.' },
  { n: '02', title: 'Est. Growth %', detail: 'Estimated listing growth, trend and estimated listing price for every active issue.' },
  { n: '03', title: 'Subscription tracking', detail: 'Retail, HNI and QIB subscription progress updated through the bidding window.' },
  { n: '04', title: 'Allotment Desk', detail: 'AI-assisted registrar status checks for your PAN, with optional alerts.' },
  { n: '05', title: 'Retail Chances', detail: 'Estimated retail allotment odds based on lots applied and category subscription.' },
  { n: '06', title: 'IPO Book', detail: 'Every application in one place, with lots bid, category and current status.' },
  { n: '07', title: 'Profit Tracker', detail: 'Blocked capital, estimated gain and realised result for each application.' },
  { n: '08', title: 'IPO Calendar', detail: 'Open, close, allotment and listing dates for Mainboard and SME issues.' },
];

export const insights = [
  {
    tag: 'GROWTH',
    title: 'Estimated growth is holding above its weekly average.',
    confidence: 87,
    body: 'Grey-market premium across active issues is holding above last week’s average while subscription builds. The move is broad rather than concentrated in one issue.',
    factors: ['Avg Growth +18.4%', 'Issues tracked 24', 'Retail demand strong'],
  },
  {
    tag: 'SUBSCRIPTION',
    title: 'Retail demand is building across open issues.',
    confidence: 74,
    body: 'Retail subscription has accelerated for three consecutive sessions. HNI and QIB portions are also filling, which usually means a tighter allotment lottery.',
    factors: ['Retail 4.8x', 'HNI 6.1x', 'QIB 2.3x'],
  },
  {
    tag: 'ALLOTMENT',
    title: 'Lottery odds tighten as subscription rises.',
    confidence: 81,
    body: 'When the retail portion is oversubscribed, applying for more lots does not improve your chance of one lot. The draw is a lottery, and the registrar result is final.',
    factors: ['Retail odds 11.1%', 'One lot per PAN', 'Allotment 16 Dec'],
  },
];

