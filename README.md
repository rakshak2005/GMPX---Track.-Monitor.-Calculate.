# IPOX — Personal IPO Tracking Command Center

Private personal IPO portfolio and estimated-listing tracker. A dark premium fintech dashboard for tracking IPOs you apply for: estimated listing values, estimated listing movement, subscription demand, allotment status, listing performance, and email alerts.

> **Disclaimer:** Estimated listing prices are unofficial indicators and are not guaranteed. Actual listing prices may differ significantly. This dashboard is for personal tracking and informational purposes only.

## Features

- **Live market dashboard** — live IPO table with issue price, estimated listing price, estimated listing movement graph, subscription, and allotment countdowns.
- **Estimated listing movement graph** — the live-market column shows only a movement graph with the percentage inside it (for example `50%`). It is computed from the IPO's estimated-listing history (each history point mapped to `issuePrice + estimated premium`), not from a raw premium value. Available on both desktop and mobile cards.
- **Estimated-listing tracker** — per-IPO estimated listing details, history chart (`6H`, `12H`, `1D`, `3D`, `ALL`), and subscription movement.
- **My IPOs** — applied and watchlisted IPOs, lots applied, allotted lots, actual listing price, profit/loss, and status tracking.
- **Subscription tracking** — retail, NII, QIB, employee, and total subscription figures with history.
- **Allotment desk** — PAN-based allotment checks against KFintech, MUFG, and Bigshare registrars, plus bulk/retail allotment tools.
- **Calendar** — upcoming open, close, allotment, and listing dates.
- **Automated email alerts** — welcome, allotment result/release, and estimated-listing threshold notifications for registered users.
- **Google sign-in** — Firebase Authentication on the client, verified server-side, with a JWT session for the API.
- **Admin console** — user and login analytics, email health, manual email sending, and bulk welcome-email jobs.

## Architecture

```
IPOGuru live IPO pages ──► Live IPO sync (scraper)
Estimated-listing providers (primary / fallback / mock)
        │
        ▼
Express + TypeScript API (server/)
  • Estimated-listing refresh + cache (configurable interval)
  • Scheduler (live IPO sync + expired cleanup)
  • Allotment poller (registrar checks)
  • Auth, admin, import/export, SSE, notifications
        │
        ▼
Neon PostgreSQL (pg)
  users, login_events, ipos, user_ipos,
  user_watchlist, estimated-listing history, notification_log
        │
        ▼
React client (React Query polling + SSE)
        │
        ▼
IPOX dashboard
```

- `server/` — Node.js + Express + TypeScript. Uses `pg` for Neon PostgreSQL, `bcryptjs` + `jsonwebtoken` for auth, `nodemailer` for email, and native `fetch` for scraping/registrar calls.
- `client/` — React 19 + Vite + TypeScript + Tailwind CSS + Recharts + TanStack Query + React Router + Firebase Auth + Lucide icons.

## Prerequisites

- Node.js 18+
- A Neon PostgreSQL database (`DATABASE_URL`, optional pooled `DATABASE_URL_POOLED`). Schema tables and indexes are created automatically on server start.
- Optional: Firebase project for Google sign-in (a default project is built into the client; override with `VITE_FIREBASE_*` env vars).
- Optional: Brevo API key or Gmail App Password for email notifications.

## Quick start

```bash
npm install
# installs root + server + client (postinstall installs both workspaces)

# 1. configure env
cp .env.example .env
# edit .env — set DATABASE_URL (Neon Postgres connection string)

# 2. run both (backend :5001, frontend :5173 with /api proxy)
npm run dev

# or separately
npm run dev:server   # cd server && npm run dev
npm run dev:client   # cd client && npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to the backend port resolved from `PORT` in the root `.env` (default `5001`).

## Environment variables

| Var | Default | Description |
|---|---|---|
| `PORT` | `5001` | Backend port |
| `DATABASE_URL` | `` | Neon PostgreSQL connection string (required for persistence) |
| `DATABASE_URL_POOLED` | `DATABASE_URL` | Optional pooled Neon connection string |
| `JWT_SECRET` | built-in dev value | JWT signing secret — set a strong value in production |
| `CLIENT_URL` | `http://localhost:5173` | Client URL for CORS |
| `FIREBASE_PROJECT_ID` | built-in project | Firebase project used to verify Google ID tokens server-side |
| `SEED_DEMO` | `false` (`.env.example`: `true`) | Seed demo IPOs when the store is empty (dev only) |
| `GMAIL_USER` | `` | Gmail address used as the SMTP sender |
| `GMAIL_APP_PASSWORD` | `` | Google **App Password** (not the normal login password). Spaces are stripped automatically |
| `GMAIL_NOTIFY_TO` | `` | Operator/fallback recipient for alerts |
| `GMAIL_FROM` | `GMAIL_USER` | Optional friendly From address |
| `BREVO_API_KEY` | `` | Brevo API key. When set, email is sent over HTTPS (works on hosts that block SMTP, e.g. Render free) |
| `BREVO_SENDER_EMAIL` | `GMAIL_USER` | Verified sender email in Brevo |
| `BREVO_SENDER_NAME` | `IPOX` | Sender display name for Brevo |
| `ALLOTMENT_NOTIFICATIONS` | `true` | Enable allotment result + release emails |
| `ADMIN_EMAIL` | built-in dev default | Admin console login email — override in production |
| `ADMIN_PASSWORD` | built-in dev default | Admin console password — override in production |

Provider mode (`mock` in demo mode), provider endpoints/keys, refresh interval, and alert threshold settings are documented in `.env.example`.

Client Firebase config can be overridden with `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, and `VITE_FIREBASE_MEASUREMENT_ID`.

## Live IPO sync and estimated-listing providers

The provider service in `server/src/services/` supports:

- **Primary provider** — GET the configured provider endpoint with `symbol`, `name`, and an API key header. Accepts `{ premium }`, `{ estimatedListing }`, wrapped `data` variants, and optional `subscription` data.
- **Fallback provider** — same shape against the configured fallback endpoint.
- **Mock provider** — deterministic pseudo-live walk for development only (clearly labelled demo data).

The scraper (`server/src/services/scraperService.ts`) syncs live IPO data from IPOGuru live IPO and subscription pages: IPO names, dates, prices, lot sizes, estimated premium/listing values, and subscription figures.

Backend caches the last fetch time per IPO and refetches only when older than the configured refresh interval (5 minutes by default). If a provider fails, the previous valid estimated-listing value is preserved, the stale flag is set, and the UI shows "Data temporarily unavailable / Last successful update".

The client polls `/api/ipos` every minute and also listens to live SSE updates on `/api/events`.

### Scheduler

The scheduler in `server/src/jobs/` runs every configured refresh interval:

- Runs an initial sync shortly after boot: expired-IPO cleanup + live IPO sync.
- On each tick: cleanup expired IPOs, then sync live IPOs (create/update estimated listing, subscription, and history).
- Refreshes estimated listing on `POST /api/ipos` (initial fetch) and on the per-IPO refresh endpoint.
- The allotment poller (`server/src/services/allotmentPoller.ts`) runs registrar checks for registered applicants.

## Estimated listing movement graph

The dashboard's live-market column is titled **EST. LISTING MOVEMENT** and shows only the movement graph with a percentage label inside it — no premium value is displayed in that column.

- Chart data comes from `estListingHistory` returned by `GET /api/ipos`: up to the last 20 estimated-listing history points per IPO.
- Percentage label = `(estListing - issuePrice) / issuePrice * 100` (uses the server's estimated-listing percentage when present), formatted compactly (`50%`, `6.8%`, `0.45%`).
- Green = positive movement, red = negative, slate = flat.
- If there is no multi-point history, the chart falls back to comparing the previous and current estimated listing so even flat or newly tracked IPOs render a graph.
- The same graph component (`client/src/components/ListingMovementChart.tsx`) is used in the desktop live-market table and mobile available-IPO cards.

## Pages (client)

Marketing site: landing, products, intelligence, privacy, about, and developer pages.

Protected terminal:

| Page | Description |
|---|---|
| Dashboard | Live market dashboard, filters, movement graphs, summary cards |
| My IPOs | Applied and watchlisted IPOs, profit/loss, statuses |
| Estimated-listing tracker | Per-IPO estimated listing details and history charts |
| Subscription | Subscription overview and charts |
| Retail allotment | Retail allotment capacity tools |
| Allotment desk | Registrar allotment checks |
| Calendar | IPO calendar by month |
| IPO detail | Full details for a single IPO |
| Settings | User preferences |
| Admin console | Admin analytics and email tools |

Client routes are defined in `client/src/App.tsx`.

## Authentication

- Primary sign-in is **Google via Firebase**: the client sends a Firebase ID token to `POST /api/auth/google`; the server verifies it against Google's public certificates, upserts the user in `users`, logs a `login_events` row, and returns an IPOX session JWT.
- Email/password `POST /api/auth/register` and `POST /api/auth/login` remain available as a legacy flow; passwords are hashed with bcrypt.
- Protected routes use `Authorization: Bearer <token>`. `GET /api/auth/me` returns the current user, and `PUT /api/auth/preferences` updates preferences.
- The admin console uses separate credentials (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) and an admin-role JWT with throttled login attempts.

## Email notifications

IPOX sends alerts to **every registered user** (their `alertEmail` preference, or account email):

- **Welcome email** — sent automatically to every new registration, and to all existing users with `npm run welcome:all`.
- **Allotment result** — personalized ALLOTTED / NOT ALLOTTED email to the applicant.
- **Allotment released** — one IPO-level "result declared/released" email broadcast to all registered users.
- **Estimated-listing threshold** — broadcast when an IPO's premium per share crosses the configured alert threshold (default ₹2,500). The email includes issue price, estimated listing, estimated growth %, and potential gain per lot.

Registration responds immediately; the welcome email is sent afterwards and never blocks the UI.

Email events are recorded in the `notification_log` table so retries, server restarts, and overlapping poll cycles never send the same alert twice. Re-running `npm run welcome:all` skips users who already received the welcome email.

### Transport: SMTP vs HTTPS API

- **Local / VPS / paid host:** Gmail SMTP works. Set `GMAIL_USER` + `GMAIL_APP_PASSWORD` (Google App Password).
- **Render free tier / serverless:** outbound SMTP ports 25/465/587 are blocked, so Gmail SMTP cannot deliver. Set `BREVO_API_KEY` and `BREVO_SENDER_EMAIL` instead. Brevo sends over HTTPS and is used automatically whenever `BREVO_API_KEY` is present. Verify the sender email once in the Brevo dashboard.

Send the welcome email to every existing account:

```bash
npm run welcome:all          # only users who have not received it yet
npm run welcome:all:force    # re-send to every registered account
```

Diagnostics:

```bash
GET  /api/notify/email-health   # configured / verified / registered recipient count
POST /api/notify/email-test     # send a test email: { "email": "you@gmail.com" }
```

Set up a Gmail App Password at <https://myaccount.google.com/apppasswords>, or create a free Brevo API key at <https://app.brevo.com>.

### Deliverability

- Ask each recipient to click **Report not spam** on the first message and add the sender to Contacts. That trains Gmail for all future alerts.
- Personal Gmail accounts sending to many recipients are frequently filtered. For production, use Brevo with a verified sender (ideally an authenticated domain with SPF/DKIM/DMARC).
- Do not repeatedly force-resend the same message; repetition trains spam filters against the sender.
- Welcome mail is intentionally short and link-free, while alerts carry the standard `Auto-Submitted` and `List-Unsubscribe` headers.

## API endpoints

```
GET    /api/health

# Auth
POST   /api/auth/google
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
PUT    /api/auth/preferences

# IPOs
GET    /api/ipos?search=&status=&sort=&order=
POST   /api/ipos
POST   /api/ipos/sync
GET    /api/ipos/registrar-issues
GET    /api/ipos/:id
PUT    /api/ipos/:id
DELETE /api/ipos/:id
POST   /api/ipos/:id/apply
POST   /api/ipos/:id/watchlist
PUT    /api/ipos/:id/status
POST   /api/ipos/:id/check-allotment
PUT    /api/ipos/:id/subscription
POST   /api/ipos/:id/subscription/snapshot
GET    /api/ipos/:id/subscription/history

# Dashboard, calendar, import/export, live events
GET    /api/dashboard/summary
GET    /api/calendar?month=2026-09
GET    /api/export?format=json|csv
POST   /api/import
GET    /api/events                 # Server-Sent Events stream

# Notifications
POST   /api/notify/email-test
GET    /api/notify/email-health

# Admin
POST   /api/admin/login
GET    /api/admin/stats
GET    /api/admin/users
GET    /api/admin/logins?limit=50
GET    /api/admin/email-health
POST   /api/admin/send-email
POST   /api/admin/welcome-all
GET    /api/admin/welcome-all/status
```

Estimated-listing current value, history, and refresh endpoints are also available per IPO under `/api/ipos/:id` (see `server/src/routes/ipos.ts`).

## Database tables (Neon PostgreSQL)

- `users` — `id`, `email`, `password_hash`, `name`, `preferences` (JSONB), `login_count`, `last_login_at`, `firebase_uid`, `auth_provider`, `avatar_url`, `email_verified`, `created_at`, `updated_at`.
- `login_events` — `id`, `user_id`, `email`, `ip`, `user_agent`, `provider`, `created_at`.
- `ipos` — `id`, `name`, `company_name`, `symbol`, `logo_url`, `issue_price`, `lot_size`, `open_date`, `close_date`, `allotment_date`, `listing_date`, `market_status`, `category`, subscription (JSONB), `notes`, plus current/previous estimated-listing values, trend, source, and stale metadata, `created_at`, `updated_at`.
- `user_ipos` — per-user applications: `user_id`, `ipo_id`, `lots_applied`, `issue_price`, `status`, `allotted_lots`, `actual_listing_price`, `notes`, timestamps (unique per user + IPO).
- `user_watchlist` — `(user_id, ipo_id, created_at)` independent from applications.
- **Estimated-listing history** — per-IPO price history rows with value, source, and timestamp recorded on each successful update. List responses derive `estListingHistory` from the latest 20 points per IPO.
- `notification_log` — `event_key` primary key + `sent_at`, used for idempotent email delivery.

## Calculation formulas (centralized)

Server: `server/src/utils/calculations.ts` · Client: `client/src/utils/calculations.ts` (mirrored, no duplication inside each app).

```
quantity            = lotSize × lots
investment          = issuePrice × quantity
estimatedListingPct = estimatedPremium / issuePrice × 100
estListing          = issuePrice + estimatedPremium
estProfit           = estimatedPremium × quantity   (= listingValue − investment)
listingGain%        = estimatedListingPct (same basis)
```

Example: P=742, premium=135, lot=20, lots=1 → listing 877, qty 20, investment 14840, profit 2700, estimated listing % 18.19%.

## Testing

```bash
npm test                     # runs server tests from root
cd server && npm test        # node --test via tsx
```

Current tests cover calculations/validation (`server/tests/calculations.test.ts`) and notification/email formatting and threshold logic (`server/tests/notifications.test.ts`).

## Production build

```bash
npm run build      # builds server (server/dist) + client (client/dist)
npm start          # serves API + built client from server/dist
```

The server serves the built client statically from the first existing directory among `client-dist`, `../client/dist`, and `dist/public` relative to the working directory.

## Project structure

```
.
├── client/                       # React + Vite + Tailwind frontend
│   └── src/
│       ├── pages/                # Dashboard, MyIpos, Sections (estimated-listing / subscription), AllotmentDesk, Calendar, Settings, Admin, IpoDetail, landing pages
│       ├── components/           # IpoTable, ListingMovementChart, Sparkline, SummaryCard, modals, layout helpers
│       ├── hooks/                # useIpos, useAuth, useAlerts, etc.
│       ├── services/             # api.ts, firebase.ts
│       ├── utils/                # calculations.ts, format.ts
│       └── types/                # ipo.ts
└── server/                       # Express + TypeScript API
    └── src/
        ├── config/               # env.ts, db.ts (Neon schema init)
        ├── controllers/          # IPO controller, estimated-listing controller, meta controller
        ├── middleware/           # auth (optionalAuth, requireAuth, requireAdmin)
        ├── routes/               # auth, ipos, meta, admin
        ├── services/             # ipoStore, provider service, providers, scraper, registrar, allotment poller, notification, email, auth, Firebase, SSE
        ├── jobs/                 # scheduler
        ├── utils/                # calculations
        └── scripts/              # sendWelcomeAll
```
