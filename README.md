# GMPulse — Personal IPO Tracking Command Center

Private personal IPO portfolio & GMP tracker. Dark premium fintech dashboard for tracking IPOs you personally apply for: GMP, live GMP changes, subscription, estimated listing price/profit, allotment, listing performance.

> **Disclaimer:** GMP and estimated listing prices are unofficial indicators and are not guaranteed. Actual listing prices may differ significantly. This dashboard is for personal tracking and informational purposes only.

## Architecture

```
External GMP Source
        ↓
Backend GMP Service (Express + providers)
        ↓
MongoDB (or in-memory fallback if no URI)
        ↓
Frontend API (React Query, 1-min polling)
        ↓
Dashboard
```

- `server/` — Node.js + Express + TypeScript + Mongoose. GMP provider abstraction, 5-minute scheduler, GMP/subscription history, dashboard summary, calendar APIs.
- `client/` — React + Vite + TypeScript + Tailwind + Recharts + TanStack Query + Lucide icons.

## Prerequisites

- Node.js 18+
- MongoDB (optional for dev — app falls back to in-memory store if `MONGODB_URI` is empty)

## Quick start (clean install)

```bash
npm install
# installs server + client (postinstall runs both)

# 1. configure env
cp .env.example .env
# edit .env — at minimum leave GMP_PROVIDER=mock for demo mode

# 2. run both (backend :5001, frontend :5173 with /api proxy)
npm run dev

# or separately
npm run dev:server   # cd server && npm run dev
npm run dev:client   # cd client && npm run dev
```

Open http://localhost:5173

## Environment variables

See `.env.example`:

| Var | Default | Description |
|---|---|---|
| `PORT` | `5001` | Backend port |
| `MONGODB_URI` | `` | Mongo connection string. Empty = in-memory store (dev-friendly) |
| `GMP_PROVIDER` | `mock` | `mock` \| `primary` \| `fallback`. Mock = clearly labelled DEMO DATA |
| `GMP_API_URL` | `` | Primary provider endpoint |
| `GMP_API_KEY` | `` | Primary provider key (never commit) |
| `GMP_FALLBACK_URL` | `` | Fallback provider endpoint |
| `GMP_REFRESH_INTERVAL` | `300` | Seconds between GMP refreshes (min 60) |
| `JWT_SECRET` | `` | Reserved for future auth (optional login) |
| `CLIENT_URL` | `http://localhost:5173` | CORS origin |
| `SEED_DEMO` | `true` | Seed `SS Retail — Demo`, `Hero Motors — Demo` when store is empty (dev only) |
| `GMAIL_USER` | `` | Gmail address used as the SMTP sender |
| `GMAIL_APP_PASSWORD` | `` | Google **App Password** (not the normal login password). Spaces are stripped automatically |
| `GMAIL_NOTIFY_TO` | `` | Operator/fallback recipient for alerts |
| `GMAIL_FROM` | `GMAIL_USER` | Optional friendly From address |
| `BREVO_API_KEY` | `` | Brevo API key. When set, email is sent over HTTPS (works on Render free) |
| `BREVO_SENDER_EMAIL` | `GMAIL_USER` | Verified sender email in Brevo |
| `BREVO_SENDER_NAME` | `GMPX` | Sender display name for Brevo |
| `ALLOTMENT_NOTIFICATIONS` | `true` | Enable allotment result + release emails |
| `GMP_ALERT_NOTIFICATIONS` | `true` | Enable GMP threshold emails |
| `GMP_ALERT_THRESHOLD` | `2500` | Email every registered user when GMP per share crosses this value (₹) |

## GMP provider configuration

`server/src/services/gmpProviders.ts` exposes:

```ts
interface GmpProvider {
  name: string;
  getGmp(ipo: IPO): Promise<GmpData>;
}
```

- `PrimaryGmpProvider` — GET `${GMP_API_URL}?symbol=&name=` with `x-api-key` header. Expects `{ gmp, subscription?: {...} }` or similar; validates before returning.
- `FallbackGmpProvider` — same shape against `GMP_FALLBACK_URL`.
- `MockGmpProvider` — deterministic simulated walk (clearly labelled demo). Never used when a real provider is configured.

Backend caches per-IPO (`lastGmpFetchAt`) and only refetches when older than `GMP_REFRESH_INTERVAL` (5 minutes by default). Frontend polls `/api/ipos` every minute and also listens to live SSE updates; no full-page reload.

If provider fails: previous valid GMP is preserved, response includes `gmpStale: true`, UI shows "Data temporarily unavailable / Last successful update".

## Scheduler

`server/src/jobs/gmpScheduler.ts` runs every `GMP_REFRESH_INTERVAL` seconds:

```
for each active IPO (status not Sold/Listed-expired unless enabled):
  fetch GMP → validate → update currentGmp → append gmp_history
```

Also refreshes on `POST /api/ipos` (initial fetch) and `POST /api/ipos/:id/gmp/refresh`.

## Email notifications

GMPX sends alerts to **every registered user** (their `alertEmail` preference, or account email):

- **Welcome email** — sent automatically to every new registration, and to all existing users with `npm run welcome:all`.
- **Allotment result** — personalized ALLOTTED / NOT ALLOTTED email to the applicant.
- **Allotment released** — one IPO-level "result declared/released" email broadcast to all registered users.
- **GMP threshold** — broadcast when an IPO's GMP per share crosses `GMP_ALERT_THRESHOLD` (default ₹2,500). The email includes issue price, estimated listing, GMP %, and potential gain per lot.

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
GET    /api/ipos?search=&status=&sort=&order=
POST   /api/ipos
GET    /api/ipos/:id
PUT    /api/ipos/:id
DELETE /api/ipos/:id
PUT    /api/ipos/:id/status
PUT    /api/ipos/:id/subscription
POST   /api/ipos/:id/subscription/snapshot
GET    /api/ipos/:id/gmp
POST   /api/ipos/:id/gmp/refresh
GET    /api/ipos/:id/gmp/history?range=6H|12H|1D|3D|ALL
GET    /api/ipos/:id/subscription/history
GET    /api/dashboard/summary
GET    /api/calendar?month=2026-09
POST   /api/import
GET    /api/export?format=json|csv
```

## Database models

- `IPO` — name, companyName, symbol, logoUrl, issuePrice, lotSize, lotsApplied, allottedLots, openDate, closeDate, allotmentDate, listingDate, status, currentGmp, lastGmpAt, gmpSource, subscription {retail, nii, qib, employee, total}, actualListingPrice, notes, userId (reserved for auth).
- `GmpHistory` — `{ ipoId, gmp, timestamp, source }` per successful update.
- `SubscriptionHistory` — `{ ipoId, retail, nii, qib, employee, total, label, timestamp }`.

Auth is intentionally simple for v1 (no login; `userId` reserved). To add JWT: set `JWT_SECRET`, add auth middleware, scope queries by `userId`. Documented in `server/src/server.ts`.

## Calculation formulas (centralized)

Server: `server/src/utils/calculations.ts` · Client: `client/src/utils/calculations.ts` (mirrored, no duplication inside each app).

```
quantity        = lotSize × lots
investment      = issuePrice × quantity
gmp%            = gmp / issuePrice × 100
estListing      = issuePrice + gmp
estProfit       = gmp × quantity   (= listingValue − investment)
listingGain%    = gmp% (same basis)
```

Example: P=742, G=135, lot=20, lots=1 → listing 877, qty 20, investment 14840, profit 2700, gmp% 18.19%.

## Testing

```bash
cd server && npm test        # node --test via tsx, covers calculations + validation
```

Covers: example numbers above, GMP=0, negative GMP, multiple lots/allotted lots, missing GMP, invalid input.

## Production build

```bash
npm run build      # builds client (dist/) + server (dist/)
npm start          # serves API + static client from server/dist/public
```

Server serves `../client/dist` statically when present.

## Project structure

See spec §3. Frontend components: `DashboardHeader SummaryCard IpoTable IpoRow GmpCard GmpChart SubscriptionCard SubscriptionChart ProfitCard StatusBadge AddIpoModal EditIpoModal DeleteConfirmation Countdown LiveIndicator`. Backend: controllers/routes/models/services/jobs/utils/config.
