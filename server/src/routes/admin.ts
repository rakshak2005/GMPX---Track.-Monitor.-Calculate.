import { Router, type NextFunction, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { isNeonConnected, query } from '../config/db.js';
import { requireAdmin, type AdminRequest } from '../middleware/auth.js';
import {
  isEmailConfigured,
  sendGmailNotification,
  verifyEmailTransport,
} from '../services/emailService.js';
import {
  getRegisteredRecipients,
  sendWelcomeToAllRegistered,
  type WelcomeBulkResult,
} from '../services/notificationService.js';

export const adminRouter = Router();

const wrap =
  (fn: (req: AdminRequest, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req as AdminRequest, res, next)).catch(next);

/* ---------------------------- welcome mail job ---------------------------- */

interface WelcomeJob {
  running: boolean;
  force: boolean;
  startedAt: string;
  finishedAt: string | null;
  total: number;
  processed: number;
  sent: number;
  skipped: number;
  failed: number;
  results: WelcomeBulkResult['results'];
  error: string | null;
}

let welcomeJob: WelcomeJob | null = null;

function welcomeJobSnapshot(): WelcomeJob | null {
  return welcomeJob ? { ...welcomeJob, results: [...welcomeJob.results] } : null;
}

/* ----------------------------- login throttling ----------------------------- */

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ADMIN_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 10 * 60_000;

function attemptKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isThrottled(key: string): boolean {
  const entry = loginAttempts.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    loginAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ADMIN_ATTEMPTS;
}

function noteFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

/* --------------------------------- auth ---------------------------------- */

adminRouter.post('/login', (req, res) => {
  const key = attemptKey(req);
  if (isThrottled(key)) {
    res.status(429).json({ error: 'Too many admin login attempts. Please try again in a few minutes.' });
    return;
  }

  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (email !== env.ADMIN_EMAIL || password !== env.ADMIN_PASSWORD) {
    noteFailedAttempt(key);
    res.status(401).json({ error: 'Invalid admin email or password.' });
    return;
  }

  loginAttempts.delete(key);
  const token = jwt.sign({ role: 'admin', email: env.ADMIN_EMAIL }, env.JWT_SECRET, { expiresIn: '12h' });
  res.json({ data: { token, email: env.ADMIN_EMAIL } });
});

/* --------------------------------- stats --------------------------------- */

adminRouter.get(
  '/stats',
  requireAdmin,
  wrap(async (_req, res) => {
    let database = isNeonConnected();
    let dbError: string | null = null;
    let totalUsers = 0;
    let totalLogins = 0;
    let usersWithLogins = 0;
    let active24h = 0;
    let new7d = 0;
    let loginsToday = 0;
    let welcomeSent = 0;

    if (database) {
      try {
        const summary = await query<{
          total_users: number;
          total_logins: number;
          users_with_logins: number;
          active_24h: number;
          new_7d: number;
        }>(
          `SELECT
             COUNT(*)::int AS total_users,
             COALESCE(SUM(COALESCE(login_count, 0)), 0)::int AS total_logins,
             COUNT(*) FILTER (WHERE COALESCE(login_count, 0) > 0)::int AS users_with_logins,
             COUNT(*) FILTER (WHERE last_login_at >= NOW() - INTERVAL '24 hours')::int AS active_24h,
             COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS new_7d
           FROM users`,
        );
        const today = await query<{ logins_today: number }>(
          `SELECT COUNT(*)::int AS logins_today
             FROM login_events
            WHERE created_at >= date_trunc('day', NOW())`,
        );
        const welcomes = await query<{ welcome_sent: number }>(
          `SELECT COUNT(*)::int AS welcome_sent
             FROM notification_log
            WHERE event_key LIKE 'welcome:%'`,
        );
        const row = summary.rows[0];
        totalUsers = row?.total_users ?? 0;
        totalLogins = row?.total_logins ?? 0;
        usersWithLogins = row?.users_with_logins ?? 0;
        active24h = row?.active_24h ?? 0;
        new7d = row?.new_7d ?? 0;
        loginsToday = today.rows[0]?.logins_today ?? 0;
        welcomeSent = welcomes.rows[0]?.welcome_sent ?? 0;
      } catch (err) {
        database = false;
        dbError = (err as Error).message;
      }
    }

    const recipients = await getRegisteredRecipients().catch(() => []);

    res.json({
      data: {
        database,
        dbError,
        totalUsers,
        totalLogins,
        usersWithLogins,
        active24h,
        new7d,
        loginsToday,
        welcomeSent,
        registeredRecipients: recipients.length,
        emailConfigured: isEmailConfigured(),
        adminEmail: env.ADMIN_EMAIL,
      },
    });
  }),
);

/* --------------------------------- users --------------------------------- */

adminRouter.get(
  '/users',
  requireAdmin,
  wrap(async (_req, res) => {
    if (!isNeonConnected()) {
      res.json({ data: [] });
      return;
    }
    const result = await query<{
      id: string;
      email: string;
      name: string;
      createdAt: Date;
      loginCount: number;
      lastLoginAt: Date | null;
      alertEmail: string | null;
      authProvider: string;
      avatarUrl: string;
      emailVerified: boolean;
      welcomeEmailSent: boolean;
    }>(
      `SELECT u.id,
              u.email,
              COALESCE(u.name, '') AS name,
              u.created_at AS "createdAt",
              COALESCE(u.login_count, 0) AS "loginCount",
              u.last_login_at AS "lastLoginAt",
              u.preferences->>'alertEmail' AS "alertEmail",
              COALESCE(u.auth_provider, 'password') AS "authProvider",
              COALESCE(u.avatar_url, '') AS "avatarUrl",
              COALESCE(u.email_verified, FALSE) AS "emailVerified",
              EXISTS (
                SELECT 1 FROM notification_log n
                 WHERE n.event_key = 'welcome:' || lower(u.email)
              ) AS "welcomeEmailSent"
         FROM users u
        ORDER BY COALESCE(u.last_login_at, u.created_at) DESC
        LIMIT 500`,
    );
    res.json({ data: result.rows });
  }),
);

/* -------------------------------- logins --------------------------------- */

adminRouter.get(
  '/logins',
  requireAdmin,
  wrap(async (req, res) => {
    if (!isNeonConnected()) {
      res.json({ data: [] });
      return;
    }
    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, Math.floor(rawLimit))) : 50;
    const result = await query<{
      id: string;
      email: string;
      ip: string;
      userAgent: string;
      provider: string;
      createdAt: Date;
    }>(
      `SELECT id,
              email,
              COALESCE(ip, '') AS ip,
              COALESCE(user_agent, '') AS "userAgent",
              COALESCE(provider, 'password') AS provider,
              created_at AS "createdAt"
         FROM login_events
        ORDER BY created_at DESC
        LIMIT $1`,
      [limit],
    );
    res.json({ data: result.rows });
  }),
);

/* ------------------------------ email tools ------------------------------ */

adminRouter.get(
  '/email-health',
  requireAdmin,
  wrap(async (_req, res) => {
    const configured = isEmailConfigured();
    const verification = configured
      ? await verifyEmailTransport()
      : {
          ok: false,
          message:
            'Email is not configured. Set BREVO_API_KEY + BREVO_SENDER_EMAIL, or GMAIL_USER + GMAIL_APP_PASSWORD.',
        };
    const recipients = await getRegisteredRecipients().catch(() => []);
    res.json({
      data: {
        configured,
        verified: verification.ok,
        message: verification.message,
        registeredRecipients: recipients.length,
      },
    });
  }),
);

adminRouter.post(
  '/send-email',
  requireAdmin,
  wrap(async (req, res) => {
    const to = String(req.body?.to ?? '').trim();
    const subject = String(req.body?.subject ?? '').trim();
    const text = String(req.body?.text ?? '').trim();
    if (!to || !subject || !text) {
      res.status(400).json({ error: 'Recipient email, subject and message are required.' });
      return;
    }
    const result = await sendGmailNotification({ to, subject, text });
    res.json({ data: result });
  }),
);

adminRouter.post(
  '/welcome-all',
  requireAdmin,
  wrap(async (req, res) => {
    const force = Boolean(req.body?.force);
    if (!isNeonConnected()) {
      res.status(503).json({ error: 'Database is not connected; cannot load registered users.' });
      return;
    }

    // Deliveries can take a while when the mail provider is slow or blocked,
    // so run the campaign in the background and let the admin UI poll status
    // instead of holding a single HTTP request open until the client aborts.
    if (!welcomeJob?.running) {
      welcomeJob = {
        running: true,
        force,
        startedAt: new Date().toISOString(),
        finishedAt: null,
        total: 0,
        processed: 0,
        sent: 0,
        skipped: 0,
        failed: 0,
        results: [],
        error: null,
      };
      const applySummary = (summary: WelcomeBulkResult): void => {
        if (!welcomeJob) return;
        welcomeJob.total = summary.total;
        welcomeJob.processed = summary.results.length;
        welcomeJob.sent = summary.sent;
        welcomeJob.skipped = summary.skipped;
        welcomeJob.failed = summary.failed;
        welcomeJob.results = [...summary.results];
      };
      void sendWelcomeToAllRegistered({
        force,
        onProgress: applySummary,
      })
        .then((summary) => {
          applySummary(summary);
          console.log(
            `[admin] Welcome run finished: total=${summary.total} sent=${summary.sent} skipped=${summary.skipped} failed=${summary.failed}`,
          );
        })
        .catch((error) => {
          if (welcomeJob) welcomeJob.error = error instanceof Error ? error.message : String(error);
          console.error('[admin] Welcome run failed:', error instanceof Error ? error.message : error);
        })
        .finally(() => {
          if (welcomeJob) {
            welcomeJob.running = false;
            welcomeJob.finishedAt = new Date().toISOString();
          }
        });
    }

    res.status(202).json({
      data: { job: welcomeJobSnapshot(), emailConfigured: isEmailConfigured() },
    });
  }),
);

adminRouter.get(
  '/welcome-all/status',
  requireAdmin,
  wrap(async (_req, res) => {
    res.json({
      data: { job: welcomeJobSnapshot(), emailConfigured: isEmailConfigured() },
    });
  }),
);
