import { isNeonConnected, query } from '../config/db.js';
import { env } from '../config/env.js';
import {
  formatEmailAllotmentAlert,
  formatEmailAllotmentReleasedAlert,
  formatEmailGmpAlert,
  formatEmailWelcome,
  isEmailConfigured,
  sendBulkGmailNotification,
  sendGmailNotification,
  type EmailSendResult,
} from './emailService.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Fallback idempotency store when the database is unavailable.
const memoryNotificationLog = new Set<string>();

export interface NotifiableIpo {
  id: string;
  name: string;
  issuePrice?: number | null;
  lotSize?: number | null;
  allotmentDate?: string | null;
}

function addRecipient(set: Set<string>, value?: string | null): void {
  const email = String(value ?? '').trim();
  if (!email || !EMAIL_RE.test(email)) return;
  set.add(email.toLowerCase());
}

/**
 * Every registered user's alert email (or account email), plus the operator
 * address configured through GMAIL_NOTIFY_TO.
 */
export async function getRegisteredRecipients(): Promise<string[]> {
  const recipients = new Set<string>();

  if (isNeonConnected()) {
    try {
      const res = await query<{ email: string; alert_email: string | null }>(
        `SELECT email, preferences->>'alertEmail' AS alert_email
           FROM users
          WHERE email IS NOT NULL`,
      );
      for (const row of res.rows) {
        addRecipient(recipients, row.alert_email);
        addRecipient(recipients, row.email);
      }
    } catch (error) {
      console.error('[notifications] Failed to load registered users:', (error as Error).message);
    }
  }

  addRecipient(recipients, env.GMAIL_NOTIFY_TO);
  return [...recipients];
}

/**
 * Atomically claim an event so the same email is never sent twice across
 * restarts or overlapping poll cycles. Returns true when this caller won.
 */
export async function claimNotification(eventKey: string): Promise<boolean> {
  if (isNeonConnected()) {
    try {
      const res = await query(
        `INSERT INTO notification_log (event_key)
         VALUES ($1)
         ON CONFLICT (event_key) DO NOTHING
         RETURNING event_key`,
        [eventKey],
      );
      return (res.rowCount ?? 0) > 0;
    } catch (error) {
      console.error('[notifications] Failed to claim notification, using memory log:', (error as Error).message);
    }
  }

  if (memoryNotificationLog.has(eventKey)) return false;
  memoryNotificationLog.add(eventKey);
  return true;
}

export async function releaseNotification(eventKey: string): Promise<void> {
  memoryNotificationLog.delete(eventKey);
  if (!isNeonConnected()) return;
  try {
    await query(`DELETE FROM notification_log WHERE event_key = $1`, [eventKey]);
  } catch {
    // Best-effort: a stale claim only prevents a retry, it never sends twice.
  }
}

function istDateKey(date = new Date()): string {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  return new Date(date.getTime() + istOffsetMs).toISOString().slice(0, 10);
}

export function registrarPortalUrl(registrar?: string | null): string | undefined {
  const r = String(registrar ?? '').toLowerCase();
  if (r.includes('kfin')) return 'https://ipostatus.kfintech.com/';
  if (r.includes('bigshare')) return 'https://ipo.bigshareonline.com/IPO_Status.html';
  if (r.includes('mufg') || r.includes('link intime') || r.includes('linkintime')) {
    return 'https://in.mpms.mufg.com/Initial_Offer/public-issues.html';
  }
  return undefined;
}

export interface AllotmentResultNotification {
  ipo: NotifiableIpo;
  userId: string;
  email: string;
  status: 'ALLOTTED' | 'NOT_ALLOTTED';
  shares?: number;
  registrar?: string;
}

/**
 * Personalized allotment result email for one applicant.
 */
export async function notifyAllotmentResult(input: AllotmentResultNotification): Promise<EmailSendResult> {
  if (!env.ALLOTMENT_NOTIFICATIONS) {
    return { success: false, message: 'Allotment email notifications are disabled.', sentTo: [], failed: [] };
  }
  if (!isEmailConfigured()) {
    return { success: false, message: 'Email is not configured.', sentTo: [], failed: [] };
  }

  const eventKey = `allotment-result:${input.ipo.id}:${input.userId}:${input.status}`;
  if (!(await claimNotification(eventKey))) {
    return { success: true, message: 'Allotment email already sent for this event.', sentTo: [], failed: [] };
  }

  const mail = formatEmailAllotmentAlert(input.ipo.name, input.status, input.shares, input.registrar);
  const result = await sendGmailNotification({
    to: input.email,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });

  if (result.success) {
    console.log(`[notifications] Allotment ${input.status} email sent to ${input.email} for ${input.ipo.name}`);
  }
  if (!result.success && result.sentTo.length === 0) {
    await releaseNotification(eventKey);
  }
  return result;
}

/**
 * IPO-level "allotment declared/released" email sent to every registered user.
 */
export async function notifyAllotmentReleased(
  ipo: NotifiableIpo,
  registrar?: string,
): Promise<EmailSendResult> {
  if (!env.ALLOTMENT_NOTIFICATIONS) {
    return { success: false, message: 'Allotment email notifications are disabled.', sentTo: [], failed: [] };
  }
  if (!isEmailConfigured()) {
    return { success: false, message: 'Email is not configured.', sentTo: [], failed: [] };
  }

  const eventKey = `allotment-released:${ipo.id}`;
  if (!(await claimNotification(eventKey))) {
    return { success: true, message: 'Allotment release email already sent for this IPO.', sentTo: [], failed: [] };
  }

  const recipients = await getRegisteredRecipients();
  if (recipients.length === 0) {
    await releaseNotification(eventKey);
    return { success: false, message: 'No registered recipients found.', sentTo: [], failed: [] };
  }

  const mail = formatEmailAllotmentReleasedAlert(
    ipo.name,
    registrar,
    ipo.allotmentDate,
    registrarPortalUrl(registrar),
  );
  const result = await sendBulkGmailNotification(recipients, {
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });

  if (result.success) {
    console.log(
      `[notifications] Allotment release email sent to ${result.sentTo.length}/${recipients.length} recipient(s) for ${ipo.name}`,
    );
  }
  if (!result.success && result.sentTo.length === 0) {
    await releaseNotification(eventKey);
  }
  return result;
}

export interface GmpThresholdNotification {
  ipo: NotifiableIpo;
  gmp: number;
  previousGmp?: number | null;
  source?: string | null;
}

/**
 * Alert every registered user when an IPO's GMP crosses the configured
 * threshold (default ₹2,500 per share). Deduplicated per IPO per IST day.
 */
export async function notifyGmpThreshold(input: GmpThresholdNotification): Promise<EmailSendResult> {
  if (!env.GMP_ALERT_NOTIFICATIONS) {
    return { success: false, message: 'GMP alerts are disabled.', sentTo: [], failed: [] };
  }
  if (!isEmailConfigured()) {
    return { success: false, message: 'Email is not configured.', sentTo: [], failed: [] };
  }

  const gmp = Number(input.gmp);
  if (!Number.isFinite(gmp) || gmp < env.GMP_ALERT_THRESHOLD) {
    return { success: false, message: `GMP is below the ₹${env.GMP_ALERT_THRESHOLD} alert threshold.`, sentTo: [], failed: [] };
  }

  const eventKey = `gmp-threshold:${input.ipo.id}:${istDateKey()}`;
  if (!(await claimNotification(eventKey))) {
    return { success: true, message: 'GMP threshold email already sent for this IPO today.', sentTo: [], failed: [] };
  }

  const recipients = await getRegisteredRecipients();
  if (recipients.length === 0) {
    await releaseNotification(eventKey);
    return { success: false, message: 'No registered recipients found.', sentTo: [], failed: [] };
  }

  const mail = formatEmailGmpAlert({
    ipoName: input.ipo.name,
    gmp,
    previousGmp: input.previousGmp,
    issuePrice: input.ipo.issuePrice,
    lotSize: input.ipo.lotSize,
    source: input.source,
  });

  const result = await sendBulkGmailNotification(recipients, {
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });

  if (result.success) {
    console.log(
      `[notifications] GMP ₹${gmp} threshold email sent to ${result.sentTo.length}/${recipients.length} recipient(s) for ${input.ipo.name}`,
    );
  }
  if (!result.success && result.sentTo.length === 0) {
    await releaseNotification(eventKey);
  }
  return result;
}

/**
 * Welcome email for a newly registered user.
 */
export interface WelcomeEmailInput {
  email: string;
  name?: string | null;
}

export interface WelcomeSendOptions {
  /** Re-send even if this address already received a welcome email. */
  force?: boolean;
}

export async function sendWelcomeEmail(
  input: WelcomeEmailInput,
  options: WelcomeSendOptions = {},
): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    return { success: false, message: 'Email is not configured.', sentTo: [], failed: [] };
  }

  const email = String(input.email ?? '').trim();
  if (!EMAIL_RE.test(email)) {
    return { success: false, message: `Invalid recipient email: ${email || '(empty)'}`, sentTo: [], failed: [] };
  }

  // One welcome email per registered address unless a forced resend is requested.
  const eventKey = `welcome:${email.toLowerCase()}`;
  if (options.force) {
    await releaseNotification(eventKey);
  }
  if (!(await claimNotification(eventKey))) {
    return { success: true, message: 'Welcome email already sent to this address.', sentTo: [], failed: [] };
  }

  const mail = formatEmailWelcome(input.name ?? undefined);
  const result = await sendGmailNotification({
    to: email,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });

  if (result.success) {
    console.log(`[notifications] Welcome email sent to ${email}`);
  }
  if (!result.success && result.sentTo.length === 0) {
    await releaseNotification(eventKey);
  }
  return result;
}

export interface WelcomeBulkResult {
  total: number;
  sent: number;
  skipped: number;
  failed: number;
  results: { email: string; status: 'sent' | 'skipped' | 'failed'; message: string }[];
}

export interface WelcomeBulkOptions extends WelcomeSendOptions {
  /** Called after each address is processed so callers can report progress. */
  onProgress?: (snapshot: WelcomeBulkResult) => void;
}

/**
 * Send the welcome email to every account in the users table.
 * Pass `{ force: true }` to re-send to users who already received one.
 */
export async function sendWelcomeToAllRegistered(
  options: WelcomeBulkOptions = {},
): Promise<WelcomeBulkResult> {
  if (!isNeonConnected()) {
    throw new Error('Database is not connected; cannot load registered users.');
  }

  const res = await query<{ email: string; name: string | null }>(
    `SELECT email, name FROM users WHERE email IS NOT NULL ORDER BY created_at ASC`,
  );

  const summary: WelcomeBulkResult = {
    total: res.rows.length,
    sent: 0,
    skipped: 0,
    failed: 0,
    results: [],
  };

  const snapshot = (): WelcomeBulkResult => ({ ...summary, results: [...summary.results] });

  // Worker pool instead of fixed batches: already-welcomed addresses skip
  // instantly, so pending ones run concurrently rather than waiting for a
  // slow batch to drain first.
  const concurrency = Math.min(3, res.rows.length);
  let cursor = 0;
  const worker = async (): Promise<void> => {
    while (cursor < res.rows.length) {
      const row = res.rows[cursor++];
      const result = await sendWelcomeEmail({ email: row.email, name: row.name }, { force: options.force });
      const status: 'sent' | 'skipped' | 'failed' =
        result.sentTo.length > 0 ? 'sent' : result.success ? 'skipped' : 'failed';
      summary.results.push({ email: row.email, status, message: result.message });
      summary[status] += 1;
      if (status === 'failed') {
        console.error(`[welcome] Failed to send to ${row.email}: ${result.message}`);
      }
      options.onProgress?.(snapshot());
    }
  };
  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  return summary;
}

/**
 * True when a fresh GMP value has crossed the alert threshold compared with
 * the previous observation.
 */
export function didGmpCrossThreshold(previousGmp: number | null | undefined, currentGmp: number): boolean {
  if (!Number.isFinite(currentGmp) || currentGmp < env.GMP_ALERT_THRESHOLD) return false;
  if (previousGmp === null || previousGmp === undefined) return true;
  return Number(previousGmp) < env.GMP_ALERT_THRESHOLD;
}
