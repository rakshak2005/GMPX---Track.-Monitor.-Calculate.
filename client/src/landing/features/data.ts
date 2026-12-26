import {
  BarChart3,
  BellRing,
  BookOpen,
  Calculator,
  CalendarDays,
  IndianRupee,
  LayoutDashboard,
  MailCheck,
  SearchCheck,
  Sparkles,
  Target,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Feature stage content                                               */
/* ------------------------------------------------------------------ */

export interface FeatureModule {
  id: string;
  title: string;
  note: string;
  to: string;
  cta: string;
  icon: LucideIcon;
  /** Short technical label shown above the panel title. */
  group: string;
}

export const FEATURE_MODULES: FeatureModule[] = [
  {
    id: 'dashboard',
    title: 'Live IPO Dashboard',
    note: 'Open, upcoming and closed issues',
    to: '/dashboard',
    cta: 'Open dashboard',
    icon: LayoutDashboard,
    group: 'Market board',
  },
  {
    id: 'gmp',
    title: 'Est. Growth %',
    note: 'Estimated growth trend and listing estimate',
    to: '/gmp',
    cta: 'See Est. Growth %',
    icon: TrendingUp,
    group: 'Growth signal',
  },
  {
    id: 'subscription',
    title: 'Subscription Tracking',
    note: 'Retail, HNI and QIB demand',
    to: '/subscription',
    cta: 'View subscription',
    icon: BarChart3,
    group: 'Demand',
  },
  {
    id: 'allotment',
    title: 'Allotment Desk',
    note: 'Registrar status for your PAN',
    to: '/allotment',
    cta: 'Check allotment',
    icon: SearchCheck,
    group: 'Registrar',
  },
  {
    id: 'chances',
    title: 'Retail Chances',
    note: 'Allotment odds before you bid',
    to: '/retail-allotment',
    cta: 'Estimate chances',
    icon: Calculator,
    group: 'Probability',
  },
  {
    id: 'book',
    title: 'IPO Book',
    note: 'Every application, saved together',
    to: '/ipos',
    cta: 'Open IPO Book',
    icon: BookOpen,
    group: 'Your record',
  },
  {
    id: 'profit',
    title: 'Profit Tracker',
    note: 'Blocked capital and estimated gain',
    to: '/profit',
    cta: 'Open profit tracker',
    icon: IndianRupee,
    group: 'Capital',
  },
  {
    id: 'calendar',
    title: 'IPO Calendar',
    note: 'Open, close, allotment and listing',
    to: '/calendar',
    cta: 'View calendar',
    icon: CalendarDays,
    group: 'Key dates',
  },
];

/* ------------------------------------------------------------------ */
/* Automation engine                                                   */
/* ------------------------------------------------------------------ */

/**
 * Node positions are percentages that line up with the 800 × 260 SVG
 * coordinate space (x / 800, y / 260). Keep them in sync with WIRE_PATHS.
 */
export interface RegistrarNode {
  name: string;
  x: number;
  y: number;
}

export const REGISTRAR_NODES: RegistrarNode[] = [
  { name: 'KFintech', x: 13.5, y: 50 },
  { name: 'MUFG Intime', x: 29.06, y: 24.8 },
  { name: 'Bigshare', x: 70.94, y: 24.8 },
  { name: 'Cameo', x: 86.5, y: 50 },
  { name: 'Adroit', x: 70.94, y: 75.2 },
  { name: 'Maashitla', x: 29.06, y: 75.2 },
];

export const WIRE_PATHS = [
  'M 108 130 Q 240 130 400 130',
  'M 232.5 64.5 Q 330 82 400 130',
  'M 567.5 64.5 Q 470 82 400 130',
  'M 692 130 Q 560 130 400 130',
  'M 567.5 195.5 Q 470 178 400 130',
  'M 232.5 195.5 Q 330 178 400 130',
];

export const FLOW_STEPS = [
  { title: 'IPO Application', sub: 'Apply once' },
  { title: 'Registrar Monitoring', sub: 'PAN on watch' },
  { title: 'Allotment Detection', sub: 'Result declared' },
  { title: 'Email Notification', sub: 'Alert in inbox' },
  { title: 'IPO Book Update', sub: 'Record synced' },
];

/* ------------------------------------------------------------------ */
/* AI assist                                                           */
/* ------------------------------------------------------------------ */

export const AI_POINTS: { icon: LucideIcon; label: string; meta: string }[] = [
  { icon: SearchCheck, label: 'AI-assisted allotment checks', meta: 'Registrar status check' },
  { icon: BellRing, label: 'Smart reminders', meta: 'A nudge when it matters' },
  { icon: Target, label: 'Right issue at the right time', meta: 'Surfaced at sign-in' },
];

/* ------------------------------------------------------------------ */
/* Mail notifications                                                  */
/* ------------------------------------------------------------------ */

export interface MailPreviewItem {
  id: string;
  tab: string;
  subject: string;
  body: string;
  meta: string;
  icon: LucideIcon;
}

export const MAIL_PREVIEWS: MailPreviewItem[] = [
  {
    id: 'allotment',
    tab: 'Allotment',
    subject: 'Allotment declared',
    body: 'Your PAN status is in from the registrar. Open IPOX to see the result.',
    meta: 'Allotment notification',
    icon: MailCheck,
  },
  {
    id: 'gmp',
    tab: 'Est. Growth threshold',
    subject: 'Est. Growth threshold crossed',
    body: 'Estimated growth moved past the level you chose to watch.',
    meta: 'Est. Growth threshold alert',
    icon: TrendingUp,
  },
  {
    id: 'welcome',
    tab: 'Welcome',
    subject: 'Welcome to IPOX',
    body: 'Your IPO desk is ready — apply once and IPOX follows the rest.',
    meta: 'Welcome email',
    icon: Sparkles,
  },
];
