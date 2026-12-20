import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';

export interface EmailPayload {
  to?: string | string[];
  subject: string;
  text: string;
  html?: string;
}

export interface EmailSendResult {
  success: boolean;
  message: string;
  sentTo: string[];
  failed: { email: string; error: string }[];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FALLBACK_APP_URL = 'https://gmpx-track-monitor-calculate.vercel.app';

let transporter: Transporter | null = null;
let fallbackTransporter: Transporter | null = null;
let preferFallback = false;

const SMTP_OPTIONS = {
  pool: true,
  maxConnections: 3,
  maxMessages: 50,
  // Kept short: on cloud hosts that block outbound SMTP each attempt fails
  // with a connection timeout, and two transports (465 then 587) must still
  // finish well inside the admin request window.
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 25_000,
} as const;

export function isBrevoConfigured(): boolean {
  return Boolean(env.BREVO_API_KEY && (env.BREVO_SENDER_EMAIL || env.GMAIL_FROM || env.GMAIL_USER));
}

export function isEmailConfigured(): boolean {
  return isBrevoConfigured() || Boolean(env.GMAIL_USER && env.GMAIL_APP_PASSWORD);
}

function buildTransporter(kind: 'primary' | 'fallback'): Transporter {
  const auth = { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD };
  if (kind === 'primary') {
    return nodemailer.createTransport({ service: 'gmail', auth, ...SMTP_OPTIONS });
  }
  // Port 587 STARTTLS fallback for hosts that block outbound port 465.
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    auth,
    ...SMTP_OPTIONS,
  });
}

function getFallbackTransporter(): Transporter {
  if (!fallbackTransporter) fallbackTransporter = buildTransporter('fallback');
  return fallbackTransporter;
}

function getTransporter(): Transporter | null {
  if (!isEmailConfigured()) return null;
  if (preferFallback) return getFallbackTransporter();
  if (transporter) return transporter;

  transporter = buildTransporter('primary');
  return transporter;
}

function isConnectionError(error: unknown): boolean {
  const e = error as { code?: string; message?: string };
  const codes = new Set(['ETIMEDOUT', 'ECONNECTION', 'ECONNREFUSED', 'ESOCKET', 'EDNS', 'EHOSTUNREACH', 'ENETUNREACH', 'EAI_AGAIN']);
  if (e?.code && codes.has(e.code)) return true;
  return /timeout|econn|enotfound|ehostunreach|enetunreach|socket hang up/i.test(e?.message ?? '');
}

/**
 * Verify that the configured Gmail SMTP credentials can actually connect.
 * Tries the standard SMTPS port (465) first, then the STARTTLS port (587).
 */
export async function verifyEmailTransport(): Promise<{ ok: boolean; message: string }> {
  if (!isEmailConfigured()) {
    return {
      ok: false,
      message:
        'Email is not configured. Set BREVO_API_KEY + BREVO_SENDER_EMAIL, or GMAIL_USER + GMAIL_APP_PASSWORD.',
    };
  }

  if (isBrevoConfigured()) {
    try {
      const res = await fetch('https://api.brevo.com/v3/account', {
        headers: { 'api-key': env.BREVO_API_KEY, Accept: 'application/json' },
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        return {
          ok: false,
          message: `Brevo verification failed (${res.status}): ${body?.message || 'invalid API key'}`,
        };
      }
      return { ok: true, message: 'Brevo HTTPS email API verified successfully.' };
    } catch (error) {
      return { ok: false, message: `Brevo verification failed: ${(error as Error).message}` };
    }
  }

  try {
    const primary = transporter ?? (transporter = buildTransporter('primary'));
    await primary.verify();
    preferFallback = false;
    return { ok: true, message: 'Gmail SMTP connection verified successfully.' };
  } catch (primaryError) {
    transporter = null;
    try {
      const fallback = getFallbackTransporter();
      await fallback.verify();
      preferFallback = true;
      return { ok: true, message: 'Gmail SMTP verified using the port 587 fallback.' };
    } catch (fallbackError) {
      preferFallback = false;
      fallbackTransporter = null;
      return {
        ok: false,
        message: `Gmail SMTP verification failed: ${(primaryError as Error).message} | fallback: ${(fallbackError as Error).message}`,
      };
    }
  }
}

function normalizeRecipients(to?: string | string[]): string[] {
  const raw = Array.isArray(to) ? to : to ? [to] : [];
  const fallback = env.GMAIL_NOTIFY_TO || env.GMAIL_USER;
  const list = raw.length > 0 ? raw : fallback ? [fallback] : [];

  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of list) {
    // Allow comma/semicolon separated lists.
    for (const part of String(value).split(/[,;]+/)) {
      const email = part.trim();
      if (!email || !EMAIL_RE.test(email)) continue;
      const key = email.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(email);
    }
  }
  return out;
}

function fromAddress(): string {
  const from = env.GMAIL_FROM || env.GMAIL_USER;
  return `"GMPX Allotment Desk" <${from}>`;
}

/**
 * Standard transactional-notification headers. These help receivers classify
 * the message as automated account/alert mail rather than bulk marketing.
 */
function notificationHeaders(): Record<string, string> {
  const sender = env.GMAIL_FROM || env.GMAIL_USER || env.BREVO_SENDER_EMAIL;
  const headers: Record<string, string> = {
    'X-Mailer': 'GMPX Notifications',
    'X-Auto-Response-Suppress': 'All',
    'Auto-Submitted': 'auto-generated',
  };
  if (sender) headers['List-Unsubscribe'] = `<mailto:${sender}?subject=unsubscribe>`;
  return headers;
}

/**
 * Send over Brevo's HTTPS API. This works on hosts (like Render's free tier)
 * that block outbound SMTP ports 25/465/587.
 */
const BREVO_TIMEOUT_MS = 15_000;

async function sendViaBrevo(to: string, payload: EmailPayload): Promise<string> {
  const senderEmail = env.BREVO_SENDER_EMAIL || env.GMAIL_FROM || env.GMAIL_USER;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BREVO_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: env.BREVO_SENDER_NAME || 'GMPX' },
        to: [{ email: to }],
        replyTo: { email: env.GMAIL_FROM || env.GMAIL_USER || senderEmail },
        subject: payload.subject,
        htmlContent: payload.html || `<p>${payload.text.replace(/\n/g, '<br>')}</p>`,
        textContent: payload.text,
        headers: notificationHeaders(),
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') {
      throw new Error(`Brevo email API timed out after ${BREVO_TIMEOUT_MS / 1000}s`);
    }
    throw new Error(`Brevo email API request failed: ${(error as Error).message}`);
  } finally {
    clearTimeout(timer);
  }

  const body = (await res.json().catch(() => ({}))) as { messageId?: string; message?: string };
  if (!res.ok) {
    throw new Error(body?.message || `Brevo email API failed (${res.status})`);
  }
  console.log(`[email] Brevo accepted message for ${to}`);
  return String(body.messageId ?? 'sent');
}

async function sendOne(to: string, payload: EmailPayload, allowFallback = true): Promise<string> {
  // Prefer the HTTPS provider when configured; SMTP is often blocked in cloud
  // hosting (Render free blocks outbound ports 25/465/587).
  if (isBrevoConfigured()) {
    return sendViaBrevo(to, payload);
  }

  const mailer = getTransporter();
  if (!mailer) throw new Error('Email transport not configured.');

  try {
    const info = await mailer.sendMail({
      from: fromAddress(),
      to,
      replyTo: env.GMAIL_FROM || env.GMAIL_USER,
      subject: payload.subject,
      text: payload.text,
      html: payload.html || `<p>${payload.text.replace(/\n/g, '<br>')}</p>`,
      headers: notificationHeaders(),
    });

    const accepted = Array.isArray(info.accepted) ? info.accepted.join(', ') : to;
    const rejected = Array.isArray(info.rejected) ? info.rejected : [];
    if (rejected.length > 0) {
      console.warn(`[email] Gmail rejected: ${rejected.join(', ')}`);
    }
    console.log(`[email] accepted by Gmail: ${accepted} | response: ${info.response ?? 'n/a'}`);

    return String(info.messageId ?? 'sent');
  } catch (error) {
    // If the primary SMTPS connection is blocked, retry once over port 587.
    if (allowFallback && isConnectionError(error)) {
      preferFallback = true;
      transporter = null;
      return sendOne(to, payload, false);
    }
    throw error;
  }
}

/**
 * Send an email notification over the configured transport (Brevo HTTPS API
 * when available, otherwise Gmail SMTP). Each recipient gets an individual
 * message so addresses are never exposed to other registered users.
 */
export async function sendGmailNotification(payload: EmailPayload): Promise<EmailSendResult> {
  const recipients = normalizeRecipients(payload.to);

  if (recipients.length === 0) {
    return {
      success: false,
      message: 'Recipient email is missing. Provide a recipient or set GMAIL_NOTIFY_TO / GMAIL_USER in .env',
      sentTo: [],
      failed: [],
    };
  }

  if (!isEmailConfigured()) {
    return {
      success: false,
      message:
        'Email is not configured. Set BREVO_API_KEY + BREVO_SENDER_EMAIL, or GMAIL_USER + GMAIL_APP_PASSWORD in server/.env.',
      sentTo: [],
      failed: recipients.map((email) => ({ email, error: 'Email is not configured.' })),
    };
  }

  const sentTo: string[] = [];
  const failed: { email: string; error: string }[] = [];

  // Small concurrency window keeps us well inside Gmail's rate limits.
  const concurrency = 3;
  for (let i = 0; i < recipients.length; i += concurrency) {
    const batch = recipients.slice(i, i + concurrency);
    await Promise.all(
      batch.map(async (email) => {
        try {
          await sendOne(email, payload);
          sentTo.push(email);
        } catch (error) {
          failed.push({ email, error: (error as Error).message });
          console.error(`[email] Failed to send to ${email}: ${(error as Error).message}`);
        }
      }),
    );
  }

  if (failed.length === 0) {
    return {
      success: true,
      message:
        sentTo.length === 1
          ? `Email alert sent successfully to ${sentTo[0]}!`
          : `Email alert sent to ${sentTo.length} recipient(s).`,
      sentTo,
      failed,
    };
  }

  return {
    success: sentTo.length > 0,
    message:
      sentTo.length > 0
        ? `Email sent to ${sentTo.length} recipient(s); ${failed.length} failed.`
        : `Failed to send email: ${failed[0]?.error ?? 'unknown error'}`,
    sentTo,
    failed,
  };
}

/**
 * Send the same email to a list of recipients (one message per recipient).
 */
export async function sendBulkGmailNotification(
  recipients: string[],
  payload: Omit<EmailPayload, 'to'>,
): Promise<EmailSendResult> {
  return sendGmailNotification({ ...payload, to: recipients });
}

// ---------------------------------------------------------------------------
// HTML rendering helpers
// ---------------------------------------------------------------------------

const APP_URL = (() => {
  const url = (env.CLIENT_URL || '').trim();
  if (!url || url === '*' || url.includes('localhost')) return FALLBACK_APP_URL;
  return url.replace(/\/$/, '');
})();

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface EmailRow {
  label: string;
  value: string;
  color?: string;
}

interface EmailShellOptions {
  subject: string;
  badge: string;
  badgeColor: 'green' | 'rose' | 'amber' | 'cyan';
  title: string;
  subtitle: string;
  rows: EmailRow[];
  ctaLabel: string;
  ctaPath: string;
  footer: string;
}

const BADGE_STYLES: Record<EmailShellOptions['badgeColor'], string> = {
  green: 'background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3);',
  rose: 'background: rgba(244, 63, 94, 0.15); color: #fb7185; border: 1px solid rgba(244, 63, 94, 0.3);',
  amber: 'background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3);',
  cyan: 'background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3);',
};

function renderEmailShell(opts: EmailShellOptions): string {
  const rows = opts.rows
    .map(
      (row, index) => `
        <tr>
          <td style="padding: 8px 0; ${index > 0 ? 'border-top: 1px solid rgba(255, 255, 255, 0.05);' : ''} color: #64748b; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">${esc(row.label)}</td>
          <td align="right" style="padding: 8px 0; ${index > 0 ? 'border-top: 1px solid rgba(255, 255, 255, 0.05);' : ''} font-size: 14px; font-weight: 800; color: ${row.color || '#ffffff'};">${esc(row.value)}</td>
        </tr>`,
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${esc(opts.subject)}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #060913; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #060913; padding: 30px 15px;">
        <tr>
          <td align="center">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background: linear-gradient(180deg, #0f172a 0%, #0b1120 100%); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);">
              <tr>
                <td style="padding: 24px 28px 18px 28px; border-bottom: 1px solid rgba(255, 255, 255, 0.07);">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                      <td>
                        <span style="font-size: 18px; font-weight: 800; letter-spacing: 1px; color: #38bdf8;">GMPX</span>
                        <span style="font-size: 12px; font-weight: 600; color: #94a3b8; margin-left: 6px; letter-spacing: 0.5px;">IPO INTELLIGENCE</span>
                      </td>
                      <td align="right">
                        <span style="font-size: 10px; font-weight: 700; color: #10b981; background-color: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3); padding: 4px 8px; border-radius: 6px; letter-spacing: 0.5px;">
                          AUTOMATED ALERT
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 28px 28px 20px 28px; text-align: center;">
                  <div style="display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 14px; ${BADGE_STYLES[opts.badgeColor]}">
                    ${esc(opts.badge)}
                  </div>
                  <h1 style="margin: 0 0 8px 0; font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">
                    ${esc(opts.title)}
                  </h1>
                  <p style="margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.5;">
                    ${esc(opts.subtitle)}
                  </p>
                </td>
              </tr>

              <tr>
                <td style="padding: 0 28px 24px 28px;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #080d1a; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 18px 20px;">
                    ${rows}
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 0 28px 28px 28px; text-align: center;">
                  <a href="${esc(APP_URL + opts.ctaPath)}" style="display: block; background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; padding: 12px 20px; border-radius: 8px; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.4);">
                    ${esc(opts.ctaLabel)} &rarr;
                  </a>
                  <p style="margin: 18px 0 0 0; font-size: 11px; color: #475569; line-height: 1.5;">
                    ${esc(opts.footer)}<br>
                    To modify your registered PAN or notification email, visit your GMPX Terminal Settings.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

// ---------------------------------------------------------------------------
// Formatters
// ---------------------------------------------------------------------------

/**
 * Format email HTML and text for allotment alert
 */
export function formatEmailAllotmentAlert(
  ipoName: string,
  status: 'ALLOTTED' | 'NOT_ALLOTTED',
  shares?: number,
  registrar?: string,
): { subject: string; text: string; html: string } {
  const isAllotted = status === 'ALLOTTED';
  const subject = isAllotted
    ? `🎉 [ALLOTTED] ${ipoName} - Official Allotment Confirmed!`
    : `📢 [UPDATE] ${ipoName} - Allotment Result Declared (Not Allotted)`;

  const text = isAllotted
    ? `Congratulations!\n\nYou have been ALLOTTED shares for ${ipoName}.\n\nStatus: ALLOTTED\nShares Allotted: ${shares || 'Standard Lot'}\nRegistrar: ${registrar || 'Official Registrar'}\nMandate/Demat: Shares will be credited to your demat account prior to listing day.\n\nTrack listing gain and live GMP on GMPX Terminal.`
    : `Allotment Update for ${ipoName}\n\nStatus: NOT ALLOTTED\nShares: 0\nRegistrar: ${registrar || 'Official Registrar'}\nMandate/Lien: UPI mandate bank lien hold will be released automatically within 24-48 hours.\n\nTrack upcoming IPO opportunities on GMPX Terminal.`;

  const html = renderEmailShell({
    subject,
    badge: isAllotted ? '🎉 ALLOTMENT SUCCESS' : '📢 ALLOTMENT NOTICE',
    badgeColor: isAllotted ? 'green' : 'rose',
    title: ipoName,
    subtitle: isAllotted
      ? 'Your application has been chosen in the registrar lottery draw.'
      : 'Allotment lottery completed by the issue registrar.',
    rows: [
      { label: 'Allotment Status', value: isAllotted ? 'ALLOTTED' : 'NOT ALLOTTED', color: isAllotted ? '#34d399' : '#fb7185' },
      { label: 'Shares Allotted', value: isAllotted ? `${shares || 'Standard Lot'} Shares` : '0 Shares' },
      { label: 'Registrar', value: registrar || 'Official Registrar', color: '#38bdf8' },
      {
        label: 'Bank / Mandate Action',
        value: isAllotted ? 'Funds debited • Demat credit pre-listing' : 'Lien unblocked in 24-48 hrs',
        color: '#cbd5e1',
      },
    ],
    ctaLabel: 'Open Allotment Desk & GMP Terminal',
    ctaPath: '/allotment',
    footer: 'This automated alert was dispatched by your Automated Allotment Poller Pipeline.',
  });

  return { subject, text, html };
}

/**
 * Notify every registered user that an IPO's allotment result has been
 * declared/released by the registrar (IPO-level event, not per-user).
 */
export function formatEmailAllotmentReleasedAlert(
  ipoName: string,
  registrar?: string,
  allotmentDate?: string | null,
  portalUrl?: string,
): { subject: string; text: string; html: string } {
  const subject = `📣 [ALLOTMENT RELEASED] ${ipoName} - Check Your Allotment Status Now`;
  const text = `Allotment Released for ${ipoName}\n\nThe registrar has declared the allotment result.\n\nIPO: ${ipoName}\nRegistrar: ${registrar || 'Official Registrar'}\nAllotment Date: ${allotmentDate ? new Date(allotmentDate).toLocaleDateString('en-IN') : 'Declared'}\n\nOpen GMPX Allotment Desk to check your PAN status instantly.\n${portalUrl ? `\nOfficial registrar portal: ${portalUrl}` : ''}`;

  const html = renderEmailShell({
    subject,
    badge: '📣 ALLOTMENT RELEASED',
    badgeColor: 'cyan',
    title: ipoName,
    subtitle: 'The registrar has declared the allotment result. Check your status now.',
    rows: [
      { label: 'Event', value: 'Allotment Declared / Released', color: '#38bdf8' },
      { label: 'Registrar', value: registrar || 'Official Registrar', color: '#38bdf8' },
      {
        label: 'Allotment Date',
        value: allotmentDate ? new Date(allotmentDate).toLocaleDateString('en-IN') : 'Declared',
      },
      { label: 'Next Step', value: 'Verify PAN on Allotment Desk', color: '#fbbf24' },
    ],
    ctaLabel: 'Check Allotment Status Now',
    ctaPath: '/allotment',
    footer: portalUrl
      ? `Official registrar portal: ${portalUrl}`
      : 'This automated alert was dispatched by your Automated Allotment Poller Pipeline.',
  });

  return { subject, text, html };
}

export interface GmpAlertInfo {
  ipoName: string;
  gmp: number;
  previousGmp?: number | null;
  issuePrice?: number | null;
  lotSize?: number | null;
  source?: string | null;
}

/**
 * Notify users when an IPO's grey market premium (GMP per share) crosses the
 * configured threshold (default ₹2,500).
 */
export function formatEmailGmpAlert(info: GmpAlertInfo): { subject: string; text: string; html: string } {
  const gmp = Number(info.gmp);
  const issuePrice = Number(info.issuePrice ?? 0);
  const lotSize = Number(info.lotSize ?? 0);
  const perLotGain = lotSize > 0 ? gmp * lotSize : null;
  const gmpPct = issuePrice > 0 ? Math.round((gmp / issuePrice) * 10000) / 100 : null;
  const estListing = issuePrice > 0 ? issuePrice + gmp : null;

  const subject = `🚀 [GMP ₹${gmp.toLocaleString('en-IN')}] ${info.ipoName} - Premium Crossed ₹${env.GMP_ALERT_THRESHOLD.toLocaleString('en-IN')}`;

  const text = `GMP Alert: ${info.ipoName}\n\nGrey market premium has crossed ₹${env.GMP_ALERT_THRESHOLD.toLocaleString('en-IN')}.\n\nIPO: ${info.ipoName}\nCurrent GMP: ₹${gmp.toLocaleString('en-IN')} per share\nPrevious GMP: ${info.previousGmp != null ? `₹${Number(info.previousGmp).toLocaleString('en-IN')}` : 'N/A'}\nIssue Price: ${issuePrice > 0 ? `₹${issuePrice.toLocaleString('en-IN')}` : 'N/A'}\nEstimated Listing: ${estListing ? `₹${estListing.toLocaleString('en-IN')}` : 'N/A'}\nGMP %: ${gmpPct != null ? `${gmpPct}%` : 'N/A'}\nPotential Gain per Lot: ${perLotGain ? `₹${perLotGain.toLocaleString('en-IN')}` : 'N/A'}\nSource: ${info.source || 'Live GMP feed'}\n\nOpen GMPX Terminal for live tracking.`;

  const html = renderEmailShell({
    subject,
    badge: '🚀 GMP THRESHOLD CROSSED',
    badgeColor: 'amber',
    title: info.ipoName,
    subtitle: `Grey market premium crossed ₹${env.GMP_ALERT_THRESHOLD.toLocaleString('en-IN')} per share.`,
    rows: [
      { label: 'Current GMP', value: `₹${gmp.toLocaleString('en-IN')} / share`, color: '#fbbf24' },
      {
        label: 'Previous GMP',
        value: info.previousGmp != null ? `₹${Number(info.previousGmp).toLocaleString('en-IN')} / share` : 'N/A',
        color: '#cbd5e1',
      },
      { label: 'Issue Price', value: issuePrice > 0 ? `₹${issuePrice.toLocaleString('en-IN')}` : 'N/A', color: '#38bdf8' },
      { label: 'Estimated Listing', value: estListing ? `₹${estListing.toLocaleString('en-IN')}` : 'N/A' },
      { label: 'GMP %', value: gmpPct != null ? `${gmpPct}%` : 'N/A', color: '#34d399' },
      {
        label: 'Potential Gain / Lot',
        value: perLotGain ? `₹${perLotGain.toLocaleString('en-IN')}` : 'N/A',
        color: '#34d399',
      },
      { label: 'Source', value: info.source || 'Live GMP feed', color: '#94a3b8' },
    ],
    ctaLabel: 'Track Live GMP on GMPX',
    ctaPath: '/dashboard',
    footer: 'This automated GMP threshold alert was dispatched by the GMPX live market engine.',
  });

  return { subject, text, html };
}

/**
 * Welcome email sent to a newly registered user (and to all existing users
 * when the welcome campaign is run).
 */
export function formatEmailWelcome(name?: string): { subject: string; text: string; html: string } {
  const displayName = String(name ?? '').trim() || 'Investor';
  // Keep the welcome transactional and plain. Marketing-style HTML and emoji
  // subjects from a new sender are frequently filtered into Promotions/Spam,
  // while a simple text email reaches the inbox reliably.
  const subject = `Welcome to GMPX, ${displayName}`;

  const text = `Hi ${displayName},

Your GMPX account has been created successfully.

You can now track IPOs, live grey market premium, subscription updates and allotment results in one place.

To receive automatic allotment checks, open Settings and save your 10-character PAN.

If you did not create this account, please ignore this email.

- GMPX`;

  const html = `<p>Hi ${esc(displayName)},</p>
<p>Your GMPX account has been created successfully.</p>
<p>You can now track IPOs, live grey market premium, subscription updates and allotment results in one place.</p>
<p>To receive automatic allotment checks, open Settings and save your 10-character PAN.</p>
<p>If you did not create this account, please ignore this email.</p>
<p>- GMPX</p>`;

  return { subject, text, html };
}
