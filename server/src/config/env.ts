import path from 'node:path';
import dotenv from 'dotenv';

// Load .env from the current working directory first, then from the server
// package directory. This keeps email credentials working whether the server
// is started from the repo root (`node server/dist/server.js`) or from
// `server/` (`npm run dev`).
const envCandidates = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'server', '.env'),
  path.resolve(__dirname, '..', '..', '.env'),
  path.resolve(__dirname, '..', '.env'),
];
for (const envPath of envCandidates) {
  // dotenv never overrides values that are already set, so loading every
  // candidate lets a root .env and server/.env complement each other.
  dotenv.config({ path: envPath });
}

function num(name: string, fallback: number): number {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  return !['false', '0', 'no', 'off'].includes(raw.trim().toLowerCase());
}

export const env = {
  PORT: num('PORT', 5001),
  DATABASE_URL: process.env.DATABASE_URL || '',
  DATABASE_URL_POOLED: process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || '',
  MONGODB_URI: process.env.MONGODB_URI ?? '',
  GMP_PROVIDER: (process.env.GMP_PROVIDER ?? 'live').toLowerCase(),
  GMP_API_URL: process.env.GMP_API_URL ?? '',
  GMP_API_KEY: process.env.GMP_API_KEY ?? '',
  GMP_FALLBACK_URL: process.env.GMP_FALLBACK_URL ?? '',
  GMP_REFRESH_INTERVAL: Math.max(60, num('GMP_REFRESH_INTERVAL', 300)),
  JWT_SECRET: process.env.JWT_SECRET || 'gmpulse_neon_super_secret_jwt_key_2026',
  CLIENT_URL: process.env.CLIENT_URL ?? 'http://localhost:5173',
  // Firebase project (used to verify Google ID tokens server-side).
  FIREBASE_PROJECT_ID: (process.env.FIREBASE_PROJECT_ID || 'gmpx-1492c').trim(),
  SEED_DEMO: (process.env.SEED_DEMO ?? 'false').toLowerCase() === 'true',
  isMock: ((process.env.GMP_PROVIDER ?? 'live').toLowerCase() === 'mock'),
  // Gmail SMTP Notifications (100% Free via App Password)
  GMAIL_USER: (process.env.GMAIL_USER ?? '').trim(),
  GMAIL_APP_PASSWORD: (process.env.GMAIL_APP_PASSWORD ?? '').replace(/\s+/g, ''),
  GMAIL_NOTIFY_TO: (process.env.GMAIL_NOTIFY_TO ?? '').trim(),
  GMAIL_FROM: (process.env.GMAIL_FROM ?? '').trim(),
  // HTTPS email API (works on hosts that block outbound SMTP, e.g. Render free)
  BREVO_API_KEY: (process.env.BREVO_API_KEY ?? '').trim(),
  BREVO_SENDER_EMAIL: (process.env.BREVO_SENDER_EMAIL ?? '').trim(),
  BREVO_SENDER_NAME: (process.env.BREVO_SENDER_NAME ?? 'IPOX').trim(),
  // Automated notification switches
  ALLOTMENT_NOTIFICATIONS: bool('ALLOTMENT_NOTIFICATIONS', true),
  GMP_ALERT_NOTIFICATIONS: bool('GMP_ALERT_NOTIFICATIONS', true),
  // Email when GMP (grey market premium per share) crosses this value
  GMP_ALERT_THRESHOLD: num('GMP_ALERT_THRESHOLD', 2500),
  // Admin mail console credentials (override with ADMIN_EMAIL / ADMIN_PASSWORD in .env)
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || 'rakshakadmin@gmpx.com').trim().toLowerCase(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '22292229',
};


